import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase/config';
import { DEMO_USERS } from '../data/seedData';

const STUDENT_AUTH_KEY = 'campus_lf_student_session_v1';
const ADMIN_AUTH_KEY = 'campus_lf_admin_session_v1';
const REGISTERED_USERS_KEY = 'campus_lf_registered_users_v1';
const ADMIN_PASSWORD_KEY = 'campus_lf_admin_password_v1';
const AUTH_EVENT = 'campus-lf-auth-changed';

function getAdminPassword() {
  try {
    return localStorage.getItem(ADMIN_PASSWORD_KEY) || DEMO_CREDENTIALS.admin.password;
  } catch {
    return DEMO_CREDENTIALS.admin.password;
  }
}

export function isAdminPortalPath() {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.toLowerCase().startsWith('/admin');
}

function getSessionKey() {
  return isAdminPortalPath() ? ADMIN_AUTH_KEY : STUDENT_AUTH_KEY;
}

export const DEMO_CREDENTIALS = {
  student: {
    identifier: DEMO_USERS.student.studentIdNumber,
    email: DEMO_USERS.student.email,
    password: 'student123',
  },
  admin: {
    identifier: '2468024680',
    email: DEMO_USERS.admin.email,
    password: '123456789',
  },
};

function normalizeId(value = '') {
  return value.trim().toLowerCase();
}

/**
 * Maps a Roll Number or Staff ID to a valid Firebase Auth email if the user
 * did not enter an email address (useful when the college has no @college.edu mail).
 */
function toFirebaseAuthEmail(identifier) {
  const clean = normalizeId(identifier);
  if (clean.includes('@')) return clean;
  const safeId = clean.replace(/[^a-z0-9._-]/g, '_');
  return `${safeId}@campus-portal.local`;
}

function readDemoSession() {
  try {
    const raw = localStorage.getItem(getSessionKey());
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeDemoSession(user, key = getSessionKey()) {
  if (user) {
    localStorage.setItem(key, JSON.stringify(user));
  } else {
    localStorage.removeItem(key);
  }
  window.dispatchEvent(new Event(AUTH_EVENT));
}

function readRegisteredUsers() {
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRegisteredUser(userRecord) {
  const users = readRegisteredUsers();
  const filtered = users.filter((u) => u.uid !== userRecord.uid);
  localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([userRecord, ...filtered]));
}

export function subscribeToAuth(callback) {
  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        callback(null);
        return;
      }
      const tokenResult = await fbUser.getIdTokenResult();
      const isAdmin =
        tokenResult.claims?.admin === true ||
        fbUser.email === DEMO_CREDENTIALS.admin.email ||
        fbUser.email === toFirebaseAuthEmail(DEMO_CREDENTIALS.admin.identifier);

      const onAdminSite = isAdminPortalPath();
      if (onAdminSite && !isAdmin) {
        callback(null);
        return;
      }
      if (!onAdminSite && isAdmin) {
        callback(null);
        return;
      }

      callback({
        uid: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Campus User',
        email: fbUser.email || '',
        studentIdNumber: fbUser.email?.endsWith('@campus-portal.local')
          ? fbUser.email.split('@')[0].toUpperCase()
          : '',
        role: isAdmin ? 'admin' : 'student',
      });
    });
  }

  const emit = () => callback(readDemoSession());
  emit();
  const handleStorage = (e) => {
    if (!e.key || e.key === getSessionKey()) {
      emit();
    }
  };
  window.addEventListener(AUTH_EVENT, emit);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(AUTH_EVENT, emit);
    window.removeEventListener('storage', handleStorage);
  };
}

export async function loginStudent({ identifier, password }) {
  const cleanId = normalizeId(identifier);
  if (!cleanId || !password) {
    throw new Error('Please enter your Roll Number (or Email) and password.');
  }

  if (isFirebaseConfigured && auth) {
    const authEmail = toFirebaseAuthEmail(cleanId);
    const cred = await signInWithEmailAndPassword(auth, authEmail, password);
    const tokenResult = await cred.user.getIdTokenResult();
    if (tokenResult.claims?.admin === true) {
      await firebaseSignOut(auth);
      throw new Error('This account is an Admin account. Please use the Admin Login tab.');
    }
    return {
      uid: cred.user.uid,
      name: cred.user.displayName || cleanId,
      email: cred.user.email,
      studentIdNumber: cleanId.includes('@') ? '' : cleanId.toUpperCase(),
      role: 'student',
    };
  }

  if (
    cleanId === normalizeId(DEMO_CREDENTIALS.admin.identifier) ||
    cleanId === normalizeId(DEMO_CREDENTIALS.admin.email)
  ) {
    throw new Error('Admin accounts must sign in through the Admin Login tab.');
  }

  // Check default demo student
  if (
    cleanId === normalizeId(DEMO_CREDENTIALS.student.identifier) ||
    cleanId === normalizeId(DEMO_CREDENTIALS.student.email)
  ) {
    if (password !== DEMO_CREDENTIALS.student.password) {
      throw new Error('Incorrect password for demo student account (hint: student123).');
    }
    writeDemoSession(DEMO_USERS.student);
    return DEMO_USERS.student;
  }

  // Check locally registered students (matched by Roll Number or personal email)
  const registered = readRegisteredUsers();
  const match = registered.find(
    (u) =>
      normalizeId(u.studentIdNumber) === cleanId ||
      (u.email && normalizeId(u.email) === cleanId)
  );

  if (match) {
    if (match.password !== password) {
      throw new Error('Incorrect password. Please try again.');
    }
    const { password: _pw, ...sessionUser } = match;
    writeDemoSession(sessionUser);
    return sessionUser;
  }

  throw new Error(
    'Account not found. Please click "Create Student Account" to register with your Roll Number.'
  );
}

