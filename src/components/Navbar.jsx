import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  PlusCircle,
  PackageCheck,
  ClipboardList,
  ShieldCheck,
  Bell,
  LogOut,
  User,
  Settings,
  KeyRound,
} from 'lucide-react';

export function Navbar({
  activeTab,
  onTabChange,
  currentUser,
  onLogout,
  onOpenChangePassword,
  notifications,
  onMarkNotificationRead,
  onSelectNotificationReport,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const settingsRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div
          className="brand"
          onClick={() => onTabChange('feed')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onTabChange('feed')}
        >
          <div className="brand-logo-wrap">
            <img
              src="/mgr-university-logo.jpg"
              alt="Dr. M.G.R. Educational and Research Institute University"
              className="brand-logo-img"
            />
          </div>
          <div>
            <span className="brand-title">University Lost Item Portal</span>
          </div>
        </div>

        <nav className="nav-links" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-btn ${activeTab === 'feed' ? 'active' : ''}`}
            onClick={() => onTabChange('feed')}
          >
            <Search size={16} />
            Campus Feed
          </button>
          <button
            type="button"
            className={`nav-btn ${activeTab === 'report-lost' ? 'active' : ''}`}
            onClick={() => onTabChange('report-lost')}
          >
            <PlusCircle size={16} />
            I Lost Something
          </button>
          <button
            type="button"
            className={`nav-btn ${activeTab === 'report-found' ? 'active' : ''}`}
            onClick={() => onTabChange('report-found')}
          >
            <PackageCheck size={16} />
            I Found Something
          </button>
          {!isAdmin && (
            <button
              type="button"
              className={`nav-btn ${activeTab === 'my-complaints' ? 'active' : ''}`}
              onClick={() => onTabChange('my-complaints')}
            >
              <ClipboardList size={16} />
              My Complaints
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              className={`nav-btn ${activeTab === 'admin' ? 'active' : ''}`}
              onClick={() => onTabChange('admin')}
            >
              <ShieldCheck size={16} />
              Admin Desk
            </button>
          )}
        </nav>

        <div className="nav-actions">
          <span className="user-pill" title={currentUser?.email}>
            {isAdmin ? <ShieldCheck size={14} /> : <User size={14} />}
            <span>{currentUser?.name}</span>
            <span style={{ opacity: 0.75, fontSize: '0.7rem' }}>
              ({isAdmin ? 'Admin' : 'Student'})
            </span>
          </span>

          <div className="notif-wrapper" ref={dropdownRef}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </button>

            {notifOpen && (
              <div className="notif-dropdown">
                <div className="notif-header">
                  <span>Notifications</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {unreadCount} unread
                  </span>
                </div>
                <div className="notif-list">
                  {notifications.length === 0 ? (
                    <div
                      style={{
                        padding: '18px',
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        fontSize: '0.84rem',
                      }}
                    >
                      No notifications yet.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`notif-item ${!n.read ? 'unread' : ''}`}
                        onClick={() => {
                          onMarkNotificationRead(n.id);
                          onSelectNotificationReport(n.reportId);
                          setNotifOpen(false);
                        }}
                      >
                        <div className="notif-title">{n.title}</div>
                        <div className="notif-msg">{n.message}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="notif-wrapper" ref={settingsRef}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                setSettingsOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-label="Account settings"
              title="Settings"
            >
              <Settings size={18} />
            </button>

            {settingsOpen && (
              <div className="settings-dropdown" role="menu">
                <button
                  type="button"
                  className="settings-menu-item"
                  role="menuitem"
                  onClick={() => {
                    setSettingsOpen(false);
                    onOpenChangePassword();
                  }}
                >
                  <KeyRound size={15} />
                  Change Password
                </button>
                <button
                  type="button"
                  className="settings-menu-item danger"
                  role="menuitem"
                  onClick={() => {
                    setSettingsOpen(false);
                    onLogout();
                  }}
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
