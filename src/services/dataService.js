import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from '../firebase/config';
import {
  findMatchesForLostReport,
  findMatchesForFoundReport,
} from '../utils/matching';
import { STATUS_MAP } from '../constants/options';

const STORAGE_KEYS = {
  lost: 'campus_lf_lost_reports_v2',
  found: 'campus_lf_found_reports_v2',
  notifications: 'campus_lf_notifications_v2',
};

const INITIAL_LOST_REPORTS = [];
const INITIAL_FOUND_REPORTS = [];
const INITIAL_NOTIFICATIONS = [];

const STORE_EVENT = 'campus-lf-store-updated';

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return [...fallback];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && Array.isArray(fallback)) {
      const seedImages = new Map(
        fallback.filter((item) => item.imageUrl).map((item) => [item.id, item.imageUrl])
      );
      let changed = false;
      const hydrated = parsed.map((item) => {
        if (!item.imageUrl && seedImages.has(item.id)) {
          changed = true;
          return { ...item, imageUrl: seedImages.get(item.id) };
        }
        return item;
      });
      if (changed) {
        localStorage.setItem(key, JSON.stringify(hydrated));
      }
      return hydrated;
    }
    return parsed;
  } catch {
    return [...fallback];
  }
}

function writeLocal(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
  window.dispatchEvent(new Event(STORE_EVENT));
}

function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function validateImageFile(file) {
  if (!file) return null;
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP image.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be smaller than 5 MB.');
  }
  return true;
}

function compressImageToDataUrl(file, maxDim = 800, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result || ''));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadReportImage(file, userId) {
  if (!file) return '';
  validateImageFile(file);

  if (isFirebaseConfigured && storage) {
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storageRef = ref(storage, `reports/${userId}/${Date.now()}_${safeName}`);
      await uploadBytes(storageRef, file);
      return await getDownloadURL(storageRef);
    } catch {
      // Fallback to compressed data URL if Firebase Storage bucket is not activated
      return compressImageToDataUrl(file, 600, 0.75);
    }
  }

  // Demo Mode: resize & compress so uploaded photos fit reliably in localStorage
  return compressImageToDataUrl(file);
}

function normalizeTimestamp(ts) {
  if (!ts) return new Date().toISOString();
  if (typeof ts === 'string') return ts;
  if (typeof ts.toDate === 'function') return ts.toDate().toISOString();
  return new Date().toISOString();
}

export function subscribeToPortalData(onData, currentUser = null) {
  if (isFirebaseConfigured && db) {
    let lostReports = [];
    let foundReports = [];
    let notifications = [];

    const emit = () => onData({ lostReports, foundReports, notifications });

    const unsubLost = onSnapshot(
      query(collection(db, 'lostReports'), orderBy('createdAt', 'desc'), limit(100)),
      (snap) => {
        lostReports = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: normalizeTimestamp(d.data().createdAt),
        }));
        emit();
      }
    );

    const unsubFound = onSnapshot(
      query(collection(db, 'foundReports'), orderBy('createdAt', 'desc'), limit(100)),
      (snap) => {
        foundReports = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          createdAt: normalizeTimestamp(d.data().createdAt),
        }));
        emit();
      }
    );

    const notifQuery = currentUser?.uid
      ? query(
          collection(db, 'notifications'),
          where('userId', '==', currentUser.uid),
          orderBy('createdAt', 'desc'),
          limit(30)
        )
      : null;

    const unsubNotif = notifQuery
      ? onSnapshot(notifQuery, (snap) => {
          notifications = snap.docs.map((d) => ({
            id: d.id,
            ...d.data(),
            createdAt: normalizeTimestamp(d.data().createdAt),
          }));
          emit();
        })
      : () => {};

    return () => {
      unsubLost();
      unsubFound();
      unsubNotif();
    };
  }

  const loadAndEmit = () => {
    const lostReports = readLocal(STORAGE_KEYS.lost, INITIAL_LOST_REPORTS);
    const foundReports = readLocal(STORAGE_KEYS.found, INITIAL_FOUND_REPORTS);
    const notifications = readLocal(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS);
    onData({ lostReports, foundReports, notifications });
  };

  loadAndEmit();
  window.addEventListener(STORE_EVENT, loadAndEmit);
  window.addEventListener('storage', loadAndEmit);
  return () => {
    window.removeEventListener(STORE_EVENT, loadAndEmit);
    window.removeEventListener('storage', loadAndEmit);
  };
}