export async function registerStudent({ name, rollNumber, email, password }) {
  const cleanRoll = rollNumber.trim();
  const cleanEmail = email ? email.trim().toLowerCase() : '';

  if (!name.trim() || !cleanRoll || !password) {
    throw new Error('Full Name, College Roll Number, and Password are required.');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  if (isFirebaseConfigured && auth) {
    const authEmail = toFirebaseAuthEmail(cleanEmail || cleanRoll);
    const cred = await createUserWithEmailAndPassword(auth, authEmail, password);
    await updateProfile(cred.user, { displayName: name.trim() });
    return {
      uid: cred.user.uid,
      name: name.trim(),
      email: cleanEmail || authEmail,
      studentIdNumber: cleanRoll.toUpperCase(),
      role: 'student',
    };
  }

  if (
    normalizeId(cleanRoll) === normalizeId(DEMO_CREDENTIALS.admin.identifier) ||
    (cleanEmail && cleanEmail === normalizeId(DEMO_CREDENTIALS.admin.email))
  ) {
    throw new Error('Cannot register using reserved Admin credentials.');
  }

  const existing = readRegisteredUsers().find(
    (u) =>
      normalizeId(u.studentIdNumber) === normalizeId(cleanRoll) ||
      (cleanEmail && u.email && normalizeId(u.email) === cleanEmail)
  );
  if (existing) {
    throw new Error('A student with this Roll Number or email is already registered. Please sign in.');
  }

  const newStudent = {
    uid: `stu_${normalizeId(cleanRoll).replace(/[^a-z0-9]/g, '_')}_${Date.now().toString(36)}`,
    name: name.trim(),
    studentIdNumber: cleanRoll.toUpperCase(),
    email: cleanEmail || `${cleanRoll.toLowerCase()} (Roll No.)`,
    role: 'student',
  };

  saveRegisteredUser({ ...newStudent, password });
  writeDemoSession(newStudent);
  return newStudent;
}

export async function loginAdmin({ identifier, password }) {
  const cleanId = normalizeId(identifier);
  if (!cleanId || !password) {
    throw new Error('Please enter your Staff ID (or Admin Email) and password.');
  }

  if (isFirebaseConfigured && auth) {
    const authEmail = toFirebaseAuthEmail(cleanId);
    let cred;
    try {
      cred = await signInWithEmailAndPassword(auth, authEmail, password);
    } catch (err) {
      const isDefaultAdmin =
        (cleanId === normalizeId(DEMO_CREDENTIALS.admin.identifier) ||
          cleanId === normalizeId(DEMO_CREDENTIALS.admin.email)) &&
        password === DEMO_CREDENTIALS.admin.password;

      if (
        isDefaultAdmin &&
        (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential')
      ) {
        try {
          cred = await createUserWithEmailAndPassword(auth, authEmail, password);
          await updateProfile(cred.user, { displayName: 'Campus Security Desk' });
        } catch (createErr) {
          if (createErr.code === 'auth/email-already-in-use') {
            throw new Error('Invalid admin credentials.');
          }
          throw createErr;
        }
      } else {
        throw err;
      }
    }

    const tokenResult = await cred.user.getIdTokenResult();
    const isAdmin =
      tokenResult.claims?.admin === true ||
      authEmail === DEMO_CREDENTIALS.admin.email ||
      authEmail === toFirebaseAuthEmail(DEMO_CREDENTIALS.admin.identifier);

    if (!isAdmin) {
      await firebaseSignOut(auth);
      throw new Error('Access denied: this account does not have Admin privileges.');
    }

    return {
      uid: cred.user.uid,
      name: cred.user.displayName || 'Campus Security Admin',
      email: cred.user.email,
      role: 'admin',
    };
  }

  const isDemoAdminId =
    cleanId === normalizeId(DEMO_CREDENTIALS.admin.identifier) ||
    cleanId === normalizeId(DEMO_CREDENTIALS.admin.email);

  if (!isDemoAdminId || password !== getAdminPassword()) {
    throw new Error('Invalid admin credentials.');
  }

  writeDemoSession(DEMO_USERS.admin, ADMIN_AUTH_KEY);
  return DEMO_USERS.admin;
}

export async function changeUserPassword({ currentPassword, newPassword }, currentUser) {
  if (!currentPassword || !newPassword) {
    throw new Error('Please enter both your current and new password.');
  }
  if (newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters.');
  }

  if (isFirebaseConfigured && auth?.currentUser) {
    const user = auth.currentUser;
    if (!user.email) {
      throw new Error('Password change is not supported for this account.');
    }
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, newPassword);
    return;
  }

  if (currentUser?.role === 'admin') {
    if (currentPassword !== getAdminPassword()) {
      throw new Error('Current password is incorrect.');
    }
    localStorage.setItem(ADMIN_PASSWORD_KEY, newPassword);
    return;
  }

  const registered = readRegisteredUsers();
  const idx = registered.findIndex((u) => u.uid === currentUser?.uid);
  if (idx !== -1) {
    if (registered[idx].password !== currentPassword) {
      throw new Error('Current password is incorrect.');
    }
    registered[idx] = { ...registered[idx], password: newPassword };
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(registered));
    return;
  }

  if (currentUser?.uid === DEMO_USERS.student.uid) {
    if (currentPassword !== DEMO_CREDENTIALS.student.password) {
      throw new Error('Current password is incorrect.');
    }
    saveRegisteredUser({ ...DEMO_USERS.student, password: newPassword });
    return;
  }

  throw new Error('Unable to update password for this account.');
}

export async function logoutUser() {
  if (isFirebaseConfigured && auth) {
    await firebaseSignOut(auth);
    return;
  }
  writeDemoSession(null);
}
