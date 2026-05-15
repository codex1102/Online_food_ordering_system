import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Clear token and redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login?redirect=' + window.location.pathname;
      return Promise.reject(error);
    }

    // Handle network errors
    if (!error.response) {
      return Promise.reject({
        response: {
          data: {
            error: 'Network Error: Please check your internet connection and try again.'
          }
        }
      });
    }

    // Handle other errors
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// API endpoints
export const endpoints = {
  // Auth
  login: '/auth/login/',
  adminLogin: '/auth/admin/login/',
  register: '/auth/register/',
  logout: '/auth/logout/',
  userProfile: '/auth/user/',
  
  // User
  userDetails: (id) => `/users/${id}/`,
  updateUser: (id) => `/users/${id}/`,
  
  // Restaurants
  restaurants: '/restaurants/',
  restaurantDetails: (id) => `/restaurants/${id}/`,
  
  // Orders
  orders: '/orders/',
  orderDetails: (id) => `/orders/${id}/`,
  createOrder: '/orders/create/',
  adminOrders: '/orders/list_all/',
  
  // Cart
  cart: '/cart/',
  addToCart: '/cart/add/',
  removeFromCart: '/cart/remove/',
  updateCart: '/cart/update/',
  
  // Reviews
  reviews: '/reviews/',
  restaurantReviews: (id) => `/reviews/restaurant/${id}/`,
  createReview: '/reviews/create/',
  updateReview: (id) => `/reviews/${id}/`,

  // Admin endpoints
  adminRestaurants: '/admin/restaurants/',
  adminUsers: '/admin/users/',
  adminReviews: '/admin/reviews/',
  adminPayments: '/admin/payments/',
  adminPaymentStats: '/admin/payments/stats/',
  
  // Payments
  createPayment: '/payments/create_payment/',
  paymentCallback: '/payments/payment_callback/',
  userPayments: '/payments/',
};

export default api; 