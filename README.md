# 🔐 JWT Authentication – React Frontend

A modern, glassmorphism-styled React frontend that integrates with a JWT-based REST API backend. Built as part of Experiment 8 (Full Stack – JWT Authentication).

---

## 🛠 Tech Stack

| Category | Technology |
|---|---|
| Framework | React 18 (functional components + hooks) |
| Routing | react-router-dom v6 |
| HTTP Client | Axios |
| UI Library | Material UI (MUI) v5 |
| CSS Framework | Bootstrap 5 |
| Styling | Custom glassmorphism CSS |
| Font | Google Fonts – Inter |

---

## 📁 Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Login.js        ← Login form + JWT storage
│   │   └── Dashboard.js    ← Protected page + API tester
│   ├── App.js              ← Routes + ProtectedRoute HOC
│   ├── index.js            ← Entry point (Bootstrap imported here)
│   └── index.css           ← Global design system + animations
├── package.json
└── README.md
```

---

## ⚙️ Setup & Running

### Prerequisites
- Node.js ≥ 16
- Backend server running on `http://localhost:5000`

### 1. Navigate into the frontend directory
```bash
cd frontend
```

### 2. Install dependencies
```bash
npm install axios bootstrap react-router-dom @mui/material @emotion/react @emotion/styled @mui/icons-material
```

### 3. Start the development server
```bash
npm start
```

The app will open at **http://localhost:3000**

---

## 🎯 Features

| Feature | Description |
|---|---|
| 🔐 Login Page | Username + password form with validation |
| 🛡️ Protected Route | Dashboard only accessible with a valid JWT |
| 📡 API Tester | Calls `GET /protected` with Authorization header |
| 🚪 Logout | Clears sessionStorage and redirects to login |
| ⚠️ Error Handling | 401, 403, 500, network errors all handled |
| 👁️ Password Toggle | Show/hide password button on login |
| 📋 Token Display | Shortened token shown + copy to clipboard |
| 🎨 Modern UI | Glassmorphism + animations + MUI + Bootstrap |

---

## 🔑 How JWT is Handled

### Flow Diagram

```
User → POST /login → Backend returns { token: "eyJ..." }
                              ↓
              sessionStorage.setItem('token', token)
                              ↓
              Navigate to /dashboard
                              ↓
              GET /protected with header:
              Authorization: Bearer eyJ...
                              ↓
              Backend validates → returns protected data
```

### Key Implementation Details

1. **Storage**: Token is stored in `sessionStorage` (not `localStorage`).
   - This means the token is automatically cleared when the browser tab is closed.
   - More secure than `localStorage` for session-based auth.

2. **Protected Route**: `App.js` contains a `<ProtectedRoute>` component:
   ```js
   const ProtectedRoute = ({ children }) => {
    const token = sessionStorage.getItem('token');
     if (!token) return <Navigate to="/login" replace />;
     return children;
   };
   ```

3. **API Authorization**: Axios sends the token in every protected request:
   ```js
   axios.get('/protected', {
     headers: { Authorization: `Bearer ${token}` }
   });
   ```

4. **Auto-Logout**: If the server returns `401 Unauthorized`, the app automatically logs out the user after 2.5 seconds.

5. **Logout**: Removes token from sessionStorage and navigates to login:
   ```js
  sessionStorage.removeItem('token');
   navigate('/login');
   ```

---

## 🌐 Backend API Endpoints Expected

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| POST | `/login` | No | Returns `{ token: "..." }` |
| GET | `/protected` | Yes (Bearer) | Returns protected data |

### Expected Login Response
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```
> Also works if the key is `access_token` instead of `token`.

---

## 📸 Screenshots to Capture for Submission

| # | Screenshot | What to Show |
|---|---|---|
| 1 | **Login Page** | The glass card login form on a dark gradient background |
| 2 | **Invalid Credentials Error** | Red error alert after wrong username/password |
| 3 | **Network Error** | Error alert when backend is offline |
| 4 | **Dashboard** | All 3 status cards + token display after login |
| 5 | **Protected API Response** | Green success alert + JSON response body |
| 6 | **401 Error on Dashboard** | Red error after sending expired/invalid token |
| 7 | **Redirect to Login** | Browser URL showing `/login` after logout |

> **Tip**: Use browser DevTools → Application → Session Storage to show the JWT token is stored.

---

## 🔒 Security Notes for Students

- `sessionStorage` is **per-tab** and **cleared on tab close** — ideal for short sessions.
- Never store JWTs in plain `localStorage` in production apps without additional security measures.
- Always send tokens over **HTTPS** in production.
- The backend must validate the JWT signature and expiry on every request.

---

## 📦 Dependencies

```json
{
  "axios": "^1.x",
  "bootstrap": "^5.x",
  "react-router-dom": "^6.x",
  "@mui/material": "^5.x",
  "@emotion/react": "^11.x",
  "@emotion/styled": "^11.x",
  "@mui/icons-material": "^5.x"
}
```
