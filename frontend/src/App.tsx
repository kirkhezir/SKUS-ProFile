import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';

// Authentication imports
import { LoginPage, RegisterPage } from './pages';

// Only import what we absolutely need for now
import { QueryProvider } from './lib/query.tsx';
import { ThemeProvider } from './components/ThemeProvider';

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
  <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">
        🏠 MemberHub Dashboard
      </h1>
      <p className="text-gray-600 mb-4">
        Welcome! You are successfully logged in.
      </p>
      <div className="space-y-2">
        <button
          onClick={() => {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
            window.location.href = '/login';
          }}
          className="block w-full bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700"
        >
          Logout
        </button>
      </div>
      <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
        <p className="text-sm text-green-700">✅ Authentication working</p>
        <p className="text-sm text-green-700">✅ Protected route accessible</p>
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
 * Main App Component with proper authentication flow
 */
export default function App() {
  const location = useLocation();
  console.log('App rendering at path:', location.pathname);

  return (
    <QueryProvider>
      <ThemeProvider>
        <Routes>
          {/* Default route - redirect to login if not authenticated */}
          <Route
            path="/"
            element={
              isAuthenticated() ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Public authentication routes */}
          <Route
            path="/login"
            element={
              isAuthenticated() ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <LoginPage />
              )
            }
          />
          <Route
            path="/register"
            element={
              isAuthenticated() ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <RegisterPage />
              )
            }
          />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Catch-all - redirect to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </ThemeProvider>
    </QueryProvider>
  );
}
