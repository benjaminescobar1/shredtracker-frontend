import { useState, useEffect } from 'react';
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

  async function handleLogout() {
    setError('');

    try {
      const response = await apiRequest('/api/session', {
        method: 'DELETE'
      });

      if (!response.ok) {
        setError('Unable to log out');
        return;
      }

      setIsAuthenticated(false);
    } catch (error) {
      setError('Unable to connect to the server');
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
              <button onClick={handleLogout}>Logout</button>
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
            element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" replace />}
          />

          <Route
            path="/workouts"
            element={isAuthenticated ? <Workouts /> : <Navigate to="/login" replace />}
          />

          <Route
            path="/weight"
            element={isAuthenticated ? <WeightTracking /> : <Navigate to="/login" replace />}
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
    </div>
  );
}

export default App;