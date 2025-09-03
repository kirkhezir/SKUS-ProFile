import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';

// Authentication imports
import { LoginPage, RegisterPage } from './pages';

/**
 * Authentication Guard - Check if user is logged in
 */
const isAuthenticated = () => {
  return localStorage.getItem('auth_token') !== null;
};

/**
 * Protected Dashboard Component
 */
const Dashboard = () => (
  <div
    style={{
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
    }}
  >
    <div
      style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        padding: '2rem',
        maxWidth: '24rem',
        width: '100%',
      }}
    >
      <h1
        style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '1rem',
        }}
      >
        🏠 MemberHub Dashboard
      </h1>
      <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
        Welcome! You are successfully logged in.
      </p>
      <div style={{ marginTop: '0.5rem' }}>
        <button
          onClick={() => {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
            window.location.href = '/login';
          }}
          style={{
            display: 'block',
            width: '100%',
            backgroundColor: '#dc2626',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </div>
      <div
        style={{
          marginTop: '1rem',
          padding: '0.75rem',
          backgroundColor: '#f0fdf4',
          border: '1px solid #bbf7d0',
          borderRadius: '4px',
        }}
      >
        <p style={{ fontSize: '0.875rem', color: '#166534' }}>
          ✅ Authentication working
        </p>
        <p style={{ fontSize: '0.875rem', color: '#166534' }}>
          ✅ Protected route accessible
        </p>
      </div>
    </div>
  </div>
);

/**
 * Protected Route Component
 */
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  return isAuthenticated() ? <>{children}</> : <Navigate to="/login" replace />;
};

/**
 * Main App Component with minimal providers
 */
export default function App() {
  const location = useLocation();
  console.log('App rendering at path:', location.pathname);

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Routes>
        {/* Default route - Show login page directly (no redirect) */}
        <Route path="/" element={<LoginPage />} />

        {/* Authentication routes - Always accessible, no auth check needed */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected routes - Only accessible after authentication */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Catch-all - Show login page for any unknown routes */}
        <Route path="*" element={<LoginPage />} />
      </Routes>
    </div>
  );
}
