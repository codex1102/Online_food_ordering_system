import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Switch,
  FormControlLabel,
} from '@mui/material';
import axios from 'axios';
import DataTable from './DataTable';

const RestaurantManager = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    phone: '',
    cuisine_type: '',
    delivery_time: '',
    price_range: '₹₹',
    is_open: true,
    image: null,
  });

  const columns = [
    { id: 'name', label: 'Name' },
    { id: 'address', label: 'Address' },
    { id: 'phone', label: 'Phone' },
    { id: 'cuisine_type', label: 'Cuisine' },
    { id: 'price_range', label: 'Price Range' },
    { id: 'is_open', label: 'Status', format: (value) => (value ? 'Open' : 'Closed') },
  ];

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const response = await axios.get('/api/restaurants/');
      setRestaurants(response.data);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    }
  };

  const handleOpen = (restaurant = null) => {
    if (restaurant) {
      setEditingRestaurant(restaurant);
      setFormData({ ...restaurant });
    } else {
      setEditingRestaurant(null);
      setFormData({
        name: '',
        description: '',
        address: '',
        phone: '',
        cuisine_type: '',
        delivery_time: '',
        price_range: '₹₹',
        is_open: true,
        image: null,
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingRestaurant(null);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === 'file') {
      setFormData({ ...formData, [name]: files[0] });
    } else {
      setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null) {
          data.append(key, formData[key]);
        }
      });

      if (editingRestaurant) {
        await axios.patch(`/api/restaurants/${editingRestaurant.id}/`, data);
      } else {
        await axios.post('/api/restaurants/', data);
      }

      handleClose();
      fetchRestaurants();
    } catch (error) {
      console.error('Error saving restaurant:', error);
    }
  };

  const handleDelete = async (restaurant) => {
    if (window.confirm('Are you sure you want to delete this restaurant?')) {
      try {
        await axios.delete(`/api/restaurants/${restaurant.id}/`);
        fetchRestaurants();
      } catch (error) {
        console.error('Error deleting restaurant:', error);
      }
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Restaurant Management
      </Typography>
      
      <DataTable
        columns={columns}
        data={restaurants}
        onEdit={handleOpen}
        onDelete={handleDelete}
        onAdd={() => handleOpen()}
      />

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingRestaurant ? 'Edit Restaurant' : 'Add New Restaurant'}
        </DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 2 }} onSubmit={handleSubmit}>
            <TextField
              fullWidth
              margin="normal"
              label="Name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
            <TextField
              fullWidth
              margin="normal"
              label="Description"
              name="description"
              multiline
              rows={3}
              value={formData.description}
              onChange={handleInputChange}
            />
            <TextField
              fullWidth
              margin="normal"
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              required
            />
            <TextField
              fullWidth
              margin="normal"
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              required
            />
            <TextField
              fullWidth
              margin="normal"
              label="Cuisine Type"
              name="cuisine_type"
              value={formData.cuisine_type}
              onChange={handleInputChange}
            />
            <TextField
              fullWidth
              margin="normal"
              label="Delivery Time"
              name="delivery_time"
              value={formData.delivery_time}
              onChange={handleInputChange}
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Price Range</InputLabel>
              <Select
                name="price_range"
                value={formData.price_range}
                onChange={handleInputChange}
                label="Price Range"
              >
                <MenuItem value="₹">Budget</MenuItem>
                <MenuItem value="₹₹">Moderate</MenuItem>
                <MenuItem value="₹₹₹">Expensive</MenuItem>
                <MenuItem value="₹₹₹₹">Very Expensive</MenuItem>
              </Select>
            </FormControl>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.is_open}
                  onChange={handleInputChange}
                  name="is_open"
                />
              }
              label="Restaurant Open"
            />
            <Box sx={{ mt: 2 }}>
              <input
                accept="image/*"
                type="file"
                id="image-upload"
                name="image"
                onChange={handleInputChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="image-upload">
                <Button variant="outlined" component="span">
                  Upload Image
                </Button>
              </label>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {editingRestaurant ? 'Save Changes' : 'Add Restaurant'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RestaurantManager; 