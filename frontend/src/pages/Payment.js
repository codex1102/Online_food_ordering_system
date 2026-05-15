import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Container,
  Typography,
  Paper,
  Box,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';
import api, { endpoints } from '../services/api';

const loadRazorpay = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  const { amount, address, items } = location.state || {};

  useEffect(() => {
    if (!amount || !address || !items) {
      navigate('/cart');
      return;
    }

    // Load Razorpay script when component mounts
    loadRazorpay().then((loaded) => {
      if (!loaded) {
        setError('Razorpay SDK failed to load. Please check your internet connection.');
      }
    });
  }, [amount, address, items, navigate]);

  const handlePayment = async () => {
    try {
      setLoading(true);
      setError(null);

      // Create order on backend
      const orderResponse = await api.post(endpoints.createPayment, {
        amount: amount,
        address: address,
        items: items.map(item => ({
          menu_item: {
            id: item.menu_item.id,
            restaurant: item.menu_item.restaurant.id,
            price: item.menu_item.price
          },
          quantity: item.quantity
        }))
      });

      if (!orderResponse.data.razorpay_key || !orderResponse.data.amount || !orderResponse.data.razorpay_order_id) {
        throw new Error('Invalid response from payment gateway');
      }

      const options = {
        key: orderResponse.data.razorpay_key,
        amount: orderResponse.data.amount * 100, // Convert to paise
        currency: orderResponse.data.currency || 'INR',
        name: 'Food Panda',
        description: 'Food Order Payment',
        order_id: orderResponse.data.razorpay_order_id,
        handler: async function (response) {
          try {
            // Verify payment on backend
            const verificationResponse = await api.post(endpoints.paymentCallback, {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });

            // Navigate to success page
            navigate('/order-success', {
              state: {
                orderId: verificationResponse.data.order_id,
                paymentId: response.razorpay_payment_id
              }
            });
          } catch (error) {
            console.error('Payment verification error:', error);
            setError('Payment verification failed. Please contact support.');
            setLoading(false);
          }
        },
        prefill: {
          name: user?.username || '',
          email: user?.email || '',
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        },
        theme: {
          color: '#FF5A5F',
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (error) {
      console.error('Payment error:', error);
      setError(
        error.response?.data?.error || 
        'Failed to process payment. Please try again later.'
      );
      setLoading(false);
    }
  };

  if (!amount || !address || !items) {
    return null;
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Payment Details
        </Typography>

        <Box sx={{ my: 3 }}>
          <Typography variant="body1" gutterBottom>
            Amount to Pay: ₹{amount.toFixed(2)}
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Delivery Address: {address}
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={handlePayment}
          disabled={loading}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            'Pay Now'
          )}
        </Button>

        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary" align="center" display="block">
            Test Card: 4111 1111 1111 1111
            <br />
            Any future expiry date, Any 3 digits CVV
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Payment; 