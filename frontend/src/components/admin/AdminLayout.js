import React, { useEffect } from 'react';
import { Box, AppBar, Toolbar, Typography, Button, Tabs, Tab } from '@mui/material';
import { styled } from '@mui/material/styles';
import {
  Restaurant,
  ShoppingCart,
  People,
  RateReview,
  Payment,
  Logout as LogoutIcon,
  Home as HomeIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Main = styled('main')(({ theme }) => ({
  flexGrow: 1,
  padding: theme.spacing(3),
  backgroundColor: theme.palette.background.default,
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  position: 'relative',
  marginTop: 112, // Height of AppBar + Tabs
}));

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user, isAdmin } = useAuth();

  useEffect(() => {
    // Redirect non-admin users
    if (!isAdmin) {
      navigate('/');
    }
  }, [isAdmin, navigate]);

  const menuItems = [
    { text: 'Restaurants', icon: <Restaurant />, path: '/admin/restaurants' },
    { text: 'Orders', icon: <ShoppingCart />, path: '/admin/orders' },
    { text: 'Users', icon: <People />, path: '/admin/users' },
    { text: 'Reviews', icon: <RateReview />, path: '/admin/reviews' },
    { text: 'Payments', icon: <Payment />, path: '/admin/payments' },
  ];

  const handleLogout = async () => {
    try {
      await logout('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleSwitchToUser = () => {
    navigate('/');
  };

  const getCurrentTabIndex = () => {
    const currentPath = location.pathname;
    const index = menuItems.findIndex(item => item.path === currentPath);
    return index !== -1 ? index : 0;
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <AppBar position="fixed" sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}>
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h6" noWrap component="div">
            Food Panda Admin
          </Typography>
          <Box>
            <Button
              color="inherit"
              onClick={handleSwitchToUser}
              startIcon={<HomeIcon />}
              sx={{ 
                mr: 2,
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                }
              }}
            >
              Switch to User Panel
            </Button>
            <Button
              color="inherit"
              onClick={handleLogout}
              startIcon={<LogoutIcon />}
              sx={{ 
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                }
              }}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
        <Tabs
          value={getCurrentTabIndex()}
          sx={{
            backgroundColor: theme => theme.palette.primary.dark,
            '& .MuiTab-root': {
              minHeight: 48,
              color: 'rgba(255, 255, 255, 0.7)',
              '&.Mui-selected': {
                color: '#fff',
              },
            },
          }}
        >
          {menuItems.map((item) => (
            <Tab
              key={item.text}
              icon={item.icon}
              label={item.text}
              onClick={() => navigate(item.path)}
              sx={{
                display: 'flex',
                flexDirection: 'row',
                gap: 1,
                '& .MuiSvgIcon-root': {
                  marginBottom: '0 !important',
                  marginRight: 1,
                },
              }}
            />
          ))}
        </Tabs>
      </AppBar>
      <Main>
        <Box sx={{ flex: 1, width: '100%' }}>
          {children}
        </Box>
      </Main>
    </Box>
  );
};

export default AdminLayout;