import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Helper function to get headers
const getHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Token ${token}`;
  }
  
  return { headers };
};

export const fetchRestaurants = createAsyncThunk(
  'restaurants/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      // Add timestamp to prevent caching
      const response = await api.get(`/restaurants/?_=${Date.now()}`, getHeaders());
      return response.data;
    } catch (error) {
      console.error('API Error:', error.response?.data || error.message);
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch restaurants'
      );
    }
  }
);

export const fetchRestaurantById = createAsyncThunk(
  'restaurants/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/restaurants/${id}/`);
      return response.data;
    } catch (error) {
      console.error('API Error:', error.response?.data || error.message);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch restaurant details');
    }
  }
);

// New thunk to fetch restaurant rating
export const fetchRestaurantRating = createAsyncThunk(
  'restaurants/fetchRating',
  async (restaurantId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/restaurants/${restaurantId}/rating/`);
      return {
        id: restaurantId,
        rating: response.data.rating,
        rating_count: response.data.rating_count
      };
    } catch (error) {
      console.error('API Error:', error.response?.data || error.message);
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch restaurant rating');
    }
  }
);

const initialState = {
  restaurants: [],
  currentRestaurant: null,
  loading: false,
  error: null,
};

const restaurantSlice = createSlice({
  name: 'restaurants',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentRestaurant: (state) => {
      state.currentRestaurant = null;
    },
    updateRestaurantRating: (state, action) => {
      const { id, rating, rating_count } = action.payload;
      // Update in restaurants array
      const restaurant = state.restaurants.find(r => r.id === id);
      if (restaurant) {
        restaurant.rating = rating;
        restaurant.rating_count = rating_count;
      }
      // Update in currentRestaurant if it matches
      if (state.currentRestaurant && state.currentRestaurant.id === id) {
        state.currentRestaurant.rating = rating;
        state.currentRestaurant.rating_count = rating_count;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all restaurants
      .addCase(fetchRestaurants.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRestaurants.fulfilled, (state, action) => {
        state.loading = false;
        state.restaurants = action.payload;
        state.error = null;
      })
      .addCase(fetchRestaurants.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch restaurants';
        state.restaurants = [];
      })
      // Fetch restaurant by ID
      .addCase(fetchRestaurantById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRestaurantById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentRestaurant = action.payload;
        state.error = null;
      })
      .addCase(fetchRestaurantById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch restaurant details';
        state.currentRestaurant = null;
      })
      // Fetch restaurant rating
      .addCase(fetchRestaurantRating.fulfilled, (state, action) => {
        const { id, rating, rating_count } = action.payload;
        // Update in restaurants array
        const restaurant = state.restaurants.find(r => r.id === id);
        if (restaurant) {
          restaurant.rating = rating;
          restaurant.rating_count = rating_count;
        }
        // Update in currentRestaurant if it matches
        if (state.currentRestaurant && state.currentRestaurant.id === id) {
          state.currentRestaurant.rating = rating;
          state.currentRestaurant.rating_count = rating_count;
        }
      });
  },
});

export const { clearError, clearCurrentRestaurant, updateRestaurantRating } = restaurantSlice.actions;
export default restaurantSlice.reducer;