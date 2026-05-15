import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRestaurants } from '../store/slices/restaurantSlice';
import {ReactTyped} from 'react-typed'; // Correct import for react-typed
import { motion } from 'framer-motion'; // Import motion for animations
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActionArea,
  Box,
  Rating,
  Chip,
  Alert,
  TextField,
  InputAdornment,
  Button,
  Paper,
  IconButton,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Popper,
  ClickAwayListener,
  Fade,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import LocalPizzaIcon from '@mui/icons-material/LocalPizza';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import LocalBarIcon from '@mui/icons-material/LocalBar';
import CakeIcon from '@mui/icons-material/Cake';
import SetMealIcon from '@mui/icons-material/SetMeal';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';

// Import a default hero image
const heroImage = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600';
const defaultRestaurantImage = '/images/default-restaurant.jpg';

const categories = [
  { name: 'Fast Food', icon: <RestaurantMenuIcon />, color: '#FF9800' },
  { name: 'Pizza', icon: <LocalPizzaIcon />, color: '#F44336' },
  { name: 'Fine Dining', icon: <RestaurantIcon />, color: '#4CAF50' },
  { name: 'Beverages', icon: <LocalBarIcon />, color: '#2196F3' },
  { name: 'Desserts', icon: <CakeIcon />, color: '#E91E63' },
  { name: 'Asian', icon: <SetMealIcon />, color: '#9C27B0' },
];

const getImageUrl = (imageUrl) => {
  if (!imageUrl) return defaultRestaurantImage;
  if (imageUrl.startsWith('http')) return imageUrl;
  return `${process.env.REACT_APP_API_URL || ''}${imageUrl}`;
};

