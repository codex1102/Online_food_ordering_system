import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Badge,
  Box,
  Menu,
  MenuItem,
  Avatar,
  useTheme,
  useMediaQuery,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Container,
  alpha,
  Popover,
  Paper,
  Stack,
} from '@mui/material';
import {
  ShoppingCart as CartIcon,
  Restaurant as RestaurantIcon,
  Receipt as OrderIcon,
  Menu as MenuIcon,
  ExitToApp as LogoutIcon,
  Login as LoginIcon,
  AccountCircle as AccountIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  Home as HomeIcon,
} from '@mui/icons-material';
import { logout } from '../../store/slices/authSlice';
import { removeFromCart, updateCartItemQuantity } from '../../store/slices/cartSlice';

const Navbar = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [anchorElUser, setAnchorElUser] = useState(null);
  const [cartAnchorEl, setCartAnchorEl] = useState(null);

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleCartClick = (event) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setCartAnchorEl(event.currentTarget);
  };

  const handleCartClose = () => {
    setCartAnchorEl(null);
  };

  const handleMobileMenuToggle = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleLogout = () => {
    dispatch(logout());
    handleCloseUserMenu();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const handleQuantityChange = async (itemId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity > 0) {
      await dispatch(updateCartItemQuantity({ itemId, quantity: newQuantity }));
    } else {
      await dispatch(removeFromCart(itemId));
    }
  };

  const handleRemoveItem = async (itemId) => {
    await dispatch(removeFromCart(itemId));
  };

  const calculateTotal = () => {
    return items.reduce((total, item) => total + (parseFloat(item.price) * item.quantity), 0);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const navItems = [
    { label: 'Home', path: '/', icon: <HomeIcon />, showAlways: true },
    { label: 'Browse', path: '/browse', icon: <RestaurantIcon />, showAlways: true },
    { label: 'Orders', path: '/orders', icon: <OrderIcon />, requireAuth: true },
  ];

  const renderMobileMenu = (
    <Drawer
      anchor="right"
      open={mobileMenuOpen}
      onClose={() => setMobileMenuOpen(false)}
      PaperProps={{
        sx: {
          width: 240,
          bgcolor: 'background.default',
        },
      }}
    >
      <Box sx={{ py: 2, px: 1 }}>
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Avatar sx={{ width: 60, height: 60, mx: 'auto', mb: 1 }}>
            {user?.username?.[0] || <AccountIcon />}
          </Avatar>
          <Typography variant="subtitle1" sx={{ fontWeight: 'medium' }}>
            {user?.username || 'Guest'}
          </Typography>
        </Box>
        <Divider sx={{ my: 1 }} />
        <List>
          {navItems.map((item) => (
            (item.showAlways || (item.requireAuth && isAuthenticated)) && (
              <ListItem
                key={item.path}
                button
                component={RouterLink}
                to={item.path}
                onClick={() => {
                  navigate(item.path);
                  setMobileMenuOpen(false);
                }}
                sx={{
                  bgcolor: isActive(item.path) ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                  borderRadius: 1,
                  mb: 0.5,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.15),
                  },
                }}
              >
                <ListItemIcon sx={{ color: isActive(item.path) ? 'primary.main' : 'inherit' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={item.label}
                  sx={{ color: isActive(item.path) ? 'primary.main' : 'inherit' }}
                />
              </ListItem>
            )
          ))}
          {isAuthenticated ? (
            <>
              <ListItem
                button
                component={RouterLink}
                to="/account"
                onClick={() => setMobileMenuOpen(false)}
                sx={{
                  borderRadius: 1,
                  mb: 0.5,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                  },
                }}
              >
                <ListItemIcon>
                  <AccountIcon />
                </ListItemIcon>
                <ListItemText primary="My Account" />
              </ListItem>
              <ListItem
                button
                onClick={handleLogout}
                sx={{
                  borderRadius: 1,
                  mb: 0.5,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.error.main, 0.1),
                  },
                }}
              >
                <ListItemIcon sx={{ color: 'error.main' }}>
                  <LogoutIcon />
                </ListItemIcon>
                <ListItemText primary="Logout" sx={{ color: 'error.main' }} />
              </ListItem>
            </>
          ) : (
            <ListItem
              button
              component={RouterLink}
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              sx={{
                borderRadius: 1,
                mb: 0.5,
                '&:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                },
              }}
            >
              <ListItemIcon>
                <LoginIcon />
              </ListItemIcon>
              <ListItemText primary="Login" />
            </ListItem>
          )}
        </List>
      </Box>
    </Drawer>
  );

  const renderDesktopUserMenu = (
    <>
      <Button
        onClick={handleOpenUserMenu}
        sx={{
          textTransform: 'none',
          color: 'inherit',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Avatar sx={{ width: 32, height: 32 }}>
          {user?.username?.[0] || <AccountIcon />}
        </Avatar>
        <Typography variant="body1">
          {user?.username || 'Guest'}
        </Typography>
      </Button>
      <Menu
        anchorEl={anchorElUser}
        open={Boolean(anchorElUser)}
        onClose={handleCloseUserMenu}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        {isAuthenticated ? (
          <>
            <MenuItem
              component={RouterLink}
              to="/account"
              onClick={handleCloseUserMenu}
            >
              <ListItemIcon>
                <AccountIcon fontSize="small" />
              </ListItemIcon>
              <Typography>My Account</Typography>
            </MenuItem>
            <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
              <ListItemIcon sx={{ color: 'error.main' }}>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              <Typography>Logout</Typography>
            </MenuItem>
          </>
        ) : (
          <MenuItem
            component={RouterLink}
            to="/login"
            onClick={handleCloseUserMenu}
          >
            <ListItemIcon>
              <LoginIcon fontSize="small" />
            </ListItemIcon>
            <Typography>Login</Typography>
          </MenuItem>
        )}
      </Menu>
    </>
  );

  const renderCartMenu = (
    <Popover
      anchorEl={cartAnchorEl}
      open={Boolean(cartAnchorEl)}
      onClose={handleCartClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'right',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      PaperProps={{
        sx: {
          mt: 1.5,
          width: 320,
          maxHeight: 400,
          overflow: 'auto',
          borderRadius: 2,
          boxShadow: theme.shadows[8],
        },
      }}
      sx={{
        '& .MuiPopover-paper': {
          width: 320,
        },
      }}
    >
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Shopping Cart</Typography>
        {items.length === 0 ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Your cart is empty
            </Typography>
            <Button
              component={RouterLink}
              to="/browse" // Updated route to point to the "All Restaurants" page
              variant="contained"
              sx={{
                textTransform: 'none',
                borderRadius: 2,
              }}
            >
              Browse Restaurants
            </Button>
          </Box>
        ) : (
          <>
            <List sx={{ mb: 2 }}>
              {items.map((item) => (
                <ListItem
                  key={item.id}
                  sx={{
                    py: 2,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                  }}
                >
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle2">{item.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      ₹{parseFloat(item.price).toFixed(2)}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton
                      size="small"
                      onClick={() => handleQuantityChange(item.id, item.quantity, -1)}
                      sx={{ 
                        color: 'text.secondary',
                        '&:hover': { color: 'primary.main' }
                      }}
                    >
                      <RemoveIcon fontSize="small" />
                    </IconButton>
                    <Typography variant="body2" sx={{ minWidth: 20, textAlign: 'center' }}>
                      {item.quantity}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => handleQuantityChange(item.id, item.quantity, 1)}
                      sx={{ 
                        color: 'text.secondary',
                        '&:hover': { color: 'primary.main' }
                      }}
                    >
                      <AddIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveItem(item.id)}
                      sx={{ 
                        color: 'error.light',
                        '&:hover': { color: 'error.main' }
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </ListItem>
              ))}
            </List>
            <Divider />
            <Box sx={{ pt: 2, pb: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="subtitle1">Total:</Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                  ₹{calculateTotal().toFixed(2)}
                </Typography>
              </Box>
              <Stack spacing={1}>
                <Button
                  fullWidth
                  variant="contained"
                  component={RouterLink}
                  to="/cart"
                  onClick={handleCartClose}
                  sx={{
                    textTransform: 'none',
                    borderRadius: 2,
                  }}
                >
                  View Cart
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={handleCartClose}
                  sx={{
                    textTransform: 'none',
                    borderRadius: 2,
                  }}
                >
                  Continue Shopping
                </Button>
              </Stack>
            </Box>
          </>
        )}
      </Paper>
    </Popover>
  );

  return (
    <AppBar 
      position="sticky" 
      elevation={0}
      sx={{
        bgcolor: 'background.default',
        borderBottom: `1px solid ${theme.palette.divider}`,
        color: 'text.primary',
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters>
          <RestaurantIcon 
            sx={{ 
              mr: 2,
              color: 'primary.main',
              fontSize: 32,
            }} 
          />
          <Typography
            variant="h5"
            component={RouterLink}
            to="/"
            sx={{
              flexGrow: { xs: 1, md: 0 },
              mr: { md: 4 },
              fontWeight: 700,
              textDecoration: 'none',
              color: 'primary.main',
              letterSpacing: '-0.5px',
            }}
          >
            FoodPanda
          </Typography>

          {!isMobile && (
            <Box sx={{ display: 'flex', flexGrow: 1, gap: 2 }}>
              {navItems.map((item) => (
                (item.showAlways || (item.requireAuth && isAuthenticated)) && (
                  <Button
                    key={item.path}
                    component={RouterLink}
                    to={item.path}
                    startIcon={item.icon}
                    onClick={() => {
                      if (!isAuthenticated && item.requireAuth) {
                        navigate('/login');
                        return;
                      }
                      if (item.path === '/' || item.path === '/browse') {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    sx={{
                      color: isActive(item.path) ? 'primary.main' : 'text.primary',
                      bgcolor: isActive(item.path) ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                      '&:hover': {
                        bgcolor: alpha(theme.palette.primary.main, 0.15),
                      },
                      textTransform: 'none',
                      borderRadius: 2,
                      px: 2,
                    }}
                  >
                    {item.label}
                  </Button>
                )
              ))}
            </Box>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Cart Icon - Always show when authenticated */}
            {isAuthenticated && (
              <IconButton
                onClick={handleCartClick}
                aria-label="Shopping cart"
                aria-controls="cart-menu"
                aria-haspopup="true"
                sx={{
                  bgcolor: Boolean(cartAnchorEl) ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.15),
                  },
                }}
              >
                <Badge 
                  badgeContent={items.length} 
                  color="primary"
                  sx={{
                    '& .MuiBadge-badge': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                    },
                  }}
                >
                  <CartIcon color={Boolean(cartAnchorEl) ? 'primary' : 'inherit'} />
                </Badge>
              </IconButton>
            )}

            {!isMobile && (
              renderDesktopUserMenu
            )}

            {isMobile && (
              <IconButton
                edge="end"
                color="inherit"
                onClick={handleMobileMenuToggle}
                sx={{
                  ml: 1,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                  },
                }}
              >
                <MenuIcon />
              </IconButton>
            )}
          </Box>
        </Toolbar>
      </Container>
      {renderMobileMenu}
      {renderCartMenu}
    </AppBar>
  );
};

export default Navbar;