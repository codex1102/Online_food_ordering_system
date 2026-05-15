import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Button,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  Restaurant as RestaurantIcon,
} from '@mui/icons-material';
import { removeFromCart, updateCartItemQuantity, fetchCartItems } from '../store/slices/cartSlice';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading, actionLoading, error } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(fetchCartItems());
  }, [dispatch]);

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

  const formatPrice = (price) => {
    if (price === null || price === undefined) return 0;
    const number = typeof price === 'string' ? parseFloat(price) : price;
    return isNaN(number) ? 0 : parseFloat(number.toFixed(2));
  };

  const calculateItemTotal = (item) => {
    if (!item) return 0;
    return formatPrice(item.total || 0);
  };

  const calculateTotal = () => {
    if (!Array.isArray(items)) return 0;
    const total = items.reduce((sum, item) => sum + calculateItemTotal(item), 0);
    return parseFloat(total.toFixed(2));
  };

  if (loading && !items.length) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!items.length) {
    return (
      <Container maxWidth="md">
        <Paper sx={{ p: 4, mt: 4, textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom>
            Your cart is empty
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/')}
            startIcon={<RestaurantIcon />}
            sx={{ mt: 2 }}
          >
            Browse Restaurants
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Typography variant="h4" gutterBottom sx={{ mt: 4 }}>
        Your Cart
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Image</TableCell> {/* New column for item image */}
              <TableCell>Item</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell align="center">Quantity</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => {
              const itemPrice = formatPrice(item.price || item.menu_item?.price);
              const itemTotal = calculateItemTotal(item);
              const itemImage = item.menu_item?.image || 'placeholder-image-url'; // Fallback to a placeholder if no image

              return (
                <TableRow
                  key={item.id}
                  sx={{
                    opacity: actionLoading ? 0.7 : 1,
                    transition: 'opacity 0.2s ease-in-out',
                  }}
                >
                  <TableCell>
                    <img
                      src={itemImage}
                      alt={item.menu_item?.name || 'Item'}
                      style={{
                        width: 50,
                        height: 50,
                        objectFit: 'cover',
                        borderRadius: '8px',
                      }}
                    />
                  </TableCell>
                  <TableCell>{item.menu_item?.name || 'Unknown Item'}</TableCell>
                  <TableCell align="right">₹{itemPrice.toFixed(2)}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => handleQuantityChange(item.id, item.quantity, -1)}
                      disabled={actionLoading}
                    >
                      <RemoveIcon />
                    </IconButton>
                    <Typography component="span" sx={{ mx: 2 }}>
                      {item.quantity}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => handleQuantityChange(item.id, item.quantity, 1)}
                      disabled={actionLoading}
                    >
                      <AddIcon />
                    </IconButton>
                  </TableCell>
                  <TableCell align="right">₹{itemTotal.toFixed(2)}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      color="error"
                      onClick={() => handleRemoveItem(item.id)}
                      disabled={actionLoading}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Box
        sx={{
          mt: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Button
          variant="outlined"
          color="primary"
          onClick={() => navigate('/')}
          startIcon={<RestaurantIcon />}
          disabled={actionLoading}
        >
          Continue Shopping
        </Button>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="h5">
            Total: ₹{calculateTotal().toFixed(2)}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={() => navigate('/checkout')}
            disabled={actionLoading}
          >
            Proceed to Checkout
          </Button>
        </Box>
      </Box>
      {actionLoading && (
        <Box
          sx={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1000,
          }}
        >
          <CircularProgress />
        </Box>
      )}
    </Container>
  );
};

export default Cart;