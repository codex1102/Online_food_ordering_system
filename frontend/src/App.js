import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material';
import CssBaseline from '@mui/material/CssBaseline';
import { Provider } from 'react-redux';
import { store } from './store/index.js';
import theme from './theme';
import Layout from './components/layout/Layout';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layout components
import Navbar from './components/layout/Navbar.js';
import Footer from './components/layout/Footer.js';

// Page components
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Orders from './pages/Orders';
import Cart from './pages/Cart';
import RestaurantDetail from './pages/RestaurantDetail';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import OrderSuccess from './pages/OrderSuccess';
import NotFound from './pages/NotFound';
import Restaurants from './pages/Restaurants';
import Account from './pages/Account';
import AdminLogin from './pages/AdminLogin';
import AdminRoutes from './routes/AdminRoutes';
import AuthInitializer from './components/AuthInitializer';

const App = () => {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <AuthProvider>
            <AuthInitializer />
            <Layout>
              <Navbar />
              <main style={{ flex: 1, padding: '20px 0' }}>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/browse" element={<Restaurants />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/restaurant/:id" element={<RestaurantDetail />} />
                  <Route path="/admin/login" element={<AdminLogin />} />
                  
                  {/* Protected Routes */}
                  <Route path="/account" element={
                    <ProtectedRoute>
                      <Account />
                    </ProtectedRoute>
                  } />
                  <Route path="/dashboard" element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/*" element={
                    <ProtectedRoute requireAdmin={true}>
                      <AdminRoutes />
                    </ProtectedRoute>
                  } />
                  <Route path="/orders" element={
                    <ProtectedRoute>
                      <Orders />
                    </ProtectedRoute>
                  } />
                  <Route path="/cart" element={
                    <ProtectedRoute>
                      <Cart />
                    </ProtectedRoute>
                  } />
                  <Route path="/checkout" element={
                    <ProtectedRoute>
                      <Checkout />
                    </ProtectedRoute>
                  } />
                  <Route path="/payment" element={
                    <ProtectedRoute>
                      <Payment />
                    </ProtectedRoute>
                  } />
                  <Route path="/order-success" element={
                    <ProtectedRoute>
                      <OrderSuccess />
                    </ProtectedRoute>
                  } />

                  {/* Redirect unauthorized access to login */}
                  <Route path="/orders/*" element={<Navigate to="/login" replace />} />
                  <Route path="/cart/*" element={<Navigate to="/login" replace />} />
                  <Route path="/checkout/*" element={<Navigate to="/login" replace />} />
                  <Route path="/payment/*" element={<Navigate to="/login" replace />} />
                  <Route path="/order-success/*" element={<Navigate to="/login" replace />} />

                  {/* Admin catch-all route */}
                  <Route path="/admin" element={<Navigate to="/admin/restaurants" replace />} />

                  {/* 404 Route */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
              <Footer />
            </Layout>
          </AuthProvider>
        </Router>
      </ThemeProvider>
    </Provider>
  );
};

export default App;
