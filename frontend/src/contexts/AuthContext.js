import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const navigate = useNavigate();

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setUser(null);
        setLoading(false);
        setInitialized(true);
        return false;
      }

      axios.defaults.headers.common['Authorization'] = `Token ${token}`;
      const response = await axios.get('/api/auth/user/');
      const userData = response.data;
      setUser(userData);
      setLoading(false);
      setInitialized(true);
      return true;
    } catch (error) {
      console.error('Auth check failed:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
      }
      setLoading(false);
      setInitialized(true);
      return false;
    }
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const login = async (username, password) => {
    try {
      setLoading(true);
      // First, try to login
      const loginResponse = await axios.post('/api/auth/login/', {
        username,
        password,
      });

      const { token } = loginResponse.data;

      if (!token) {
        throw new Error('No token received from server');
      }

      // Set the token in localStorage and axios headers
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Token ${token}`;

      // Get user details
      const userResponse = await axios.get('/api/auth/user/');
      const userData = userResponse.data;
      setUser(userData);

      return { success: true, isAdmin: userData.is_staff || userData.is_superuser };
    } catch (error) {
      // Clean up on error
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);

      if (error.response) {
        switch (error.response.status) {
          case 400:
            throw new Error('Please provide both username and password');
          case 401:
            throw new Error('Invalid username or password');
          case 403:
            throw new Error('Account is inactive or blocked');
          default:
            throw new Error(error.response.data.error || 'Login failed');
        }
      }
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async (redirectTo = '/login') => {
    try {
      setLoading(true);
      // Call logout endpoint if it exists
      await axios.post('/api/auth/logout/');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clean up regardless of server response
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);
      setLoading(false);
      if (redirectTo) {
        navigate(redirectTo);
      }
    }
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.is_staff || user?.is_superuser;

  // Prevent unauthorized access to admin routes
  useEffect(() => {
    if (initialized && !loading) {
      const path = window.location.pathname;
      if (path.startsWith('/admin') && path !== '/admin/login') {
        if (!isAuthenticated) {
          navigate('/admin/login', { state: { from: { pathname: path } } });
        } else if (!isAdmin) {
          navigate('/admin/login', {
            state: { from: { pathname: path } },
          });
        }
      }
    }
  }, [initialized, loading, isAuthenticated, isAdmin, navigate]);

  const value = {
    user,
    loading,
    isAuthenticated,
    isAdmin,
    login,
    logout,
    checkAuthStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext; 