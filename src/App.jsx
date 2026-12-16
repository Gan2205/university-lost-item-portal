import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { subscribeToAuth, logoutUser, isAdminPortalPath } from './services/authService';
import {
  subscribeToPortalData,
  createLostReport,
  createFoundReport,
  updateLostReport,
  withdrawLostReport,
  deleteFoundReport,
  updateComplaintStatus,
  updateFoundStatus,
  markNotificationRead,
} from './services/dataService';
import { LoginPage } from './components/LoginPage';
import { Navbar } from './components/Navbar';
import { CampusFeed } from './components/CampusFeed';
import { LostReportForm } from './components/LostReportForm';
import { FoundReportForm } from './components/FoundReportForm';
import { MyComplaints } from './components/MyComplaints';
import { AdminPanel } from './components/AdminPanel';
import { ChangePasswordModal } from './components/ChangePasswordModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [activeTab, setActiveTab] = useState('feed');
  const [lostReports, setLostReports] = useState([]);
  const [foundReports, setFoundReports] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [highlightedReportId, setHighlightedReportId] = useState(null);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  useEffect(() => {
    const unsubAuth = subscribeToAuth((user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (user) {
        setActiveTab(user.role === 'admin' ? 'admin' : 'feed');
      }
    });
    return unsubAuth;
  }, []);

  useEffect(() => {
    if (!currentUser) return undefined;
    const unsubscribe = subscribeToPortalData((data) => {
      setLostReports(data.lostReports);
      setFoundReports(data.foundReports);
      setNotifications(data.notifications);
    }, currentUser);
    return unsubscribe;
  }, [currentUser]);

  function showToast(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  }

  async function handleLogout() {
    await logoutUser();
    setToast(null);
    setHighlightedReportId(null);
  }

  async function handleCreateLost(payload) {
    setIsSubmitting(true);
    try {
      const created = await createLostReport(payload, currentUser, foundReports);
      if (created.matchCount > 0) {
        showToast(
          `Complaint submitted! Smart matching found ${created.matchCount} potential found item(s) — check My Complaints.`
        );
      } else {
        showToast('Lost item complaint submitted and saved to the portal.');
      }
      setHighlightedReportId(created.id);
      setActiveTab(currentUser.role === 'admin' ? 'admin' : 'my-complaints');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCreateFound(payload) {
    setIsSubmitting(true);
    try {
      const created = await createFoundReport(payload, currentUser, lostReports);
      if (created.matchCount > 0) {
        showToast(
          `Found item logged! ${created.matchCount} student complaint(s) were automatically notified.`
        );
      } else {
        showToast('Found item logged on the campus feed. Thank you for helping!');
      }
      setActiveTab('feed');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdateLost(reportId, updates) {
    await updateLostReport(reportId, updates, currentUser);
    showToast('Complaint details updated.');
  }

  async function handleWithdrawLost(reportId) {
    await withdrawLostReport(reportId);
    showToast('Complaint withdrawn.');
  }

  async function handleStatusChange(reportId, newStatus) {
    await updateComplaintStatus(reportId, newStatus);
    showToast('Complaint status updated and student notified.');
  }

  async function handleFoundStatusChange(foundId, newStatus) {
    await updateFoundStatus(foundId, newStatus);
    showToast(`Found item marked as ${newStatus}.`);
  }

  async function handleAdminDeleteLost(reportId) {
    await withdrawLostReport(reportId);
    showToast('Lost complaint removed from the portal.');
  }

  async function handleAdminDeleteFound(foundId) {
    await deleteFoundReport(foundId);
    showToast('Found item removed from the portal.');
  }

  if (!authReady) {
    return null;
  }

  if (!currentUser) {
    return <LoginPage portalMode={isAdminPortalPath() ? 'admin' : 'student'} />;
  }

  const userNotifications =
    currentUser.role === 'admin'
      ? notifications
      : notifications.filter((n) => n.userId === currentUser.uid);

  return (
    <div className={currentUser.role === 'admin' ? 'admin-theme' : ''}>
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenChangePassword={() => setPasswordModalOpen(true)}
        notifications={userNotifications}
        onMarkNotificationRead={markNotificationRead}
        onSelectNotificationReport={(reportId) => {
          setHighlightedReportId(reportId);
          setActiveTab(currentUser.role === 'admin' ? 'admin' : 'my-complaints');
        }}
      />

      <main className="main-container">
        {toast && (
          <div className={`alert ${toast.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'inherit',
                display: 'grid',
                placeItems: 'center',
              }}
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {activeTab === 'feed' && (
          <CampusFeed
            lostReports={lostReports}
            foundReports={foundReports}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'report-lost' && (
          <LostReportForm
            isSubmitting={isSubmitting}
            onSubmit={handleCreateLost}
            onCancel={() => setActiveTab('feed')}
          />
        )}

        {activeTab === 'report-found' && (
          <FoundReportForm
            isSubmitting={isSubmitting}
            onSubmit={handleCreateFound}
            onCancel={() => setActiveTab('feed')}
          />
        )}

        {activeTab === 'my-complaints' && currentUser.role !== 'admin' && (
          <MyComplaints
            lostReports={lostReports}
            foundReports={foundReports}
            currentUser={currentUser}
            onUpdateReport={handleUpdateLost}
            onWithdrawReport={handleWithdrawLost}
            onNavigate={setActiveTab}
            highlightedReportId={highlightedReportId}
          />
        )}

        {activeTab === 'admin' && currentUser.role === 'admin' && (
          <AdminPanel
            lostReports={lostReports}
            foundReports={foundReports}
            onStatusChange={handleStatusChange}
            onFoundStatusChange={handleFoundStatusChange}
            onDeleteLost={handleAdminDeleteLost}
            onDeleteFound={handleAdminDeleteFound}
          />
        )}
      </main>

      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        currentUser={currentUser}
        onSuccess={() => showToast('Password updated successfully.')}
      />
    </div>
  );
}
