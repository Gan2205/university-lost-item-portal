import React, { useState } from 'react';
import {
  ShieldCheck,
  User,
  Lock,
  IdCard,
  LogIn,
  UserPlus,
  AlertCircle,
} from 'lucide-react';
import {
  loginStudent,
  registerStudent,
  loginAdmin,
} from '../services/authService';

export function LoginPage({ portalMode = 'student' }) {
  const [isRegistering, setIsRegistering] = useState(false);

  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (portalMode === 'admin') {
        await loginAdmin({ identifier, password });
      } else if (isRegistering) {
        await registerStudent({
          name,
          rollNumber,
          email: contactEmail,
          password,
        });
      } else {
        await loginStudent({ identifier, password });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo-banner">
          <img
            src="/mgr-university-logo.jpg"
            alt="Dr. M.G.R. Educational and Research Institute University"
          />
        </div>
        <div className={`login-brand ${portalMode === 'admin' ? 'admin-brand' : ''}`}>
          <div>
            <h1>University Lost Item Portal</h1>
            <p>
              {portalMode === 'admin'
                ? 'Campus Security & Administration Portal'
                : 'Student Lost & Found Portal'}
            </p>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div style={{ marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
              {portalMode === 'admin'
                ? 'Campus Security & Admin Desk'
                : isRegistering
                  ? 'Create Student Account'
                  : 'Student Portal Sign In'}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              {portalMode === 'admin'
                ? 'Authorized staff only. Sign in with your Staff ID or Admin email.'
                : isRegistering
                  ? 'Register using your College Roll Number (no college email required).'
                  : 'Sign in with your College Roll Number / Student ID or personal email.'}
            </p>
          </div>

          {error && (
            <div className="alert alert-error">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertCircle size={16} />
                {error}
              </span>
            </div>
          )}

          {portalMode === 'student' && isRegistering ? (
            <>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label" htmlFor="reg-name">
                  <span>Full Name</span>
                  <span className="req-tag">Required</span>
                </label>
                <input
                  id="reg-name"
                  className="form-control"
                  type="text"
                  placeholder="e.g., Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label" htmlFor="reg-roll">
                  <span>College Roll Number / Student ID</span>
                  <span className="req-tag">Required</span>
                </label>
                <input
                  id="reg-roll"
                  className="form-control"
                  type="text"
                  placeholder="e.g., 22CS104 or UNI-2026-042"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label className="form-label" htmlFor="reg-email">
                  <span>Personal Email (Gmail / Outlook)</span>
                  <span className="opt-tag">Optional</span>
                </label>
                <input
                  id="reg-email"
                  className="form-control"
                  type="email"
                  placeholder="e.g., name@gmail.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>
            </>
          ) : (
            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label" htmlFor="login-identifier">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <IdCard size={14} />
                  {portalMode === 'admin'
                    ? 'Staff ID or Admin Email'
                    : 'Roll Number / Student ID or Email'}
                </span>
              </label>
              <input
                id="login-identifier"
                className="form-control"
                type="text"
                placeholder={
                  portalMode === 'admin'
                    ? 'Enter Staff ID'
                    : 'e.g., UNI-2026-042 or name@gmail.com'
                }
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group" style={{ marginBottom: 18 }}>
            <label className="form-label" htmlFor="login-password">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Lock size={14} />
                Password
              </span>
            </label>
            <input
              id="login-password"
              className="form-control"
              type="password"
              placeholder={isRegistering ? 'At least 6 characters' : 'Enter your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className={`btn ${portalMode === 'admin' ? 'btn-admin' : 'btn-primary'}`}
            style={{ width: '100%' }}
            disabled={loading}
          >
            {isRegistering ? <UserPlus size={17} /> : <LogIn size={17} />}
            {loading
              ? 'Signing in...'
              : portalMode === 'admin'
                ? 'Sign In to Admin Desk'
                : isRegistering
                  ? 'Register & Sign In'
                  : 'Sign In as Student'}
          </button>

          {portalMode === 'student' && (
            <div style={{ textAlign: 'center', marginTop: 14, fontSize: '0.84rem' }}>
              {isRegistering ? (
                <span>
                  Already have a student account?{' '}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      setIsRegistering(false);
                      setError('');
                    }}
                  >
                    Sign In
                  </button>
                </span>
              ) : (
                <span>
                  New student?{' '}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      setIsRegistering(true);
                      setError('');
                    }}
                  >
                    Register with Roll Number
                  </button>
                </span>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
