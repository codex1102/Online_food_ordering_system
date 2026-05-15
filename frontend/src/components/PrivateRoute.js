import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

const PrivateRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    // Redirect to login page but save the attempted URL
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if admin access is required and user is not an admin
  if (requireAdmin && !user?.is_staff) {
    // Redirect to home page if user is not an admin
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PrivateRoute; 