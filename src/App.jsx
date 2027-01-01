
import { useState, useEffect, useRef } from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { apiRequest } from './services/api';

import Dashboard from './pages/Dashboard';
import Workouts from './pages/Workouts';
import WeightTracking from './pages/WeightTracking';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import AccountSettings from './pages/AccountSettings';
import ChangePassword from './pages/ChangePassword';
import ProfileMenu from './components/ProfileMenu';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  const isAuthenticated = Boolean(user);
  const logoutDialog = useRef(null);

  async function checkSession() {
    try {
      const response = await apiRequest('/api/session');

      if (!response.ok) {
        setUser(null);
        return false;
      }

      const data = await response.json();

      setUser({
        user_id: data.user_id,
        name: data.name,
        username: data.username,
        email: data.email
      });

      return true;

    } catch (error) {
      setUser(null);
      return false;

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    checkSession();
  }, []);

  function handleAccountUpdated(updatedUser) {
    setUser(updatedUser);
  }

  function handlePasswordChanged() {
    setError('');
    setUser(null);
  }

  function openLogoutDialog() {
    setError('');
    logoutDialog.current?.showModal();
  }

  function cancelLogout() {
    logoutDialog.current?.close();
  }

  async function handleLogout() {
    setError('');
    setLoggingOut(true);

    try {
      const response = await apiRequest('/api/session', {
        method: 'DELETE'
      });

      if (!response.ok) {
        setError('Unable to log out');
        return;
      }

      logoutDialog.current?.close();
      setUser(null);

    } catch (error) {
      setError('Unable to connect to the server');

    } finally {
      setLoggingOut(false);
    }
  }

  if (loading) {
    return <p>Loading ShredTracker...</p>;
  }

  return (
    <div>
      <header>
        <div className="header-top">
          <h1>ShredTracker</h1>

          {isAuthenticated && (
            <ProfileMenu
              user={user}
              onLogout={openLogoutDialog}
            />
          )}
        </div>

        <nav>
          {isAuthenticated ? (
            <>
              <NavLink to="/">Dashboard</NavLink>
              {' | '}
              <NavLink to="/workouts">Workouts</NavLink>
              {' | '}
              <NavLink to="/weight">Weight Tracking</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              {' | '}
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </header>

      <main>
        {error && <p role="alert">{error}</p>}

        <Routes>
          <Route
            path="/"
            element={
              isAuthenticated
                ? <Dashboard user={user} />
                : <Navigate to="/login" replace />
            }
          />

          <Route
            path="/workouts"
            element={
              isAuthenticated
                ? <Workouts />
                : <Navigate to="/login" replace />
            }
          />

          <Route
            path="/weight"
            element={
              isAuthenticated
                ? <WeightTracking />
                : <Navigate to="/login" replace />
            }
          />

          <Route
            path="/profile"
            element={
              isAuthenticated
                ? <Profile user={user} />
                : <Navigate to="/login" replace />
            }
          />

          <Route
            path="/account-settings"
            element={
              isAuthenticated
                ? (
                  <AccountSettings
                    user={user}
                    onAccountUpdated={handleAccountUpdated}
                  />
                )
                : <Navigate to="/login" replace />
            }
          />

          <Route
            path="/change-password"
            element={
              isAuthenticated
                ? (
                  <ChangePassword
                    onPasswordChanged={handlePasswordChanged}
                  />
                )
                : <Navigate to="/login" replace />
            }
          />

          <Route
            path="/login"
            element={
              isAuthenticated
                ? <Navigate to="/" replace />
                : <Login onLogin={checkSession} />
            }
          />

          <Route
            path="/register"
            element={
              isAuthenticated
                ? <Navigate to="/" replace />
                : <Register />
            }
          />
        </Routes>
      </main>

      <dialog
        ref={logoutDialog}
        className="logout-modal"
        aria-labelledby="logout-title"
        aria-describedby="logout-description"
        onCancel={(event) => {
          if (loggingOut) event.preventDefault();
        }}
      >
        <h2 id="logout-title">Confirm Logout</h2>

        <p id="logout-description">
          Are you sure you want to log out of ShredTracker?
        </p>

        {error && (
          <p className="logout-error" role="alert">
            {error}
          </p>
        )}

        <div className="logout-modal-actions">
          <button
            className="logout-cancel-button"
            onClick={cancelLogout}
            disabled={loggingOut}
            autoFocus
          >
            Cancel
          </button>

          <button
            className="logout-confirm-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? 'Logging out...' : 'Log Out'}
          </button>
        </div>
      </dialog>
    </div>
  );
}

export default App;
