// index.js – Application entry point
// Bootstrap is imported here so it's available globally across all components

import React from 'react';
import ReactDOM from 'react-dom/client';

// ✅ Bootstrap CSS – imported once here, affects the whole app
import 'bootstrap/dist/css/bootstrap.min.css';

import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
