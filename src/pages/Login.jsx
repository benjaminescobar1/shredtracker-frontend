
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api';

function Login({ onLogin }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Retrieve password change confirmation
  useEffect(() => {
    try {
      const message = sessionStorage.getItem(
        'passwordChangeSuccess'
      );

      if (message) {
        setSuccess(message);

        sessionStorage.removeItem(
          'passwordChangeSuccess'
        );
      }
    } catch {
      // Continue normally if browser storage is unavailable
    }
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await apiRequest('/api/session', {
        method: 'POST',
        body: JSON.stringify({
          identifier: identifier.trim(),
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Login failed');
        return;
      }

      const sessionActive = await onLogin();

      if (!sessionActive) {
        setError(
          'Unable to verify your session. Please try again.'
        );
        return;
      }

      navigate('/', { replace: true });

    } catch (error) {
      setError('Unable to connect to the server');

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Login</h1>

      <p>Sign in to your ShredTracker account.</p>

      {success && (
        <p className="account-success" role="status">
          {success}
        </p>
      )}

      {error && (
        <p role="alert" style={{ color: 'red' }}>
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="identifier">
            Username or Email
          </label>

          <input
            id="identifier"
            type="text"
            value={identifier}
            onChange={(event) =>
              setIdentifier(event.target.value)
            }
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>

          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            autoComplete="current-password"
            required
          />

          <label
            className="show-password"
            htmlFor="show-password"
          >
            <input
              id="show-password"
              type="checkbox"
              checked={showPassword}
              onChange={(event) =>
                setShowPassword(event.target.checked)
              }
            />
            Show Password
          </label>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
}

export default Login;
