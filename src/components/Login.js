// Login.js – Login page component
//
// Responsibilities:
//  1. Render a username + password form
//  2. Call POST http://localhost:5000/login via Axios
//  3. On success → store JWT in sessionStorage and navigate to /dashboard
//  4. On failure → display a descriptive error message
//
// Design: Glassmorphism card on animated gradient background

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// MUI Components
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';

// Icons
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PersonIcon from '@mui/icons-material/Person';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

// ─────────────────────────────────────────────────────
// Backend base URL – change this if your server differs
// ─────────────────────────────────────────────────────
const API_BASE = 'http://localhost:5000';

function Login() {
  // ── State ──────────────────────────────────────────
  const [username, setUsername]       = useState('');
  const [password, setPassword]       = useState('');
  const [showPass, setShowPass]       = useState(false);
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);

  const navigate = useNavigate();

  // ── Handle form submission ─────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();   // prevent page reload
    setError('');          // clear previous errors
    setLoading(true);

    // Basic client-side validation
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      setLoading(false);
      return;
    }

    try {
      // POST /login with credentials
      const response = await axios.post(`${API_BASE}/login`, {
        username: username.trim(),
        password: password.trim(),
      });

      // ✅ Success: extract token from response
      const token = response.data.token || response.data.access_token;

      if (!token) {
        throw new Error('Token not found in server response.');
      }

      // ✅ Store token in sessionStorage (cleared when tab closes)
      sessionStorage.setItem('token', token);
      // Backward compatibility for any existing dashboard logic.
      sessionStorage.setItem('jwt_token', token);

      // ✅ Optional: also store username for display
      sessionStorage.setItem('username', username.trim());

      // ✅ Redirect to protected dashboard
      navigate('/dashboard');

    } catch (err) {
      // ── Error Handling ───────────────────────────────
      if (err.response) {
        // Server responded with an error status
        const status = err.response.status;
        if (status === 401) {
          setError('❌ Invalid username or password. Please try again.');
        } else if (status === 400) {
          setError('⚠️ Bad request. Check your input and try again.');
        } else if (status === 500) {
          setError('🔥 Server error. Please try again later.');
        } else {
          setError(`Error ${status}: ${err.response.data?.message || 'Login failed.'}`);
        }
      } else if (err.request) {
        // Request was made but no response received (server down / CORS)
        setError('🔌 Cannot reach the server. Make sure the backend is running on port 5000.');
      } else {
        // Something else went wrong
        setError(`Unexpected error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Render ─────────────────────────────────────────
  return (
    <div className="auth-bg">
      <div className="glass-card" style={{ width: '100%', maxWidth: 420 }}>

        {/* ── Header ── */}
        <div className="text-center mb-4">
          <div
            style={{
              width: 64, height: 64,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 1rem',
              boxShadow: '0 0 30px rgba(99,102,241,0.4)',
            }}
          >
            <LockOutlinedIcon style={{ color: '#fff', fontSize: 30 }} />
          </div>
          <h2 style={{ color: '#fff', fontWeight: 700, fontSize: '1.6rem', marginBottom: 4 }}>
            Welcome Back
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.875rem' }}>
            Sign in with your credentials to continue
          </p>
        </div>

        {/* ── Error Alert ── */}
        {error && (
          <div className="custom-alert error mb-3" role="alert">
            {error}
          </div>
        )}

        {/* ── Login Form ── */}
        <form onSubmit={handleLogin} noValidate>

          {/* Username Field */}
          <div className="mb-3">
            <label className="custom-label" htmlFor="username">
              Username
            </label>
            <div style={{ position: 'relative' }}>
              <PersonIcon
                style={{
                  position: 'absolute', left: 12, top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'rgba(255,255,255,0.35)', fontSize: 20,
                }}
              />
              <input
                id="username"
                type="text"
                className="form-control custom-input"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                style={{ paddingLeft: '2.6rem' }}
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="mb-4">
            <label className="custom-label" htmlFor="password">
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <LockOutlinedIcon
                style={{
                  position: 'absolute', left: 12, top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'rgba(255,255,255,0.35)', fontSize: 20,
                }}
              />
              <input
                id="password"
                type={showPass ? 'text' : 'password'}
                className="form-control custom-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                style={{ paddingLeft: '2.6rem', paddingRight: '2.8rem' }}
                required
              />
              {/* Toggle password visibility */}
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  position: 'absolute', right: 12, top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'rgba(255,255,255,0.4)', padding: 0,
                }}
                aria-label="Toggle password visibility"
              >
                {showPass
                  ? <VisibilityOffIcon fontSize="small" />
                  : <VisibilityIcon fontSize="small" />
                }
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <Button
            id="login-btn"
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            sx={{
              background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
              borderRadius: '10px',
              padding: '0.75rem',
              fontSize: '0.95rem',
              fontWeight: 600,
              textTransform: 'none',
              letterSpacing: '0.02em',
              boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
              fontFamily: 'Inter, sans-serif',
              '&:hover': {
                background: 'linear-gradient(135deg, #4f46e5, #0891b2)',
                boxShadow: '0 6px 28px rgba(99,102,241,0.5)',
                transform: 'translateY(-1px)',
              },
              '&:disabled': {
                background: 'rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.4)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            {loading
              ? <><CircularProgress size={18} color="inherit" sx={{ mr: 1 }} />Signing in…</>
              : 'Sign In'
            }
          </Button>
        </form>

        {/* ── Footer hint ── */}
        <div className="divider-text mt-4">JWT Secured Session</div>
        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem', margin: 0 }}>
          🔒 Your session is stored securely in <code style={{ color: '#a5b4fc' }}>sessionStorage</code>
        </p>
      </div>
    </div>
  );
}

export default Login;
