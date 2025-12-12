import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

// Async thunks for ride operations
export const bookRide = createAsyncThunk(
  'ride/bookRide',
  async (rideData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/rides/book`, rideData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to book ride');
    }
  }
);

export const cancelRide = createAsyncThunk(
  'ride/cancelRide',
  async ({ rideId, reason }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/rides/${rideId}/cancel`, { reason });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel ride');
    }
  }
);

export const acceptRide = createAsyncThunk(
  'ride/acceptRide',
  async ({ rideId, driverId }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/rides/${rideId}/accept`, { driverId });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to accept ride');
    }
  }
);

export const startRide = createAsyncThunk(
  'ride/startRide',
  async ({ rideId, otp }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/rides/${rideId}/start`, { otp });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to start ride');
    }
  }
);

export const completeRide = createAsyncThunk(
  'ride/completeRide',
  async ({ rideId, endLocation, finalFare }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/rides/${rideId}/complete`, {
        endLocation,
        finalFare
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to complete ride');
    }
  }
);

export const fetchActiveRide = createAsyncThunk(
  'ride/fetchActiveRide',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/rides/active/${userId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch active ride');
    }
  }
);

export const fetchRideHistory = createAsyncThunk(
  'ride/fetchRideHistory',
  async ({ userId, page = 1, limit = 10, status = 'all' }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/rides/history/${userId}`, {
        params: { page, limit, status }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch ride history');
    }
  }
);

export const fetchNearbyDrivers = createAsyncThunk(
  'ride/fetchNearbyDrivers',
  async ({ latitude, longitude, radius = 5 }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/drivers/nearby`, {
        params: { latitude, longitude, radius }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch nearby drivers');
    }
  }
);

export const calculateFare = createAsyncThunk(
  'ride/calculateFare',
  async ({ pickup, destination, vehicleType }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/rides/calculate-fare`, {
        pickup,
        destination,
        vehicleType
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to calculate fare');
    }
  }
);

