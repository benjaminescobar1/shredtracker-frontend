
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';

function AccountSettings({ user, onAccountUpdated }) {
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  function clearMessages() {
    setError('');
    setSuccess('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    clearMessages();
    setSaving(true);

    try {
      const response = await apiRequest('/api/users/me', {
        method: 'PATCH',
        body: JSON.stringify({
          name: name.trim(),
          username: username.trim().toLowerCase()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Unable to update account');
        return;
      }

      setName(data.user.name);
      setUsername(data.user.username);

      onAccountUpdated(data.user);

      setSuccess('Account updated successfully.');

    } catch (error) {
      setError('Unable to connect to the server');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="account-page">
      <h1>Account Settings</h1>
      <p>Manage your ShredTracker account information.</p>

      <section className="account-card">
        <h2>Personal Information</h2>

        {error && (
          <p className="account-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="account-success" role="status">
            {success}
          </p>
        )}

        <form
          className="account-form"
          onSubmit={handleSubmit}
          onChange={clearMessages}
        >
          <div className="account-field">
            <label htmlFor="account-name">Name</label>

            <input
              id="account-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              maxLength={100}
              required
            />
          </div>

          <div className="account-field">
            <label htmlFor="account-username">Username</label>

            <input
              id="account-username"
              type="text"
              value={username}
              onChange={(event) =>
                setUsername(event.target.value.toLowerCase())
              }
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              minLength={3}
              maxLength={30}
              pattern="[a-z0-9_]{3,30}"
              aria-describedby="account-username-help"
              required
            />

            <small id="account-username-help">
              3-30 characters. Letters, numbers, and underscores only.
            </small>
          </div>

          <div className="account-field">
            <label htmlFor="account-email">Email Address</label>

            <input
              id="account-email"
              type="email"
              value={user?.email || ''}
              readOnly
            />

            <small>
              Email address changes are currently unavailable.
            </small>
          </div>

          <div className="account-form-actions">
            <Link to="/profile">Cancel</Link>

            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default AccountSettings;
