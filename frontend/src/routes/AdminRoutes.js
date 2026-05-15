import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from '../components/admin/AdminLayout';
import RestaurantManager from '../components/admin/RestaurantManager';
import OrderManager from '../components/admin/OrderManager';
import UserManager from '../components/admin/UserManager';
import ReviewManager from '../components/admin/ReviewManager';
import PaymentManager from '../components/admin/PaymentManager';
import ProtectedRoute from '../components/ProtectedRoute';
import { useAuth } from '../contexts/AuthContext';
import { useSelector } from 'react-redux';

const AdminRoutes = () => {
  const { isAuthenticated: contextAuth, isAdmin: contextAdmin, loading: contextLoading, user: contextUser } = useAuth();
  const { isAuthenticated: reduxAuth, user: reduxUser, loading: reduxLoading } = useSelector((state) => state.auth);

  const loading = contextLoading || reduxLoading;
  const isAuthenticated = contextAuth || reduxAuth;
  const user = contextUser || reduxUser;
  const isAdmin = !!(user?.is_staff || user?.is_superuser || contextAdmin);

  if (loading) {
    return null;
  }

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <ProtectedRoute requireAdmin>
      <AdminLayout>
        <Routes>
          <Route path="restaurants" element={<RestaurantManager />} />
          <Route path="orders" element={<OrderManager />} />
          <Route path="users" element={<UserManager />} />
          <Route path="reviews" element={<ReviewManager />} />
          <Route path="payments" element={<PaymentManager />} />
          <Route path="" element={<Navigate to="restaurants" />} />
        </Routes>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default AdminRoutes; 