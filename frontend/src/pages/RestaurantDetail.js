import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRestaurantById } from '../store/slices/restaurantSlice';
import { addToCart } from '../store/slices/cartSlice';
import api, { endpoints } from '../services/api';
import {
  Container,
  Typography,
  Card,
  CardMedia,
  CardContent,
  Grid,
  CircularProgress,
  Box,
  Tabs,
  Tab,
  Rating,
  Chip,
  Snackbar,
  Alert,
  Divider,
  Paper,
  useTheme,
  alpha,
  IconButton,
  Avatar,
} from '@mui/material';
import {
  AccessTime as AccessTimeIcon,
  LocalShipping as DeliveryIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  LocalOffer as OfferIcon,
  MenuBook as MenuIcon,
  Grass as VegIcon,
  Add as AddIcon,
} from '@mui/icons-material';

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const RestaurantDetail = () => {
  const theme = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentRestaurant, loading, error } = useSelector((state) => state.restaurants);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [selectedTab, setSelectedTab] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [reviews, setReviews] = useState([]);

  // Get menu data using useMemo
  const menuData = useMemo(() => {
    return currentRestaurant?.menu_items || [];
  }, [currentRestaurant]);

  useEffect(() => {
    dispatch(fetchRestaurantById(id));
  }, [dispatch, id]);

  useEffect(() => {
    // Fetch reviews when restaurant ID changes
    if (id) {
      api.get(endpoints.restaurantReviews(id))
        .then(response => {
          setReviews(response.data);
        })
        .catch(error => {
          console.error('Failed to fetch reviews:', error);
          setReviews([]);
        });
    }
  }, [id]);

  const handleAddToCart = async (menuItem) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!menuItem.available) {
      setSnackbar({
        open: true,
        message: 'This item is currently not available',
        severity: 'error'
      });
      return;
    }

    try {
      await dispatch(addToCart({
        menu_item_id: menuItem.id,
        quantity: 1
      })).unwrap();
      
      setSnackbar({
        open: true,
        message: 'Item added to cart successfully',
        severity: 'success'
      });
    } catch (error) {
      console.error('Failed to add item to cart:', error);
      setSnackbar({
        open: true,
        message: error?.message || 'Failed to add item to cart',
        severity: 'error'
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        minHeight: '80vh'
      }}>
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

  if (!currentRestaurant) {
    return (
      <Container>
        <Alert severity="info" sx={{ mt: 4 }}>
          Restaurant not found
        </Alert>
      </Container>
    );
  }

  const categories = menuData.length > 0 ? [
    'All',
    ...new Set(menuData.map(item => item.category).filter(Boolean))
  ] : ['All'];

  const filteredMenu = selectedTab === 0
    ? menuData
    : menuData.filter(item => item.category === categories[selectedTab]);

  // Convert is_open to boolean and default to true if not explicitly false
  const isOpen = currentRestaurant.is_open !== false;

  return (
    <Box sx={{ bgcolor: 'grey.50', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        {/* Restaurant Header */}
        <Card 
          elevation={0}
          sx={{ 
            mb: 4,
            borderRadius: 2,
            overflow: 'hidden',
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
          }}
        >
          <Box sx={{ position: 'relative' }}>
            <CardMedia
              component="img"
              height="300"
              image={currentRestaurant.image || 'https://via.placeholder.com/800x300'}
              alt={currentRestaurant.name}
              sx={{ 
                objectFit: 'cover',
                filter: 'brightness(0.85)',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                p: 3,
                background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                color: 'white',
              }}
            >
              <Typography variant="h4" component="h1" gutterBottom>
                {currentRestaurant.name}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
                <Rating 
                  value={currentRestaurant.rating || 0} 
                  readOnly 
                  precision={0.5} 
                />
                <Typography variant="body1">
                  {reviews.length === 0 ? 'No reviews yet' : `(${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'})`}
                </Typography>
              </Box>
            </Box>
          </Box>

          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} md={8}>
                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <Chip
                    icon={<LocationIcon />}
                    label={currentRestaurant.address}
                    sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}
                  />
                  <Chip
                    icon={<PhoneIcon />}
                    label={currentRestaurant.phone}
                    sx={{ bgcolor: alpha(theme.palette.secondary.main, 0.1) }}
                  />
                </Box>
                <Typography variant="body1" paragraph>
                  {currentRestaurant.description}
                </Typography>
              </Grid>
              <Grid item xs={12} md={4}>
                <Paper 
                  elevation={0}
                  sx={{ 
                    p: 2, 
                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                    borderRadius: 2,
                  }}
                >
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AccessTimeIcon color="primary" />
                        <Typography variant="body2">Delivery Time</Typography>
                      </Box>
                      <Typography variant="body1" fontWeight="medium">
                        {currentRestaurant.delivery_time || '30-45'} mins
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <DeliveryIcon color="primary" />
                        <Typography variant="body2">Delivery Fee</Typography>
                      </Box>
                      <Typography variant="body1" fontWeight="medium">
                        ₹{currentRestaurant.delivery_fee || 'Free'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <OfferIcon color="primary" />
                        <Typography variant="body2">Min Order</Typography>
                      </Box>
                      <Typography variant="body1" fontWeight="medium">
                        ₹{currentRestaurant.minimum_order || '0'}
                      </Typography>
                    </Box>
                    <Divider sx={{ my: 1 }} />
                    <Chip
                      label={isOpen ? "Open Now" : "Closed"}
                      color={isOpen ? "success" : "error"}
                      sx={{ width: 'fit-content' }}
                    />
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Menu and Reviews Tabs */}
        <Box sx={{ mb: 4 }}>
          <Tabs 
            value={selectedTab} 
            onChange={(e, newValue) => setSelectedTab(newValue)}
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab label="Menu" />
            <Tab label={`Reviews (${reviews.length})`} />
          </Tabs>

          <TabPanel value={selectedTab} index={0}>
            {/* Menu Categories */}
            {menuData.length > 0 && (
              <Paper 
                elevation={0} 
                sx={{ 
                  mb: 4,
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                }}
              >
                <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <MenuIcon color="primary" />
                    Menu Categories
                  </Typography>
                </Box>
                <Tabs
                  value={selectedTab}
                  onChange={(e, newValue) => setSelectedTab(newValue)}
                  variant="scrollable"
                  scrollButtons="auto"
                  sx={{ px: 2 }}
                >
                  {categories.map((category, index) => (
                    <Tab 
                      key={index} 
                      label={category}
                      sx={{
                        textTransform: 'capitalize',
                        minWidth: 120,
                      }}
                    />
                  ))}
                </Tabs>
              </Paper>
            )}

            {/* Menu Items */}
            {menuData.length === 0 ? (
              <Alert 
                severity="info" 
                sx={{ 
                  mt: 4,
                  borderRadius: 2,
                }}
              >
                No menu items available for this restaurant.
              </Alert>
            ) : (
              <Grid container spacing={3}>
                {filteredMenu.map((item) => (
                  <Grid item xs={12} sm={6} md={4} key={item.id}>
                    <Card
                      elevation={0}
                      sx={{ 
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        borderRadius: 2,
                        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: theme.shadows[4],
                        },
                      }}
                    >
                      {item.image && (
                        <CardMedia
                          component="img"
                          image={item.image}
                          alt={item.name}
                          sx={{
                            objectFit: 'cover', // Ensures the image scales proportionally
                            width: '100%',      // Makes the image fit the card's width
                            height: 'auto',    // Sets a consistent height for all images
                          }}
                        />
                      )}
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                          <Typography variant="h6" gutterBottom>
                            {item.name}
                          </Typography>
                          <Typography 
                            variant="h6" 
                            color="primary"
                            sx={{ 
                              bgcolor: alpha(theme.palette.primary.main, 0.1),
                              px: 1,
                              py: 0.5,
                              borderRadius: 1,
                            }}
                          >
                            ₹{parseFloat(item.price).toFixed(2)}
                          </Typography>
                        </Box>
                        <Typography 
                          variant="body2" 
                          color="text.secondary" 
                          paragraph
                          sx={{ 
                            minHeight: 40,
                            maxHeight: 60,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                          }}
                        >
                          {item.description}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                          {item.is_vegetarian && (
                            <Chip
                              icon={<VegIcon />}
                              label="Vegetarian"
                              size="small"
                              color="success"
                              variant="outlined"
                            />
                          )}
                          {item.available ? (
                            <Chip
                              size="small"
                              label="Available"
                              color="primary"
                              variant="outlined"
                            />
                          ) : (
                            <Chip
                              size="small"
                              label="Not Available"
                              color="error"
                              variant="outlined"
                            />
                          )}
                        </Box>
                        <IconButton
                          color="primary"
                          onClick={() => handleAddToCart(item)}
                          sx={{
                            backgroundColor: 'primary.main',
                            color: 'white',
                            '&:hover': {
                              backgroundColor: 'primary.dark',
                            },
                          }}
                        >
                          <AddIcon />
                        </IconButton>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </TabPanel>

          <TabPanel value={selectedTab} index={1}>
            <Box sx={{ mb: 4 }}>
              {/* Reviews List */}
              {reviews.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  {isAuthenticated 
                    ? 'No reviews yet. Be the first one to review this restaurant!'
                    : 'No reviews yet. Sign in to be the first one to review this restaurant!'}
                </Alert>
              ) : (
                <Grid container spacing={3}>
                  {reviews.map((review) => (
                    <Grid item xs={12} key={review.id}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 3,
                          borderRadius: 2,
                          border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                        }}
                      >
                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                          <Avatar sx={{ bgcolor: 'primary.main' }}>
                            {review.user?.username ? review.user.username[0].toUpperCase() : '?'}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle1">
                              {review.user?.full_name || review.user?.username || 'Anonymous User'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(review.created_at).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </Typography>
                          </Box>
                        </Box>
                        <Rating value={review.rating} readOnly precision={0.5} sx={{ mb: 1 }} />
                        {review.comment && (
                          <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                            {review.comment}
                          </Typography>
                        )}
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          </TabPanel>
        </Box>

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
        >
          <Alert 
            onClose={handleCloseSnackbar} 
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default RestaurantDetail;