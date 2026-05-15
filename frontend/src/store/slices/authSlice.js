import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/auth/user/');
      return response.data;
    } catch (error) {
      console.error('Fetch user error:', error);
      localStorage.removeItem('token');
      return rejectWithValue(error.response?.data || 'Failed to fetch user data');
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }, { dispatch, rejectWithValue }) => {
    try {
      console.log('Attempting login...');
      const response = await api.post('/auth/login/', {
        username,
        password,
      });
      
      console.log('Login response:', response.data);
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        api.defaults.headers.common['Authorization'] = `Token ${response.data.token}`;
        // After successful login, fetch user data
        await dispatch(fetchCurrentUser()).unwrap();
        return response.data;
      } else {
        console.error('No token in response:', response.data);
        return rejectWithValue('Invalid response from server');
      }
    } catch (error) {
      console.error('Login error:', error);
      if (error.response) {
        return rejectWithValue(error.response.data);
      } else if (error.request) {
        return rejectWithValue('No response from server. Please try again.');
      } else {
        return rejectWithValue('Failed to connect to server. Please try again.');
      }
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async ({ username, email, password, password2, first_name, last_name }, { rejectWithValue }) => {
    try {
      const response = await api.post('/auth/register/', {
        username,
        email,
        password,
        password2,
        first_name,
        last_name
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Registration failed');
    }
  }
);

const token = localStorage.getItem('token');

const initialState = {
  user: null,
  token: token,
  isAuthenticated: !!token,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    refreshToken: (state) => {
      const token = localStorage.getItem('token');
      if (token) {
        state.token = token;
        api.defaults.headers.common['Authorization'] = `Token ${token}`;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch current user
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
        // Ensure token is set in headers
        const token = localStorage.getItem('token');
        if (token) {
          state.token = token;
          api.defaults.headers.common['Authorization'] = `Token ${token}`;
        }
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        localStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
        state.error = action.payload;
      })
      // Login cases
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Register cases
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError, refreshToken } = authSlice.actions;
export default authSlice.reducer;