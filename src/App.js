// App.js – Root component with routing and Protected Route logic
//
// Architecture:
//  - BrowserRouter wraps everything
//  - <ProtectedRoute> checks sessionStorage for JWT before allowing access
//  - Routes: / → Login, /dashboard → Dashboard (protected)

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

// ─────────────────────────────────────────────
// ProtectedRoute – HOC that guards private pages
// If no JWT token is found in sessionStorage, it
// redirects the user to /login automatically.
// ─────────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const token = sessionStorage.getItem('token') || sessionStorage.getItem('jwt_token');

  if (!token) {
    // No token → redirect to login
    return <Navigate to="/login" replace />;
  }

  // Token exists → render the protected component
  return children;
};

// ─────────────────────────────────────────────
// App – defines all application routes
// ─────────────────────────────────────────────
function App() {
  return (
    <Router>
      <Routes>
        {/* Default route: Login page */}
        <Route path="/" element={<Login />} />

        {/* Public route: Login page */}
        <Route path="/login" element={<Login />} />

        {/* Protected route: Dashboard (requires JWT) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Catch-all: redirect unknown paths to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
