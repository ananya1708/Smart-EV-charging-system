import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuthContext } from './useAuthContext.js';
import AuthPage from './pages/AuthPage.js';
import DashboardPage from './pages/DashboardPage.js';
import RegistrationPage from './pages/RegistrationPage.js';

// TEMPORARY Protected Route Wrapper
const ProtectedRoute = ({ element: Element }) => {
  const { token } = useAuthContext();

  // TEMPORARY BYPASS: Always allow dashboard for dev
  if (window.location.pathname.startsWith('/dashboard')) {
    return Element;
  }

  // Redirect to login if not authenticated
  return <Navigate to="/" replace />;
};

function Root() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Login */}
          <Route path="/" element={<AuthPage />} />
          
          {/* Registration */}
          <Route path="/register" element={<RegistrationPage />} />
          
          {/* Dashboard */}
          <Route 
            path="/dashboard/*" 
            element={<ProtectedRoute element={<DashboardPage />} />} 
          /> 
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default Root;