const Home = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { restaurants, loading, error } = useSelector((state) => state.restaurants);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredRestaurants, setFilteredRestaurants] = useState([]);
  const [searchResults, setSearchResults] = useState({ restaurants: [], menuItems: [] });
  const [anchorEl, setAnchorEl] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    dispatch(fetchRestaurants());
  }, [dispatch]);

  // Update search results whenever search term or restaurants change
  useEffect(() => {
    if (!restaurants) return;

    const searchTermLower = searchTerm.toLowerCase().trim();
    
    if (!searchTermLower) {
      setSearchResults({ restaurants: [], menuItems: [] });
      setFilteredRestaurants(restaurants);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    // Find matching restaurants
    const matchingRestaurants = restaurants.filter(restaurant => {
      const matchName = restaurant.name.toLowerCase().includes(searchTermLower);
      const matchCuisine = restaurant.cuisine_type?.toLowerCase().includes(searchTermLower);
      const matchDescription = restaurant.description?.toLowerCase().includes(searchTermLower);
      return matchName || matchCuisine || matchDescription;
    });

    // Find matching menu items
    const matchingMenuItems = [];
    restaurants.forEach(restaurant => {
      const matchingItems = restaurant.menu_items?.filter(item =>
        item.name.toLowerCase().includes(searchTermLower) ||
        item.description?.toLowerCase().includes(searchTermLower)
      ) || [];

      matchingItems.forEach(item => {
        matchingMenuItems.push({
          ...item,
          restaurantId: restaurant.id,
          restaurantName: restaurant.name
        });
      });
    });

    setSearchResults({
      restaurants: matchingRestaurants.slice(0, 5),
      menuItems: matchingMenuItems.slice(0, 5)
    });
    setFilteredRestaurants(matchingRestaurants);

  }, [searchTerm, restaurants]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setAnchorEl(e.currentTarget);
  };

  const handleSearchItemClick = (restaurantId) => {
    navigate(`/restaurant/${restaurantId}`);
    setSearchTerm('');
    setAnchorEl(null);
  };

  const handleClickAway = () => {
    setAnchorEl(null);
  };

  // Handle category click
  const handleCategoryClick = (categoryName) => {
    setSearchTerm(categoryName);
  };

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container sx={{ mt: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)',
          color: 'white',
          py: { xs: 6, md: 8 },
          mb: 6,
          textAlign: { xs: 'center', md: 'left' },
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography
                variant="h2"
                component="h1"
                gutterBottom
                sx={{
                  fontWeight: 'bold',
                  minHeight: '150px', // Ensures consistent height
                  display: 'flex',
                  flexDirection: 'column', // Stack text vertically
                  justifyContent: 'center', // Center vertically
                }}
              >
                Delicious Food ,
                <Typography
                  component="span"
                  sx={{
                    fontWeight: 'bold', // Match the weight of "Delicious Food"
                    fontSize: 'inherit', // Inherit the size of the parent Typography (h2)
                    mt: 1, // Add spacing between lines
                  }}
                >
                  <ReactTyped
                    strings={["Delivered to You", "At Your Doorstep"]}
                    typeSpeed={50}
                    backSpeed={30}
                    loop
                  />
                </Typography>
              </Typography>
              <Typography
                variant="h5"
                paragraph
                sx={{
                  mb: 4,
                  lineHeight: 1.6, // Adjust line height for better spacing
                }}
              >
                Order from the best restaurants in your area with just a few clicks
              </Typography>
              <Box sx={{ position: 'relative', width: '100%' }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Search for restaurants, cuisines, or dishes..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  sx={{
                    backgroundColor: 'white',
                    borderRadius: 1,
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        borderColor: 'transparent',
                      },
                      '&:hover fieldset': {
                        borderColor: 'transparent',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'primary.main',
                      },
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                />
                <Popper
                  open={Boolean(anchorEl) && searchTerm.length > 0}
                  anchorEl={anchorEl}
                  placement="bottom-start"
                  transition
                  style={{ width: anchorEl?.offsetWidth, zIndex: 1400 }}
                >
                  {({ TransitionProps }) => (
                    <ClickAwayListener onClickAway={handleClickAway}>
                      <Fade {...TransitionProps} timeout={350}>
                        <Paper 
                          elevation={3}
                          sx={{
                            mt: 1,
                            maxHeight: '400px',
                            overflow: 'auto',
                            border: '1px solid',
                            borderColor: 'divider',
                          }}
                        >
                          {isSearching && (searchResults.restaurants.length === 0 && searchResults.menuItems.length === 0) ? (
                            <Box sx={{ p: 2, textAlign: 'center' }}>
                              <Typography color="text.secondary">
                                No results found
                              </Typography>
                            </Box>
                          ) : (
                            <List sx={{ p: 0 }}>
                              {searchResults.restaurants.length > 0 && (
                                <>
                                  <ListItem sx={{ bgcolor: 'grey.100' }}>
                                    <ListItemText 
                                      primary={<Typography variant="subtitle2">Restaurants</Typography>}
                                    />
                                  </ListItem>
                                  {searchResults.restaurants.map((restaurant) => (
                                    <ListItem
                                      key={restaurant.id}
                                      button
                                      onClick={() => handleSearchItemClick(restaurant.id)}
                                    >
                                      <ListItemIcon>
                                        <RestaurantIcon />
                                      </ListItemIcon>
                                      <ListItemText 
                                        primary={restaurant.name}
                                        secondary={restaurant.cuisine_type}
                                      />
                                    </ListItem>
                                  ))}
                                </>
                              )}
                              {searchResults.menuItems.length > 0 && (
                                <>
                                  <ListItem sx={{ bgcolor: 'grey.100' }}>
                                    <ListItemText 
                                      primary={<Typography variant="subtitle2">Menu Items</Typography>}
                                    />
                                  </ListItem>
                                  {searchResults.menuItems.map((item) => (
                                    <ListItem
                                      key={`${item.restaurantId}-${item.id}`}
                                      button
                                      onClick={() => handleSearchItemClick(item.restaurantId)}
                                    >
                                      <ListItemIcon>
                                        <FastfoodIcon />
                                      </ListItemIcon>
                                      <ListItemText 
                                        primary={item.name}
                                        secondary={`at ${item.restaurantName} • ₹${item.price}`}
                                      />
                                    </ListItem>
                                  ))}
                                </>
                              )}
                            </List>
                          )}
                        </Paper>
                      </Fade>
                    </ClickAwayListener>
                  )}
                </Popper>
              </Box>
              {searchTerm && filteredRestaurants.length === 0 && !anchorEl && (
                <Typography 
                  variant="body2" 
                  sx={{ 
                    mt: 2, 
                    color: 'white',
                    backgroundColor: 'rgba(0,0,0,0.2)',
                    p: 1,
                    borderRadius: 1,
                  }}
                >
                  No restaurants found matching "{searchTerm}"
                </Typography>
              )}
            </Grid>
            <Grid item xs={12} md={6}>
              <motion.img
                src={heroImage}
                alt="Delicious Food"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                style={{
                  width: '100%',
                  maxWidth: '600px',
                  height: 'auto',
                  borderRadius: '16px',
                  boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.2)',
                }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg">
        {/* Featured Restaurants Section */}
        <Box sx={{ mb: 8 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 4,
              flexWrap: 'wrap',
            }}
          >
            <Typography variant="h4" sx={{ mb: { xs: 2, md: 0 } }}>
              {searchTerm ? 'Search Results' : 'Featured Restaurants'}
            </Typography>
            <Button
              variant="outlined"
              endIcon={<ArrowForwardIcon />}
              onClick={() => {
                navigate('/browse');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              sx={{
                textTransform: 'none',
                borderRadius: 2,
              }}
            >
              View All
            </Button>
          </Box>
          <Grid container spacing={4}>
            {(searchTerm ? filteredRestaurants : filteredRestaurants.slice(0, 3)).map((restaurant, index) => (
              <Grid item xs={12} sm={6} md={4} key={restaurant.id}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.2, duration: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 2,
                      boxShadow: 3,
                      transition: 'transform 0.3s ease-in-out',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 6,
                      },
                    }}
                  >
                    <CardActionArea onClick={() => navigate(`/restaurant/${restaurant.id}`)}>
                      <CardMedia
                        component="img"
                        image={getImageUrl(restaurant.image)}
                        alt={restaurant.name}
                        onError={(e) => {
                          e.target.src = defaultRestaurantImage;
                        }}
                        sx={{
                          objectFit: 'cover', // Ensures the image scales proportionally
                          width: '100%',      // Makes the image fit the card's width
                          height: '200px',    // Sets a consistent height for all images
                          borderTopLeftRadius: 8,
                          borderTopRightRadius: 8,
                        }}
                      />
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" gutterBottom>
                          {restaurant.name}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          {restaurant.rating_count > 0 ? (
                            <>
                              <Rating 
                                value={parseFloat(restaurant.rating) || 0} 
                                readOnly 
                                precision={0.5} 
                                size="small" 
                              />
                              <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                                ({restaurant.rating_count} {restaurant.rating_count === 1 ? 'review' : 'reviews'})
                              </Typography>
                            </>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              No reviews yet
                            </Typography>
                          )}
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          <Chip
                            icon={<AccessTimeIcon />}
                            label={`${restaurant.delivery_time || '30-40'} mins`}
                            size="small"
                            variant="outlined"
                          />
                          <Chip
                            icon={<DeliveryDiningIcon />}
                            label={`Delivery: ₹${restaurant.delivery_fee || 'Free'}`}
                            size="small"
                            variant="outlined"
                          />
                          <Chip
                            icon={<CurrencyRupeeIcon />}
                            label={`Min: ₹${restaurant.minimum_order || '0'}`}
                            size="small"
                            variant="outlined"
                            sx={{ mt: { xs: 1, sm: 0 } }}
                          />
                        </Box>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
          {filteredRestaurants.length === 0 && !loading && (
            <Box 
              sx={{ 
                textAlign: 'center', 
                py: 8,
                bgcolor: 'grey.50',
                borderRadius: 2,
              }}
            >
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No restaurants found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try adjusting your search terms or browse all restaurants
              </Typography>
            </Box>
          )}
        </Box>

        {/* Categories Section */}
        <Box sx={{ mb: 8 }}>
          <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
            Popular Categories
          </Typography>
          <Grid container spacing={3}>
            {categories.map((category) => (
              <Grid item xs={6} sm={4} md={2} key={category.name}>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <Paper
                    sx={{
                      p: 2,
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: '0.3s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 3,
                      },
                      bgcolor: searchTerm === category.name ? 'primary.light' : 'background.paper',
                    }}
                    onClick={() => {
                      if (category.name === 'Fast Food') {
                        const burgerKingRestaurant = restaurants.find(
                          (restaurant) => restaurant.name.toLowerCase() === 'burger king'
                        );
                        if (burgerKingRestaurant) {
                          navigate(`/restaurant/${burgerKingRestaurant.id}`);
                        } else {
                          alert('Burger King restaurant not found');
                        }
                      } else if (category.name === 'Pizza') {
                        const dominosRestaurant = restaurants.find(
                          (restaurant) => restaurant.name.toLowerCase() === 'domino\'s'
                        );
                        if (dominosRestaurant) {
                          navigate(`/restaurant/${dominosRestaurant.id}`);
                        } else {
                          alert('Domino\'s restaurant not found');
                        }
                      } else {
                        handleCategoryClick(category.name);
                      }
                    }}
                  >
                    <IconButton
                      sx={{
                        backgroundColor: category.color,
                        color: 'white',
                        '&:hover': { backgroundColor: category.color },
                        mb: 1,
                      }}
                    >
                      {category.icon}
                    </IconButton>
                    <Typography variant="subtitle2">{category.name}</Typography>
                  </Paper>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
