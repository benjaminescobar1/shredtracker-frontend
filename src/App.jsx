
import { useState, useEffect, useRef } from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { apiRequest } from './services/api';

import Dashboard from './pages/Dashboard';
import Workouts from './pages/Workouts';
import WeightTracking from './pages/WeightTracking';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  const logoutDialog = useRef(null);

  useEffect(() => {
    async function checkSession() {
      try {
        const response = await apiRequest('/api/session');
        setIsAuthenticated(response.ok);
      } catch (error) {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    }

    checkSession();
  }, []);

  // Open the logout confirmation popup
  function openLogoutDialog() {
    setError('');
    logoutDialog.current?.showModal();
  }

  // Cancel logout
  function cancelLogout() {
    logoutDialog.current?.close();
  }

  // End the session after confirmation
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
      setIsAuthenticated(false);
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
        <h1>ShredTracker</h1>

        <nav>
          {isAuthenticated ? (
            <>
              <NavLink to="/">Dashboard</NavLink> |{' '}
              <NavLink to="/workouts">Workouts</NavLink> |{' '}
              <NavLink to="/weight">Weight Tracking</NavLink> |{' '}
              <button onClick={openLogoutDialog}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink> |{' '}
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
                ? <Dashboard />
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
            path="/login"
            element={
              isAuthenticated
                ? <Navigate to="/" replace />
                : <Login onLogin={() => setIsAuthenticated(true)} />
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
          if (loggingOut) {
            event.preventDefault();
          }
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
