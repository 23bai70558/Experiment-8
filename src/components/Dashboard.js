// Dashboard.js – Protected dashboard page
//
// Responsibilities:
//  1. Verify JWT token presence (double-check after ProtectedRoute)
//  2. Display logged-in user info + session status
//  3. Allow calling GET /protected with Bearer token in Authorization header
//  4. Display the server response on the UI
//  5. Provide a Logout button that clears sessionStorage and redirects

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// MUI Components
import Button    from '@mui/material/Button';
import Chip      from '@mui/material/Chip';
import Tooltip   from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';

// MUI Icons
import DashboardIcon    from '@mui/icons-material/Dashboard';
import LogoutIcon       from '@mui/icons-material/Logout';
import ShieldIcon       from '@mui/icons-material/Shield';
import CheckCircleIcon  from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon from '@mui/icons-material/Error';
import ContentCopyIcon  from '@mui/icons-material/ContentCopy';
import ApiIcon          from '@mui/icons-material/Api';
import PersonIcon       from '@mui/icons-material/Person';

// ─────────────────────────────────────────────────────
// Backend base URL
// ─────────────────────────────────────────────────────
const API_BASE = 'http://localhost:5000';

function Dashboard() {
  // ── State ──────────────────────────────────────────
  const [apiResponse, setApiResponse]   = useState(null);   // raw response data
  const [apiStatus, setApiStatus]       = useState(null);    // 'success' | 'error'
  const [apiMessage, setApiMessage]     = useState('');      // human-readable info
  const [loading, setLoading]           = useState(false);
  const [copied, setCopied]             = useState(false);
  const [loginTime]                     = useState(new Date().toLocaleTimeString());

  const navigate = useNavigate();

  // ── Read JWT token from sessionStorage ─────────────
  const token    = sessionStorage.getItem('token') || sessionStorage.getItem('jwt_token');
  const username = sessionStorage.getItem('username') || 'User';

  // ── Safety net: redirect if no token ───────────────
  // (ProtectedRoute already does this, but it's good practice)
  useEffect(() => {
    if (!token) {
      navigate('/login', { replace: true });
    }
  }, [token, navigate]);

  // ── Helper: shorten token for display ──────────────
  const shortToken = token
    ? `${token.slice(0, 20)}…${token.slice(-10)}`
    : 'N/A';

  // ── Copy token to clipboard ─────────────────────────
  const handleCopyToken = () => {
    navigator.clipboard.writeText(token || '').then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // ── Call GET /protected ─────────────────────────────
  const callProtectedAPI = async () => {
    setLoading(true);
    setApiResponse(null);
    setApiStatus(null);
    setApiMessage('');

    try {
      const response = await axios.get(`${API_BASE}/protected`, {
        headers: {
          // ✅ JWT sent as Bearer token in Authorization header
          Authorization: `Bearer ${token}`,
        },
      });

      // ✅ Success
      setApiResponse(response.data);
      setApiStatus('success');
      setApiMessage(`✅ 200 OK — Data received from /protected`);

    } catch (err) {
      // ── Error Handling ──────────────────────────────
      setApiStatus('error');

      if (err.response) {
        const status = err.response.status;

        if (status === 401) {
          setApiMessage('❌ 401 Unauthorized — Token is invalid or expired. Please log in again.');
          setApiResponse(err.response.data);

          // Auto-logout on expired token
          setTimeout(() => handleLogout(), 2500);

        } else if (status === 403) {
          setApiMessage('🚫 403 Forbidden — You do not have access to this resource.');
          setApiResponse(err.response.data);

        } else if (status === 500) {
          setApiMessage('🔥 500 Server Error — The server encountered an error.');
          setApiResponse(err.response.data);

        } else {
          setApiMessage(`Error ${status}: ${err.response.data?.message || 'API call failed.'}`);
          setApiResponse(err.response.data);
        }
      } else if (err.request) {
        setApiMessage('🔌 No response from server. Is the backend running on port 5000?');
      } else {
        setApiMessage(`Unexpected error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Logout ──────────────────────────────────────────
  const handleLogout = () => {
    // ✅ Clear all session data
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('jwt_token');
    sessionStorage.removeItem('username');

    // Redirect to login page
    navigate('/login', { replace: true });
  };

  // ── Render ─────────────────────────────────────────
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f1117 0%, #1a1f2e 50%, #0d1b2a 100%)',
        padding: '2rem 1rem',
      }}
    >
      <div style={{ maxWidth: 780, margin: '0 auto' }}>

        {/* ══ Top Navigation Bar ══════════════════════ */}
        <div
          className="glass-card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.5rem',
            marginBottom: '1.5rem',
            borderRadius: 14,
          }}
        >
          {/* Left: App title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <DashboardIcon style={{ color: '#6366f1', fontSize: 28 }} />
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.1rem' }}>
              JWT Dashboard
            </span>
          </div>

          {/* Center: user badge */}
          <Chip
            icon={<PersonIcon style={{ color: '#a5b4fc' }} />}
            label={username}
            variant="outlined"
            sx={{
              color: '#a5b4fc',
              borderColor: 'rgba(99,102,241,0.4)',
              bgcolor: 'rgba(99,102,241,0.1)',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
            }}
          />

          {/* Right: Logout button */}
          <Button
            id="logout-btn"
            onClick={handleLogout}
            variant="outlined"
            startIcon={<LogoutIcon />}
            sx={{
              color: '#f87171',
              borderColor: 'rgba(239,68,68,0.4)',
              borderRadius: '10px',
              textTransform: 'none',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 600,
              '&:hover': {
                borderColor: '#f87171',
                background: 'rgba(239,68,68,0.1)',
              },
            }}
          >
            Logout
          </Button>
        </div>

        {/* ══ Status Cards Row ════════════════════════ */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          {/* Card: Session Active */}
          <div className="glass-card" style={{ padding: '1.25rem', borderRadius: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <CheckCircleIcon style={{ color: '#22d3ee', fontSize: 20 }} />
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Session
              </span>
            </div>
            <p style={{ color: '#fff', fontWeight: 700, margin: 0, fontSize: '1.1rem' }}>
              Active ✅
            </p>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', margin: '4px 0 0' }}>
              Logged in at {loginTime}
            </p>
          </div>

          {/* Card: Auth Method */}
          <div className="glass-card" style={{ padding: '1.25rem', borderRadius: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <ShieldIcon style={{ color: '#a78bfa', fontSize: 20 }} />
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Auth Method
              </span>
            </div>
            <p style={{ color: '#fff', fontWeight: 700, margin: 0, fontSize: '1.1rem' }}>
              JWT Bearer
            </p>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', margin: '4px 0 0' }}>
              Header: Authorization
            </p>
          </div>

          {/* Card: Storage */}
          <div className="glass-card" style={{ padding: '1.25rem', borderRadius: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <ApiIcon style={{ color: '#34d399', fontSize: 20 }} />
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Storage
              </span>
            </div>
            <p style={{ color: '#fff', fontWeight: 700, margin: 0, fontSize: '1.1rem' }}>
              sessionStorage
            </p>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', margin: '4px 0 0' }}>
              Cleared on tab close
            </p>
          </div>
        </div>

        {/* ══ Token Section ═══════════════════════════ */}
        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: 14, marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h6 style={{ color: 'rgba(255,255,255,0.7)', margin: 0, fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              🔑 Your JWT Token
            </h6>
            <Tooltip title={copied ? 'Copied!' : 'Copy full token'} arrow>
              <Button
                id="copy-token-btn"
                size="small"
                onClick={handleCopyToken}
                startIcon={<ContentCopyIcon fontSize="small" />}
                sx={{
                  color: copied ? '#34d399' : '#a5b4fc',
                  textTransform: 'none',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '0.78rem',
                  minWidth: 0,
                }}
              >
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </Tooltip>
          </div>

          {/* Shortened token display */}
          <div
            style={{
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 10,
              padding: '0.75rem 1rem',
              fontFamily: 'monospace',
              fontSize: '0.82rem',
              color: '#a5b4fc',
              wordBreak: 'break-all',
              letterSpacing: '0.02em',
            }}
          >
            {shortToken}
          </div>
        </div>

        {/* ══ API Call Section ═════════════════════════ */}
        <div className="glass-card" style={{ padding: '1.5rem', borderRadius: 14 }}>
          <h6 style={{
            color: 'rgba(255,255,255,0.7)', margin: '0 0 0.5rem',
            fontWeight: 600, fontSize: '0.85rem',
            textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>
            🛡️ Test Protected Endpoint
          </h6>

          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.82rem', marginBottom: '1rem' }}>
            Sends{' '}
            <code style={{ color: '#fbbf24', background: 'rgba(251,191,36,0.1)', padding: '2px 6px', borderRadius: 4 }}>
              GET /protected
            </code>
            {' '}with your JWT in the Authorization header.
          </p>

          {/* Call API Button */}
          <Button
            id="call-api-btn"
            onClick={callProtectedAPI}
            variant="contained"
            disabled={loading}
            startIcon={loading ? null : <ShieldIcon />}
            fullWidth
            sx={{
              background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
              borderRadius: '10px',
              padding: '0.75rem',
              fontSize: '0.92rem',
              fontWeight: 600,
              textTransform: 'none',
              fontFamily: 'Inter, sans-serif',
              boxShadow: '0 4px 20px rgba(99,102,241,0.3)',
              mb: 2,
              '&:hover': {
                background: 'linear-gradient(135deg, #4f46e5, #0891b2)',
                boxShadow: '0 6px 28px rgba(99,102,241,0.45)',
                transform: 'translateY(-1px)',
              },
              '&:disabled': {
                background: 'rgba(255,255,255,0.08)',
                color: 'rgba(255,255,255,0.3)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            {loading
              ? <><CircularProgress size={18} color="inherit" sx={{ mr: 1 }} /> Calling API…</>
              : 'Call GET /protected'
            }
          </Button>

          {/* Status Message */}
          {apiMessage && (
            <div
              className={`custom-alert ${apiStatus === 'success' ? 'success' : 'error'} mb-3`}
              role="alert"
            >
              {apiStatus === 'success'
                ? <CheckCircleIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle' }} />
                : <ErrorOutlineIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle' }} />
              }
              {apiMessage}
            </div>
          )}

          {/* Response Body */}
          {apiResponse !== null && (
            <>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Response Body:
              </p>
              <div className="response-box">
                {JSON.stringify(apiResponse, null, 2)}
              </div>
            </>
          )}
        </div>

        {/* ══ Footer ══════════════════════════════════ */}
        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: '0.72rem', marginTop: '2rem' }}>
          JWT Auth Demo • React + Axios + MUI • Backend @ {API_BASE}
        </p>
      </div>
    </div>
  );
}

export default Dashboard;