export const rateRide = createAsyncThunk(
  'ride/rateRide',
  async ({ rideId, rating, feedback }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/rides/${rideId}/rate`, {
        rating,
        feedback
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to rate ride');
    }
  }
);

export const fetchDriverRideRequests = createAsyncThunk(
  'ride/fetchDriverRideRequests',
  async (driverId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/rides/requests/${driverId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch ride requests');
    }
  }
);

const initialState = {
  // Current active ride
  activeRide: null,
  
  // Ride booking flow
  bookingFlow: {
    pickup: null,
    destination: null,
    vehicleType: 'sedan',
    passengerCount: 1,
    estimatedFare: 0,
    distance: 0,
    duration: 0,
    isBooking: false
  },
  
  // Nearby drivers
  nearbyDrivers: [],
  
  // Ride history
  rideHistory: {
    data: [],
    totalPages: 0,
    currentPage: 1,
    totalCount: 0
  },
  
  // Driver ride requests (for driver app)
  rideRequests: [],
  
  // Current ride tracking
  currentRideTracking: {
    driverLocation: null,
    estimatedArrival: null,
    route: [],
    status: null
  },
  
  // Loading states
  loading: {
    booking: false,
    cancelling: false,
    accepting: false,
    starting: false,
    completing: false,
    fetchingActive: false,
    fetchingHistory: false,
    fetchingDrivers: false,
    calculatingFare: false,
    rating: false,
    fetchingRequests: false
  },
  
  // Error states
  error: {
    booking: null,
    cancelling: null,
    accepting: null,
    starting: null,
    completing: null,
    fetchingActive: null,
    fetchingHistory: null,
    fetchingDrivers: null,
    calculatingFare: null,
    rating: null,
    fetchingRequests: null
  }
};

const rideSlice = createSlice({
  name: 'ride',
  initialState,
  reducers: {
    // Booking flow actions
    setPickupLocation: (state, action) => {
      state.bookingFlow.pickup = action.payload;
    },
    
    setDestinationLocation: (state, action) => {
      state.bookingFlow.destination = action.payload;
    },
    
    setVehicleType: (state, action) => {
      state.bookingFlow.vehicleType = action.payload;
    },
    
    setPassengerCount: (state, action) => {
      state.bookingFlow.passengerCount = action.payload;
    },
    
    clearBookingFlow: (state) => {
      state.bookingFlow = {
        pickup: null,
        destination: null,
        vehicleType: 'sedan',
        passengerCount: 1,
        estimatedFare: 0,
        distance: 0,
        duration: 0,
        isBooking: false
      };
    },
    
    // Real-time tracking updates
    updateDriverLocation: (state, action) => {
      state.currentRideTracking.driverLocation = action.payload;
    },
    
    updateEstimatedArrival: (state, action) => {
      state.currentRideTracking.estimatedArrival = action.payload;
    },
    
    updateRideRoute: (state, action) => {
      state.currentRideTracking.route = action.payload;
    },
    
    updateRideStatus: (state, action) => {
      if (state.activeRide) {
        state.activeRide.status = action.payload;
      }
      state.currentRideTracking.status = action.payload;
    },
    
    // Clear errors
    clearErrors: (state) => {
      state.error = {
        booking: null,
        cancelling: null,
        accepting: null,
        starting: null,
        completing: null,
        fetchingActive: null,
        fetchingHistory: null,
        fetchingDrivers: null,
        calculatingFare: null,
        rating: null,
        fetchingRequests: null
      };
    },
    
    // Clear active ride
    clearActiveRide: (state) => {
      state.activeRide = null;
      state.currentRideTracking = {
        driverLocation: null,
        estimatedArrival: null,
        route: [],
        status: null
      };
    },
    
    // Add new ride request (for drivers)
    addRideRequest: (state, action) => {
      state.rideRequests.unshift(action.payload);
    },
    
    // Remove ride request (for drivers)
    removeRideRequest: (state, action) => {
      state.rideRequests = state.rideRequests.filter(
        request => request._id !== action.payload
      );
    },
    
    // Set history page
    setHistoryPage: (state, action) => {
      state.rideHistory.currentPage = action.payload;
    }
  },
  
  extraReducers: (builder) => {
    // Book ride
    builder
      .addCase(bookRide.pending, (state) => {
        state.loading.booking = true;
        state.error.booking = null;
        state.bookingFlow.isBooking = true;
      })
      .addCase(bookRide.fulfilled, (state, action) => {
        state.loading.booking = false;
        state.activeRide = action.payload;
        state.bookingFlow.isBooking = false;
      })
      .addCase(bookRide.rejected, (state, action) => {
        state.loading.booking = false;
        state.error.booking = action.payload;
        state.bookingFlow.isBooking = false;
      })
      
      // Cancel ride
      .addCase(cancelRide.pending, (state) => {
        state.loading.cancelling = true;
        state.error.cancelling = null;
      })
      .addCase(cancelRide.fulfilled, (state, action) => {
        state.loading.cancelling = false;
        state.activeRide = null;
        state.currentRideTracking = {
          driverLocation: null,
          estimatedArrival: null,
          route: [],
          status: null
        };
      })
      .addCase(cancelRide.rejected, (state, action) => {
        state.loading.cancelling = false;
        state.error.cancelling = action.payload;
      })
      
      // Accept ride
      .addCase(acceptRide.pending, (state) => {
        state.loading.accepting = true;
        state.error.accepting = null;
      })
      .addCase(acceptRide.fulfilled, (state, action) => {
        state.loading.accepting = false;
        state.activeRide = action.payload;
      })
      .addCase(acceptRide.rejected, (state, action) => {
        state.loading.accepting = false;
        state.error.accepting = action.payload;
      })
      
      // Start ride
      .addCase(startRide.pending, (state) => {
        state.loading.starting = true;
        state.error.starting = null;
      })
      .addCase(startRide.fulfilled, (state, action) => {
        state.loading.starting = false;
        state.activeRide = action.payload;
      })
      .addCase(startRide.rejected, (state, action) => {
        state.loading.starting = false;
        state.error.starting = action.payload;
      })
      
      // Complete ride
      .addCase(completeRide.pending, (state) => {
        state.loading.completing = true;
        state.error.completing = null;
      })
      .addCase(completeRide.fulfilled, (state, action) => {
        state.loading.completing = false;
        state.activeRide = null;
        state.currentRideTracking = {
          driverLocation: null,
          estimatedArrival: null,
          route: [],
          status: null
        };
      })
      .addCase(completeRide.rejected, (state, action) => {
        state.loading.completing = false;
        state.error.completing = action.payload;
      })
      
      // Fetch active ride
      .addCase(fetchActiveRide.pending, (state) => {
        state.loading.fetchingActive = true;
        state.error.fetchingActive = null;
      })
      .addCase(fetchActiveRide.fulfilled, (state, action) => {
        state.loading.fetchingActive = false;
        state.activeRide = action.payload;
      })
      .addCase(fetchActiveRide.rejected, (state, action) => {
        state.loading.fetchingActive = false;
        state.error.fetchingActive = action.payload;
      })
      
      // Fetch ride history
      .addCase(fetchRideHistory.pending, (state) => {
        state.loading.fetchingHistory = true;
        state.error.fetchingHistory = null;
      })
      .addCase(fetchRideHistory.fulfilled, (state, action) => {
        state.loading.fetchingHistory = false;
        state.rideHistory = action.payload;
      })
      .addCase(fetchRideHistory.rejected, (state, action) => {
        state.loading.fetchingHistory = false;
        state.error.fetchingHistory = action.payload;
      })
      
      // Fetch nearby drivers
      .addCase(fetchNearbyDrivers.pending, (state) => {
        state.loading.fetchingDrivers = true;
        state.error.fetchingDrivers = null;
      })
      .addCase(fetchNearbyDrivers.fulfilled, (state, action) => {
        state.loading.fetchingDrivers = false;
        state.nearbyDrivers = action.payload;
      })
      .addCase(fetchNearbyDrivers.rejected, (state, action) => {
        state.loading.fetchingDrivers = false;
        state.error.fetchingDrivers = action.payload;
      })
      
      // Calculate fare
      .addCase(calculateFare.pending, (state) => {
        state.loading.calculatingFare = true;
        state.error.calculatingFare = null;
      })
      .addCase(calculateFare.fulfilled, (state, action) => {
        state.loading.calculatingFare = false;
        state.bookingFlow.estimatedFare = action.payload.fare;
        state.bookingFlow.distance = action.payload.distance;
        state.bookingFlow.duration = action.payload.duration;
      })
      .addCase(calculateFare.rejected, (state, action) => {
        state.loading.calculatingFare = false;
        state.error.calculatingFare = action.payload;
      })
      
      // Rate ride
      .addCase(rateRide.pending, (state) => {
        state.loading.rating = true;
        state.error.rating = null;
      })
      .addCase(rateRide.fulfilled, (state, action) => {
        state.loading.rating = false;
      })
      .addCase(rateRide.rejected, (state, action) => {
        state.loading.rating = false;
        state.error.rating = action.payload;
      })
      
      // Fetch driver ride requests
      .addCase(fetchDriverRideRequests.pending, (state) => {
        state.loading.fetchingRequests = true;
        state.error.fetchingRequests = null;
      })
      .addCase(fetchDriverRideRequests.fulfilled, (state, action) => {
        state.loading.fetchingRequests = false;
        state.rideRequests = action.payload;
      })
      .addCase(fetchDriverRideRequests.rejected, (state, action) => {
        state.loading.fetchingRequests = false;
        state.error.fetchingRequests = action.payload;
      });
  }
});

export const {
  setPickupLocation,
  setDestinationLocation,
  setVehicleType,
  setPassengerCount,
  clearBookingFlow,
  updateDriverLocation,
  updateEstimatedArrival,
  updateRideRoute,
  updateRideStatus,
  clearErrors,
  clearActiveRide,
  addRideRequest,
  removeRideRequest,
  setHistoryPage
} = rideSlice.actions;

export default rideSlice.reducer;
