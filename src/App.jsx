import { Routes, Route, NavLink } from 'react-router-dom';

import Dashboard from './pages/Dashboard';
import Workouts from './pages/Workouts';
import WeightTracking from './pages/WeightTracking';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  return (
    <div>
      <header>
        <h1>ShredTracker</h1>

        <nav>
          <NavLink to="/">Dashboard</NavLink> |{' '}
          <NavLink to="/workouts">Workouts</NavLink> |{' '}
          <NavLink to="/weight">Weight Tracking</NavLink> |{' '}
          <NavLink to="/login">Login</NavLink> |{' '}
          <NavLink to="/register">Register</NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/workouts" element={<Workouts />} />
          <Route path="/weight" element={<WeightTracking />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
