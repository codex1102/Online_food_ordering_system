import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSelector } from 'react-redux';
import { CircularProgress, Box } from '@mui/material';

const ProtectedRoute = ({ children, requireAdmin = false, requireAuth = true }) => {
  const { loading: contextLoading, isAdmin: contextIsAdmin, isAuthenticated: contextIsAuth, user: contextUser } = useAuth();
  const { isAuthenticated: reduxIsAuth, user: reduxUser, loading: reduxLoading } = useSelector((state) => state.auth);
  const location = useLocation();

  const isAuthenticated = contextIsAuth || reduxIsAuth;
  const user = contextUser || reduxUser;
  const isAdmin = !!(user?.is_staff || user?.is_superuser || contextIsAdmin);
  const loading = contextLoading || reduxLoading;

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  // Check for authentication if required
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check for admin privileges if required
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Check if the route requires a registered user (not a guest)
  const isGuestUser = !user?.username;
  const isProtectedRoute = ['/orders', '/cart', '/checkout', '/payment', '/order-success'].some(
    route => location.pathname.startsWith(route)
  );

  if (isGuestUser && isProtectedRoute) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute; 