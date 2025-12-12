import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ENV from './environment';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired, logout user
      await AsyncStorage.multiRemove(['token', 'user']);
      // You can add navigation to login screen here
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  verifyOTP: (data) => api.post('/auth/verify-otp', data),
  logout: () => api.post('/auth/logout'),
};

export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.put('/user/profile', data),
  uploadImage: (formData) => api.post('/user/upload-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

export const rideAPI = {
  bookRide: (rideData) => api.post('/rides/book', rideData),
  getRideHistory: () => api.get('/rides/history'),
  getActiveRides: () => api.get('/rides/active'),
  cancelRide: (rideId) => api.put(`/rides/${rideId}/cancel`),
  updateRideStatus: (rideId, status) => api.put(`/rides/${rideId}/status`, { status }),
};

export const tripAPI = {
  bookTrip: (tripData) => api.post('/trips/book', tripData),
  getActiveTrips: () => api.get('/trips/active'),
  updateTripStatus: (tripId, status) => api.put(`/trips/${tripId}/status`, { status }),
  cancelTrip: (tripId) => api.post(`/trips/${tripId}/cancel`),
};

export const subscriptionAPI = {
  subscribe: (planData) => api.post('/subscriptions/subscribe', planData),
  getCurrentSubscription: () => api.get('/subscriptions/current'),
  cancelSubscription: () => api.put('/subscriptions/cancel'),
  getPlans: () => api.get('/subscriptions/plans'),
};

export const driverAPI = {
  updateLocation: (locationData) => api.post('/driver/location', locationData),
  updateStatus: (status) => api.put('/driver/status', { status }),
  getEarnings: () => api.get('/driver/earnings'),
  getActiveRides: () => api.get('/driver/rides/active'),
  acceptRide: (rideId) => api.post(`/driver/rides/${rideId}/accept`),
  completeRide: (rideId) => api.post(`/driver/rides/${rideId}/complete`),
};

export const emergencyAPI = {
  sendSOS: (emergencyData) => api.post('/emergency/sos', emergencyData),
  sendAlert: (alertData) => api.post('/emergency/alert', alertData),
};

export const feedbackAPI = {
  submitFeedback: (feedback) => api.post('/feedback', feedback),
  submitReview: (review) => api.post('/reviews', review),
  rateDriver: (rideId, rating) => api.post(`/rides/${rideId}/rate`, { rating }),
};

export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getUsers: () => api.get('/admin/users'),
  getDrivers: () => api.get('/admin/drivers'),
  approveDriver: (driverId) => api.put(`/admin/drivers/${driverId}/approve`),
  suspendUser: (userId) => api.put(`/admin/users/${userId}/suspend`),
};

export default api;