export async function createLostReport(payload, user, existingFoundReports = []) {
  let imageUrl = payload.imageUrl || '';
  if (payload.imageFile) {
    imageUrl = await uploadReportImage(payload.imageFile, user.uid);
  }

  const draft = {
    studentId: user.uid,
    studentName: user.name,
    studentEmail: user.email,
    itemName: payload.itemName.trim(),
    category: payload.category,
    description: payload.description.trim(),
    location: payload.location.trim(),
    lostDate: payload.lostDate,
    approximateTime: payload.approximateTime || '',
    additionalInfo: (payload.additionalInfo || '').trim(),
    imageUrl,
    status: 'submitted',
  };

  const matches = findMatchesForLostReport(draft, existingFoundReports, 45);
  if (matches.length > 0) {
    draft.status = 'matching_found_item';
  }

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, 'lostReports'), {
      ...draft,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (matches.length > 0) {
      await addDoc(collection(db, 'notifications'), {
        userId: user.uid,
        title: `Potential match found for "${draft.itemName}"`,
        message: `We found ${matches.length} potential matching found item(s), including "${matches[0].foundReport.itemName}" at ${matches[0].foundReport.location}.`,
        reportId: docRef.id,
        read: false,
        createdAt: serverTimestamp(),
      });
    }
    return { id: docRef.id, ...draft, matchCount: matches.length };
  }

  const now = new Date().toISOString();
  const newReport = {
    id: generateId('lost'),
    ...draft,
    createdAt: now,
    updatedAt: now,
  };
  const current = readLocal(STORAGE_KEYS.lost, INITIAL_LOST_REPORTS);
  writeLocal(STORAGE_KEYS.lost, [newReport, ...current]);

  if (matches.length > 0) {
    const notifs = readLocal(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS);
    writeLocal(STORAGE_KEYS.notifications, [
      {
        id: generateId('notif'),
        userId: user.uid,
        title: `Potential match found for "${draft.itemName}"`,
        message: `We found ${matches.length} matching found item(s), including "${matches[0].foundReport.itemName}" (${matches[0].score}% match).`,
        reportId: newReport.id,
        read: false,
        createdAt: now,
      },
      ...notifs,
    ]);
  }

  return { ...newReport, matchCount: matches.length };
}

export async function createFoundReport(payload, user, existingLostReports = []) {
  let imageUrl = payload.imageUrl || '';
  if (payload.imageFile) {
    imageUrl = await uploadReportImage(payload.imageFile, user.uid);
  }

  const draft = {
    finderId: user.uid,
    finderName: user.name,
    finderEmail: user.email,
    itemName: payload.itemName.trim(),
    category: payload.category,
    description: payload.description.trim(),
    location: payload.location.trim(),
    foundDate: payload.foundDate,
    approximateTime: payload.approximateTime || '',
    handoffLocation: (payload.handoffLocation || 'Campus Security Desk').trim(),
    imageUrl,
    status: 'available',
  };

  const matches = findMatchesForFoundReport(draft, existingLostReports, 45);

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, 'foundReports'), {
      ...draft,
      createdAt: serverTimestamp(),
    });
    for (const m of matches.slice(0, 3)) {
      if (m.lostReport.status === 'submitted' || m.lostReport.status === 'under_review') {
        await updateDoc(doc(db, 'lostReports', m.lostReport.id), {
          status: 'matching_found_item',
          updatedAt: serverTimestamp(),
        });
      }
      await addDoc(collection(db, 'notifications'), {
        userId: m.lostReport.studentId,
        title: `Possible match for your "${m.lostReport.itemName}"`,
        message: `A "${draft.itemName}" was reported found at ${draft.location} (${m.score}% match). Handoff: ${draft.handoffLocation}.`,
        reportId: m.lostReport.id,
        read: false,
        createdAt: serverTimestamp(),
      });
    }
    return { id: docRef.id, ...draft, matchCount: matches.length };
  }

  const now = new Date().toISOString();
  const newFound = { id: generateId('found'), ...draft, createdAt: now };
  const currentFound = readLocal(STORAGE_KEYS.found, INITIAL_FOUND_REPORTS);
  writeLocal(STORAGE_KEYS.found, [newFound, ...currentFound]);

  if (matches.length > 0) {
    const lostList = readLocal(STORAGE_KEYS.lost, INITIAL_LOST_REPORTS);
    const matchedIds = new Set(matches.slice(0, 3).map((m) => m.lostReport.id));
    const updatedLost = lostList.map((r) => {
      if (matchedIds.has(r.id) && (r.status === 'submitted' || r.status === 'under_review')) {
        return { ...r, status: 'matching_found_item', updatedAt: now };
      }
      return r;
    });
    writeLocal(STORAGE_KEYS.lost, updatedLost);

    const notifs = readLocal(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS);
    const newNotifs = matches.slice(0, 3).map((m) => ({
      id: generateId('notif'),
      userId: m.lostReport.studentId,
      title: `Possible match for your "${m.lostReport.itemName}"`,
      message: `A "${draft.itemName}" was reported found at ${draft.location} (${m.score}% match). Handoff: ${draft.handoffLocation}.`,
      reportId: m.lostReport.id,
      read: false,
      createdAt: now,
    }));
    writeLocal(STORAGE_KEYS.notifications, [...newNotifs, ...notifs]);
  }

  return { ...newFound, matchCount: matches.length };
}

