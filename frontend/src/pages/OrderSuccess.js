import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Divider,
} from '@mui/material';
import { CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { clearCart } from '../store/slices/cartSlice';

const OrderSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { orderId, paymentId } = location.state || {};

  React.useEffect(() => {
    if (!orderId || !paymentId) {
      navigate('/');
      return;
    }
    // Clear the cart after successful order
    dispatch(clearCart());
  }, [orderId, paymentId, navigate, dispatch]);

  if (!orderId || !paymentId) {
    return null;
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <CheckCircleIcon
          color="success"
          sx={{ fontSize: 64, mb: 2 }}
        />
        <Typography variant="h4" gutterBottom>
          Order Successful!
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Thank you for your order. Your food is being prepared and will be delivered soon.
        </Typography>

        <Box sx={{ my: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Order ID: {orderId}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Payment ID: {paymentId}
          </Typography>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="outlined"
            onClick={() => navigate('/orders')}
          >
            View Orders
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate('/')}
          >
            Continue Shopping
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default OrderSuccess; 