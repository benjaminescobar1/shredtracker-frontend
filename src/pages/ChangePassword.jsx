
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api';

function ChangePassword({ onPasswordChanged }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (
      newPassword.length < 8 ||
      new TextEncoder().encode(newPassword).length > 72
    ) {
      setError(
        'New password must be at least 8 characters and no more than 72 bytes.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    if (currentPassword === newPassword) {
      setError(
        'New password must be different from your current password.'
      );
      return;
    }

    setSaving(true);

    try {
      const response = await apiRequest(
        '/api/users/me/password',
        {
          method: 'PATCH',
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Unable to change password.');
        return;
      }

      // Preserve confirmation through the logout redirect
      try {
        sessionStorage.setItem(
          'passwordChangeSuccess',
          'Password changed successfully. Please log in again.'
        );
      } catch {
        // Continue logging out if browser storage is unavailable
      }

      onPasswordChanged();

      navigate('/login', { replace: true });

    } catch (error) {
      setError('Unable to connect to the server.');

    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="account-page">
      <h1>Change Password</h1>

      <p>Update your ShredTracker account password.</p>

      <section className="account-card">
        <h2>Password Settings</h2>

        {error && (
          <p className="account-error" role="alert">
            {error}
          </p>
        )}

        <form
          className="account-form"
          onSubmit={handleSubmit}
          onChange={() => setError('')}
        >
          <div className="account-field">
            <label htmlFor="current-password">
              Current Password
            </label>

            <div className="password-input-wrapper">
              <input
                id="current-password"
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(event) =>
                  setCurrentPassword(event.target.value)
                }
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                aria-controls="current-password"
                onClick={() => setShowCurrent(!showCurrent)}
              >
                {showCurrent ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="account-field">
            <label htmlFor="new-password">
              New Password
            </label>

            <div className="password-input-wrapper">
              <input
                id="new-password"
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(event) =>
                  setNewPassword(event.target.value)
                }
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
              />

              <button
                type="button"
                className="password-toggle"
                aria-controls="new-password"
                onClick={() => setShowNew(!showNew)}
              >
                {showNew ? 'Hide' : 'Show'}
              </button>
            </div>

            <small>
              Minimum 8 characters, maximum 72 bytes.
            </small>
          </div>

          <div className="account-field">
            <label htmlFor="confirm-password">
              Confirm New Password
            </label>

            <div className="password-input-wrapper">
              <input
                id="confirm-password"
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                aria-controls="confirm-password"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="password-security-notice">
            For your security, changing your password will
            sign you out of all active sessions. You will
            need to log in again.
          </div>

          <div className="account-form-actions">
            <Link to="/account-settings">
              Cancel
            </Link>

            <button type="submit" disabled={saving}>
              {saving ? 'Changing Password...' : 'Change Password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ChangePassword;
