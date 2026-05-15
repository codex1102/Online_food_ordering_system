import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRestaurants } from '../store/slices/restaurantSlice';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Box,
  CircularProgress,
  TextField,
  InputAdornment,
  Chip,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Rating,
  IconButton,
  Divider,
  useTheme,
  alpha,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  AccessTime as AccessTimeIcon,
  Restaurant as RestaurantIcon,
  LocalShipping as DeliveryIcon,
  FilterAlt as FilterIcon,
  LocalOffer as LocalOfferIcon,
  Sort as SortIcon,
  MenuBook as MenuIcon,
  Star as StarIcon,
} from '@mui/icons-material';

const Restaurants = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { restaurants, loading, error } = useSelector((state) => ({
    restaurants: state.restaurants.restaurants || [],
    loading: state.restaurants.loading,
    error: state.restaurants.error
  }));
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('all');
  const [sortBy, setSortBy] = useState('rating');

  useEffect(() => {
    dispatch(fetchRestaurants());
  }, [dispatch]);

  // Safely get cuisine types from valid restaurants
  const cuisineTypes = ['all', ...new Set(
    restaurants
      .filter(restaurant => restaurant && restaurant.cuisine_type)
      .map(restaurant => restaurant.cuisine_type)
  )];

  // Filter and sort restaurants
  const filteredRestaurants = restaurants
    .filter(restaurant => {
      if (!restaurant) return false;
      const name = restaurant.name?.toLowerCase() || '';
      const cuisine = restaurant.cuisine_type?.toLowerCase() || '';
      const searchLower = searchTerm.toLowerCase();
      return name.includes(searchLower) || cuisine.includes(searchLower);
    })
    .filter(restaurant => 
      selectedCuisine === 'all' || restaurant.cuisine_type === selectedCuisine
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'deliveryTime': {
          const getMinutes = (time) => {
            const [min] = (time || '30-40').split('-').map(Number);
            return min || 30;
          };
          return getMinutes(a.delivery_time) - getMinutes(b.delivery_time);
        }
        case 'minOrder':
          return (
            parseFloat(a.price_range?.length || '₹₹') - 
            parseFloat(b.price_range?.length || '₹₹')
          );
        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          minHeight: '80vh'
        }}
      >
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

  return (
    <Box sx={{ bgcolor: 'grey.50', minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        {/* Hero Section */}
        <Box sx={{ mb: 6, textAlign: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <RestaurantIcon 
              sx={{ 
                fontSize: 40, 
                mr: 2,
                color: theme.palette.primary.main 
              }} 
            />
            <Typography 
              variant="h3" 
              component="h1" 
              sx={{ 
                fontWeight: 'bold',
                background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                backgroundClip: 'text',
                textFillColor: 'transparent',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Discover Restaurants
            </Typography>
          </Box>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
            Find and order from the best restaurants in your area
          </Typography>
        </Box>

        {/* Search and Filters */}
        <Paper 
          elevation={0}
          sx={{ 
            p: 3, 
            mb: 4, 
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
          }}
        >
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search restaurants or cuisines..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <MenuIcon sx={{ mr: 1, fontSize: 20 }} />
                    Cuisine
                  </Box>
                </InputLabel>
                <Select
                  value={selectedCuisine}
                  onChange={(e) => setSelectedCuisine(e.target.value)}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <MenuIcon sx={{ mr: 1, fontSize: 20 }} />
                      Cuisine
                    </Box>
                  }
                  sx={{ borderRadius: 2 }}
                >
                  {cuisineTypes.map((cuisine) => (
                    <MenuItem 
                      key={cuisine} 
                      value={cuisine}
                      sx={{ textTransform: 'capitalize' }}
                    >
                      {cuisine}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <SortIcon sx={{ mr: 1, fontSize: 20 }} />
                    Sort By
                  </Box>
                </InputLabel>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <SortIcon sx={{ mr: 1, fontSize: 20 }} />
                      Sort By
                    </Box>
                  }
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="rating">
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <StarIcon sx={{ mr: 1, fontSize: 20 }} />
                      Top Rated
                    </Box>
                  </MenuItem>
                  <MenuItem value="deliveryTime">
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <AccessTimeIcon sx={{ mr: 1, fontSize: 20 }} />
                      Fastest Delivery
                    </Box>
                  </MenuItem>
                  <MenuItem value="minOrder">
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <LocalOfferIcon sx={{ mr: 1, fontSize: 20 }} />
                      Minimum Order
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Results Count */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <RestaurantIcon sx={{ mr: 1, color: 'text.secondary' }} />
            <Typography variant="h6" color="text.secondary">
              {filteredRestaurants.length} restaurants found
            </Typography>
          </Box>
          <Tooltip title="Additional Filters">
            <IconButton 
              color="primary" 
              sx={{ 
                bgcolor: 'background.paper',
                '&:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                }
              }}
            >
              <FilterIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Restaurant Grid */}
        <Grid container spacing={3}>
          {filteredRestaurants.map((restaurant) => (
            <Grid item xs={12} sm={6} md={4} key={restaurant.id}>
              <Card
                component={Link}
                to={`/restaurant/${restaurant.id}`}
                sx={{
                  height: '100%',
                  textDecoration: 'none',
                  transition: 'all 0.3s ease',
                  borderRadius: 2,
                  overflow: 'hidden',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: theme.shadows[8],
                  },
                }}
              >
                <Box sx={{ position: 'relative' }}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={restaurant.image || 'https://via.placeholder.com/300x200'}
                    alt={restaurant.name}
                    sx={{
                      objectFit: 'cover', // Ensures the image scales proportionally
                      width: '100%',      // Makes the image fit the card's width
                      height: 'auto',     // Adjusts the height automatically
                    }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      bgcolor: 'background.paper',
                      borderRadius: '50%',
                      p: 0.5,
                      boxShadow: theme.shadows[2],
                    }}
                  >
                    <Rating
                      value={restaurant.rating || 0}
                      readOnly
                      precision={0.5}
                      size="small"
                    />
                  </Box>
                </Box>
                <CardContent>
                  <Typography variant="h6" component="h2" gutterBottom noWrap>
                    {restaurant.name}
                  </Typography>
                  
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2, textTransform: 'capitalize' }}
                  >
                    {restaurant.cuisine_type}
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Chip
                      icon={<AccessTimeIcon fontSize="small" />}
                      label={`${restaurant.delivery_time || '30-45'} mins`}
                      size="small"
                      sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}
                    />
                    <Chip
                      icon={<DeliveryIcon fontSize="small" />}
                      label={restaurant.free_delivery ? 'Free Delivery' : `₹${restaurant.delivery_fee || '40'}`}
                      size="small"
                      sx={{ bgcolor: alpha(theme.palette.secondary.main, 0.1) }}
                    />
                  </Box>

                  <Divider sx={{ my: 1 }} />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Chip
                      label={restaurant.is_open ? "Open" : "Closed"}
                      color={restaurant.is_open ? "success" : "error"}
                      size="small"
                      variant="outlined"
                    />
                    <Typography variant="caption" color="text.secondary">
                      Min. Order: ₹{restaurant.minimum_order || '10'}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* No Results Message */}
        {filteredRestaurants.length === 0 && (
          <Box 
            sx={{ 
              textAlign: 'center', 
              mt: 8,
              p: 4,
              bgcolor: 'background.paper',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No restaurants found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try adjusting your search or filters to find what you're looking for
            </Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default Restaurants;