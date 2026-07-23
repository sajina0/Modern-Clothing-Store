import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Wrap any page that requires login. Redirects guests to /login,
// remembering where they were headed so we can send them back after login.
const RequireAuth = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
};

export default RequireAuth;