export async function updateLostReport(reportId, updates, user) {
  let imageUrl = updates.imageUrl;
  if (updates.imageFile) {
    imageUrl = await uploadReportImage(updates.imageFile, user.uid);
  }

  const cleanUpdates = {
    itemName: updates.itemName.trim(),
    category: updates.category,
    description: updates.description.trim(),
    location: updates.location.trim(),
    lostDate: updates.lostDate,
    approximateTime: updates.approximateTime || '',
    additionalInfo: (updates.additionalInfo || '').trim(),
    ...(imageUrl !== undefined ? { imageUrl } : {}),
  };

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'lostReports', reportId), {
      ...cleanUpdates,
      updatedAt: serverTimestamp(),
    });
    return;
  }

  const now = new Date().toISOString();
  const current = readLocal(STORAGE_KEYS.lost, INITIAL_LOST_REPORTS);
  writeLocal(
    STORAGE_KEYS.lost,
    current.map((r) => (r.id === reportId ? { ...r, ...cleanUpdates, updatedAt: now } : r))
  );
}

export async function withdrawLostReport(reportId) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'lostReports', reportId));
    return;
  }
  const current = readLocal(STORAGE_KEYS.lost, INITIAL_LOST_REPORTS);
  writeLocal(
    STORAGE_KEYS.lost,
    current.filter((r) => r.id !== reportId)
  );
}

export async function deleteFoundReport(foundId) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'foundReports', foundId));
    return;
  }
  const current = readLocal(STORAGE_KEYS.found, INITIAL_FOUND_REPORTS);
  writeLocal(
    STORAGE_KEYS.found,
    current.filter((f) => f.id !== foundId)
  );
}

export async function updateComplaintStatus(reportId, newStatus) {
  const statusInfo = STATUS_MAP[newStatus];
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'lostReports', reportId), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
    return;
  }

  const now = new Date().toISOString();
  const current = readLocal(STORAGE_KEYS.lost, INITIAL_LOST_REPORTS);
  const target = current.find((r) => r.id === reportId);
  writeLocal(
    STORAGE_KEYS.lost,
    current.map((r) => (r.id === reportId ? { ...r, status: newStatus, updatedAt: now } : r))
  );

  if (target && statusInfo) {
    const notifs = readLocal(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS);
    writeLocal(STORAGE_KEYS.notifications, [
      {
        id: generateId('notif'),
        userId: target.studentId,
        title: `Status updated: "${target.itemName}"`,
        message: `Your complaint is now "${statusInfo.label}" (${statusInfo.meaning}).`,
        reportId: target.id,
        read: false,
        createdAt: now,
      },
      ...notifs,
    ]);
  }
}

export async function updateFoundStatus(foundId, newStatus) {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'foundReports', foundId), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
    return;
  }

  const current = readLocal(STORAGE_KEYS.found, INITIAL_FOUND_REPORTS);
  writeLocal(
    STORAGE_KEYS.found,
    current.map((f) => (f.id === foundId ? { ...f, status: newStatus } : f))
  );
}

export async function markNotificationRead(notificationId) {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
    return;
  }
  const notifs = readLocal(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS);
  writeLocal(
    STORAGE_KEYS.notifications,
    notifs.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
  );
}

export function resetDemoData() {
  writeLocal(STORAGE_KEYS.lost, INITIAL_LOST_REPORTS);
  writeLocal(STORAGE_KEYS.found, INITIAL_FOUND_REPORTS);
  writeLocal(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS);
}
