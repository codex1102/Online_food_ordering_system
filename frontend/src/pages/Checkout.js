import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Paper,
  TextField,
  Button,
  Box,
  Grid,
  Divider,
  List,
  ListItem,
  ListItemText,
  Alert,
  CircularProgress,
  Stack
} from '@mui/material';

const Checkout = () => {
  const navigate = useNavigate();
  const { items, loading, actionLoading } = useSelector((state) => state.cart);
  const [addressData, setAddressData] = useState({
    street: '',
    city: '',
    state: '',
    pincode: ''
  });
  const [addressErrors, setAddressErrors] = useState({
    street: '',
    city: '',
    state: '',
    pincode: ''
  });

  const formatPrice = (price) => {
    if (price === null || price === undefined) return 0;
    const number = typeof price === 'string' ? parseFloat(price) : price;
    return isNaN(number) ? 0 : parseFloat(number.toFixed(2));
  };

  const calculateSubtotal = () => {
    return items.reduce((total, item) => {
      const price = formatPrice(item.price || item.menu_item?.price);
      const quantity = parseInt(item.quantity) || 0;
      return total + (price * quantity);
    }, 0);
  };

  const deliveryFee = 40; // Fixed delivery fee
  const tax = parseFloat((calculateSubtotal() * 0.05).toFixed(2)); // 5% tax

  const calculateTotal = () => {
    return parseFloat((calculateSubtotal() + deliveryFee + tax).toFixed(2));
  };

  const handleAddressChange = (field) => (e) => {
    setAddressData({
      ...addressData,
      [field]: e.target.value
    });
    if (e.target.value.trim()) {
      setAddressErrors({
        ...addressErrors,
        [field]: ''
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    let isValid = true;

    if (!addressData.street.trim()) {
      errors.street = 'Street address is required';
      isValid = false;
    }
    if (!addressData.city.trim()) {
      errors.city = 'City is required';
      isValid = false;
    }
    if (!addressData.state.trim()) {
      errors.state = 'State is required';
      isValid = false;
    }
    if (!addressData.pincode.trim()) {
      errors.pincode = 'Pincode is required';
      isValid = false;
    } else if (!/^\d{6}$/.test(addressData.pincode)) {
      errors.pincode = 'Please enter a valid 6-digit pincode';
      isValid = false;
    }

    setAddressErrors(errors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const formattedAddress = `${addressData.street}, ${addressData.city}, ${addressData.state} - ${addressData.pincode}`;
      navigate('/payment', {
        state: {
          amount: calculateTotal(),
          address: formattedAddress,
          items: items
        }
      });
    } catch (error) {
      console.error('Checkout error:', error);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (!items.length) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="info" action={
          <Button color="inherit" size="small" onClick={() => navigate('/')}>
            Continue Shopping
          </Button>
        }>
          Your cart is empty. Please add items before proceeding to checkout.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ my: 4 }}>
      <Typography variant="h4" gutterBottom>
        Checkout
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Delivery Address
            </Typography>
            <Stack spacing={2}>
              <TextField
                fullWidth
                label="Street Address"
                variant="outlined"
                value={addressData.street}
                onChange={handleAddressChange('street')}
                error={Boolean(addressErrors.street)}
                helperText={addressErrors.street}
                placeholder="House/Flat No., Building Name, Street"
              />
              <TextField
                fullWidth
                label="City"
                variant="outlined"
                value={addressData.city}
                onChange={handleAddressChange('city')}
                error={Boolean(addressErrors.city)}
                helperText={addressErrors.city}
              />
              <TextField
                fullWidth
                label="State"
                variant="outlined"
                value={addressData.state}
                onChange={handleAddressChange('state')}
                error={Boolean(addressErrors.state)}
                helperText={addressErrors.state}
              />
              <TextField
                fullWidth
                label="Pincode"
                variant="outlined"
                value={addressData.pincode}
                onChange={handleAddressChange('pincode')}
                error={Boolean(addressErrors.pincode)}
                helperText={addressErrors.pincode}
                placeholder="6-digit pincode"
              />
            </Stack>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Order Summary
            </Typography>
            <List>
              {items.map((item) => (
                <ListItem key={item.id} sx={{ py: 1 }}>
                  <ListItemText
                    primary={item.menu_item?.name}
                    secondary={`Quantity: ${item.quantity}`}
                  />
                  <Typography variant="body1">
                    ₹{(formatPrice(item.price || item.menu_item?.price) * item.quantity).toFixed(2)}
                  </Typography>
                </ListItem>
              ))}
              <Divider sx={{ my: 2 }} />
              <ListItem>
                <ListItemText primary="Subtotal" />
                <Typography variant="body1">₹{calculateSubtotal().toFixed(2)}</Typography>
              </ListItem>
              <ListItem>
                <ListItemText primary="Delivery Fee" />
                <Typography variant="body1">₹{deliveryFee.toFixed(2)}</Typography>
              </ListItem>
              <ListItem>
                <ListItemText primary="Tax (5%)" />
                <Typography variant="body1">₹{tax.toFixed(2)}</Typography>
              </ListItem>
              <Divider sx={{ my: 2 }} />
              <ListItem>
                <ListItemText primary={<Typography variant="h6">Total</Typography>} />
                <Typography variant="h6">₹{calculateTotal().toFixed(2)}</Typography>
              </ListItem>
            </List>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, position: { md: 'sticky' }, top: { md: 24 } }}>
            <Typography variant="h6" gutterBottom>
              Order Total
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="h4" color="primary">₹{calculateTotal().toFixed(2)}</Typography>
              <Typography variant="body2" color="text.secondary">
                Including ₹{tax.toFixed(2)} in taxes
              </Typography>
            </Box>
            <Button
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              onClick={handleSubmit}
              disabled={actionLoading}
            >
              {actionLoading ? <CircularProgress size={24} /> : 'Proceed to Payment'}
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Checkout; 