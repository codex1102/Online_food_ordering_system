import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders } from '../store/slices/orderSlice';
import { fetchRestaurantRating, fetchRestaurants } from '../store/slices/restaurantSlice';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import jsPDF from 'jspdf';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  Chip,
  Divider,
  Tab,
  Tabs,
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
} from '@mui/material';
import {
  AccessTime as AccessTimeIcon,
  LocalDining as LocalDiningIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles'; // Import useTheme

const orderStatuses = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];

const generateInvoice = (order) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Food Panda Invoice', 105, 20, { align: 'center' });

  // Restaurant Details
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Restaurant: ${order.restaurant?.name || 'N/A'}`, 20, 40);
  doc.text(`Address: ${order.restaurant?.address || 'N/A'}`, 20, 48);

  // User Details
  let userY = 40;
  if (order.user) {
    doc.text(`Customer: ${order.user.name || 'N/A'}`, 140, userY);
    doc.text(`Email: ${order.user.email || 'N/A'}`, 140, userY + 8);
  }
  if (order.delivery_address) {
    doc.text(`Delivery Address: ${order.delivery_address || 'N/A'}`, 140, userY + 16);
  }

  // Order Details
  doc.setFont('helvetica', 'bold');
  doc.text('Order Details', 20, 60);
  doc.setFont('helvetica', 'normal');
  doc.text(`Order ID: ${order.id}`, 20, 68);
  doc.text(`Date: ${new Date(order.created_at).toLocaleString()}`, 20, 76);

  // Table Headers
  let y = 90;
  doc.setFont('helvetica', 'bold');
  doc.text('Product', 20, y);
  doc.text('Qty', 90, y);
  doc.text('Price', 110, y);
  doc.text('Total', 140, y);
  doc.setFont('helvetica', 'normal');
  y += 8;

  // Table Rows
  order.items.forEach((item) => {
    doc.text(item.product_name || 'N/A', 20, y);
    doc.text(String(item.quantity), 90, y);
    doc.text(`₹${parseFloat(item.price || 0).toFixed(2)}`, 110, y);
    doc.text(`₹${(parseFloat(item.price || 0) * item.quantity).toFixed(2)}`, 140, y);
    y += 8;

    // If product_description is long, add it in the next line
    if (item.product_description) {
      doc.setFontSize(10);
      doc.text(item.product_description, 25, y);
      doc.setFontSize(12);
      y += 6;
    }
  });

  // Calculate Subtotal, Tax, and Total
  const subtotal = order.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const deliveryFee = order.delivery_fee || 40; // Fixed delivery fee
  const tax = parseFloat((subtotal * 0.05).toFixed(2)); // 5% tax
  const total = parseFloat((subtotal + deliveryFee + tax).toFixed(2));

  // Order Summary
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.text('Order Summary', 20, y);
  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.text(`Subtotal: ₹${subtotal.toFixed(2)}`, 140, y);
  y += 8;
  doc.text(`Delivery Fee: ₹${deliveryFee.toFixed(2)}`, 140, y);
  y += 8;
  doc.text(`Tax (5%): ₹${tax.toFixed(2)}`, 140, y);
  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.text(`Total: ₹${total.toFixed(2)}`, 140, y);

  // Footer
  y += 20;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.text('Thank you for ordering with Food Panda!', 105, y, { align: 'center' });

  // Save the PDF
  doc.save(`Invoice_Order_${order.id}.pdf`);
};

const Orders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { orders, loading, error } = useSelector((state) => state.orders);
  const [selectedTab, setSelectedTab] = useState(0);
  const [reviewDialog, setReviewDialog] = useState({ open: false, orderId: null, restaurantId: null });
  const [reviewData, setReviewData] = useState({ rating: 0, comment: '' });
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewedOrders, setReviewedOrders] = useState({});
  const theme = useTheme();

  useEffect(() => {
    const fetchUserOrders = async () => {
      if (isAuthenticated && user) {
        try {
          await dispatch(fetchOrders()).unwrap();
        } catch (err) {
          console.error('Failed to fetch orders:', err);
        }
      }
    };

    fetchUserOrders();
  }, [dispatch, isAuthenticated, user]);

  // Check review status for delivered orders
  useEffect(() => {
    const checkReviewStatus = async () => {
      if (!orders || !isAuthenticated) return;
      
      const deliveredOrders = orders.filter(order => 
        order.status.toLowerCase() === 'delivered'
      );

      const newReviewedOrders = {};
      
      for (const order of deliveredOrders) {
        try {
          const response = await api.get(`/reviews/?order=${order.id}`);
          if (response.data && Array.isArray(response.data)) {
            newReviewedOrders[order.id] = response.data.length > 0;
            if (response.data.length > 0) {
              setReviewedOrders(prev => ({
                ...prev,
                [order.id]: true
              }));
            }
          }
        } catch (error) {
          console.error('Failed to fetch review status:', error);
          newReviewedOrders[order.id] = false;
        }
      }
    };

    if (isAuthenticated) {
      checkReviewStatus();
    }
  }, [orders, isAuthenticated]);

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
  };

  const handleReviewSubmit = async () => {
    try {
      setReviewError('');
      setReviewSuccess('');

      // Check authentication first
      if (!isAuthenticated) {
        setReviewError('Please log in to submit a review');
        return;
      }

      if (!reviewData.rating || reviewData.rating === 0) {
        setReviewError('Please select a rating');
        return;
      }

      // Ensure both restaurant and order IDs are provided
      if (!reviewDialog.restaurantId || !reviewDialog.orderId) {
        setReviewError('Missing restaurant or order information');
        return;
      }

      const reviewPayload = {
        restaurant_id: reviewDialog.restaurantId,
        order: reviewDialog.orderId,
        rating: parseInt(reviewData.rating),
        comment: reviewData.comment.trim() || ' ' // Ensure comment is not empty
      };

      // First check if a review already exists
      const existingReview = await api.get(`/reviews/?order=${reviewDialog.orderId}`);
      if (existingReview.data && Array.isArray(existingReview.data) && existingReview.data.length > 0) {
        setReviewedOrders(prev => ({
          ...prev,
          [reviewDialog.orderId]: true
        }));
        setReviewError('You have already reviewed this order');
        setTimeout(() => {
          setReviewDialog({ open: false, orderId: null, restaurantId: null });
          setReviewData({ rating: 0, comment: '' });
          setReviewError('');
        }, 1500);
        return;
      }

      // Submit the new review
      const response = await api.post('/reviews/', reviewPayload);
      
      if (response?.status === 201 || response?.status === 200) {
        // Immediately update the reviewed orders state
        setReviewedOrders(prev => ({
          ...prev,
          [reviewDialog.orderId]: true
        }));

        // Fetch updated restaurant rating and refresh restaurant list
        await Promise.all([
          dispatch(fetchRestaurantRating(reviewDialog.restaurantId)),
          dispatch(fetchRestaurants())
        ]);

        setReviewSuccess('Review submitted successfully!');
        
        // Close dialog and reset form after a short delay
        setTimeout(() => {
          setReviewDialog({ open: false, orderId: null, restaurantId: null });
          setReviewData({ rating: 0, comment: '' });
          setReviewSuccess('');
          setReviewError('');
        }, 1500);
        return;
      }

      throw new Error('Unexpected response from server');

    } catch (error) {
      console.error('Review submission error:', error);
      let errorMessage = 'Failed to submit review. Please try again.';
      
      if (error.response) {
        const responseData = error.response.data;

        // Handle authentication errors
        if (error.response.status === 401) {
          errorMessage = 'Please log in again to submit your review';
          // The api interceptor will handle the redirect to login
          return;
        }

        if (typeof responseData === 'string') {
          errorMessage = responseData;
        } else if (responseData.error) {
          errorMessage = responseData.error;
        } else if (responseData.detail) {
          errorMessage = responseData.detail;
        } else if (typeof responseData === 'object') {
          // Handle field-specific errors
          const errors = [];
          Object.entries(responseData).forEach(([field, messages]) => {
            if (Array.isArray(messages)) {
              errors.push(`${field}: ${messages[0]}`);
            } else if (typeof messages === 'string') {
              errors.push(`${field}: ${messages}`);
            }
          });
          if (errors.length > 0) {
            errorMessage = errors.join('. ');
          }
        }
      } else if (error.request) {
        errorMessage = 'Network Error: Please check your internet connection and try again.';
      } else {
        errorMessage = error.message || 'An unexpected error occurred.';
      }
      
      setReviewError(errorMessage);
    }
  };

  const handleViewRestaurant = (restaurantId) => {
    navigate(`/restaurant/${restaurantId}`);
  };

  const getStatusIndex = (status) => {
    return orderStatuses.findIndex(s => s.toLowerCase() === status.toLowerCase());
  };

  const filterOrders = () => {
    if (!orders) return [];
    switch (selectedTab) {
      case 0: // Active
        return orders.filter(order => 
          ['pending', 'confirmed', 'preparing', 'out_for_delivery'].includes(order.status.toLowerCase())
        );
      case 1: // Past
        return orders.filter(order => 
          ['delivered', 'cancelled'].includes(order.status.toLowerCase())
        );
      case 2: // Cancelled
        return orders.filter(order => 
          order.status.toLowerCase() === 'cancelled'
        );
      default:
        return orders;
    }
  };

  if (!isAuthenticated) {
    return null; // Don't render anything if not authenticated
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container>
        <Alert severity="error" sx={{ mt: 4 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  const filteredOrders = filterOrders();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Your Orders
      </Typography>

      {/* Order Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={selectedTab} onChange={handleTabChange}>
          <Tab label="Active Orders" />
          <Tab label="Past Orders" />
          <Tab label="Cancelled" />
        </Tabs>
      </Box>

      {filteredOrders.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <LocalDiningIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No {selectedTab === 0 ? 'active' : selectedTab === 1 ? 'past' : 'cancelled'} orders found
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredOrders.map((order) => (
            <Grid item xs={12} key={order.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" gutterBottom>
                        Order #{order.id}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Customer: {order.customer_name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Placed on: {new Date(order.created_at).toLocaleString()}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Chip
                        label={order.status}
                        color={
                          order.status.toLowerCase() === 'delivered'
                            ? 'success'
                            : order.status.toLowerCase() === 'cancelled'
                            ? 'error'
                            : 'primary'
                        }
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        <AccessTimeIcon fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                        Estimated delivery: {order.estimated_delivery_time 
                          ? new Date(order.estimated_delivery_time).toLocaleString()
                          : 'N/A'}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Order Progress */}
                  {order.status.toLowerCase() !== 'cancelled' && (
                    <Box sx={{ mb: 3 }}>
                      <Stepper activeStep={getStatusIndex(order.status)} alternativeLabel>
                        {orderStatuses.map((label) => (
                          <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                          </Step>
                        ))}
                      </Stepper>
                    </Box>
                  )}

                  {/* Restaurant Info */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Restaurant Details
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      {order.restaurant_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {order.restaurant_address}
                    </Typography>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  {/* Order Items */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Order Items
                    </Typography>
                    {order.items.map((item) => {
                      console.log('Order item:', item); // Add this line
                      return (
                        <Box
                          key={item.id}
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mb: 2,
                            p: 2,
                            border: `1px solid ${theme.palette.divider}`,
                            borderRadius: 2,
                          }}
                        >
                          {/* Product Image */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <img
                              src={item.product_image || 'https://dummyimage.com/60x60/cccccc/000000&text=No+Image'}
                              alt={item.product_name || 'Product'}
                              onError={(e) => (e.target.src = 'https://dummyimage.com/60x60/cccccc/000000&text=No+Image')}
                              style={{
                                width: 60,
                                height: 60,
                                objectFit: 'cover',
                                borderRadius: '8px',
                              }}
                            />
                            <Box>
                              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                {item.product_name || 'Unknown Product'}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {item.product_description || 'No description available'}
                              </Typography>
                            </Box>
                          </Box>

                          {/* Product Price and Quantity */}
                          <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="body1">
                              ₹{(parseFloat(item.price || 0) * item.quantity).toFixed(2)}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {item.quantity}x ₹{parseFloat(item.price || 0).toFixed(2)}
                            </Typography>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  {/* Order Summary */}
                  <Divider sx={{ my: 2 }} />
<Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
  <Box>
    <Typography variant="subtitle2" gutterBottom>
      Subtotal
    </Typography>
    <Typography variant="subtitle2" gutterBottom>
      Delivery Fee
    </Typography>
    <Typography variant="subtitle2" gutterBottom>
      Tax (5%)
    </Typography>
    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
      Total
    </Typography>
  </Box>
  <Box sx={{ textAlign: 'right' }}>
    <Typography variant="subtitle2" gutterBottom>
      ₹{order.items
        ? order.items.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2)
        : '0.00'}
    </Typography>
    <Typography variant="subtitle2" gutterBottom>
      ₹{40} {/* Fixed delivery fee */}
    </Typography>
    <Typography variant="subtitle2" gutterBottom>
      ₹{order.items
        ? (order.items.reduce((acc, item) => acc + item.price * item.quantity, 0) * 0.05).toFixed(2)
        : '0.00'}
    </Typography>
    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
      ₹{order.items
        ? (
            order.items.reduce((acc, item) => acc + item.price * item.quantity, 0) +
            (order.items.reduce((acc, item) => acc + item.price * item.quantity, 0) * 0.05) +
            40
          ).toFixed(2)
        : '0.00'}
    </Typography>
  </Box>
</Box>

                  {/* Actions */}
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    <Button
                      variant="outlined"
                      startIcon={<ReceiptIcon />}
                      onClick={() => generateInvoice(order)} // Generate PDF invoice
                    >
                      Download Receipt
                    </Button>
                    {order.status.toLowerCase() === 'delivered' && (
                      <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                        <Button
                          variant="outlined"
                          onClick={() => handleViewRestaurant(order.restaurant.id)}
                        >
                          View Restaurant
                        </Button>
                        {reviewedOrders[order.id] ? (
                          <Chip
                            label="Review Submitted"
                            color="success"
                            variant="outlined"
                          />
                        ) : (
                          <Button
                            variant="contained"
                            onClick={() => setReviewDialog({
                              open: true,
                              orderId: order.id,
                              restaurantId: order.restaurant.id
                            })}
                          >
                            Write Review
                          </Button>
                        )}
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Review Dialog */}
      <Dialog 
        open={reviewDialog.open} 
        onClose={() => setReviewDialog({ open: false, orderId: null, restaurantId: null })}
      >
        <DialogTitle>Write a Review</DialogTitle>
        <DialogContent>
          <Box sx={{ my: 2 }}>
            {reviewError && (
              <Alert severity="error" sx={{ mb: 2 }}>{reviewError}</Alert>
            )}
            {reviewSuccess && (
              <Alert severity="success" sx={{ mb: 2 }}>{reviewSuccess}</Alert>
            )}
            <Typography component="legend">Rating</Typography>
            <Rating
              name="rating"
              value={reviewData.rating}
              onChange={(event, newValue) => {
                setReviewData(prev => ({ ...prev, rating: newValue }));
              }}
              size="large"
              sx={{ mb: 2 }}
            />
            <TextField
              autoFocus
              margin="dense"
              label="Your Review"
              type="text"
              fullWidth
              multiline
              rows={4}
              value={reviewData.comment}
              onChange={(e) => setReviewData(prev => ({ ...prev, comment: e.target.value }))}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setReviewDialog({ open: false, orderId: null, restaurantId: null })}
          >
            Cancel
          </Button>
          <Button onClick={handleReviewSubmit} variant="contained">
            Submit Review
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Orders;