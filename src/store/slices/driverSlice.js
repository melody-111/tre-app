import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Async thunk for updating driver location
export const updateDriverLocation = createAsyncThunk(
  'driver/updateLocation',
  async (locationData, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/driver/location', locationData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update location'
      );
    }
  }
);

// Async thunk for getting driver earnings
export const getDriverEarnings = createAsyncThunk(
  'driver/getEarnings',
  async (period, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/driver/earnings?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch earnings'
      );
    }
  }
);

// Async thunk for accepting ride request
export const acceptRideRequest = createAsyncThunk(
  'driver/acceptRide',
  async (rideId, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.post(`http://localhost:5000/api/driver/accept-ride/${rideId}`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to accept ride'
      );
    }
  }
);

// Async thunk for updating driver status
export const updateDriverStatus = createAsyncThunk(
  'driver/updateStatus',
  async (status, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.put('http://localhost:5000/api/driver/status', { status }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update status'
      );
    }
  }
);

const initialState = {
  isOnline: false,
  status: 'free', // 'free', 'traffic', 'onPickup', 'onTrip'
  currentLocation: null,
  activeRide: null,
  rideRequests: [],
  earnings: {
    today: 0,
    week: 0,
    month: 0,
    total: 0,
  },
  stats: {
    totalRides: 0,
    averageRating: 0,
    totalDistance: 0,
    onlineHours: 0,
  },
  recentEarnings: [],
  isLoading: false,
  error: null,
  locationUpdateStatus: 'idle',
  statusUpdateStatus: 'idle',
};

const driverSlice = createSlice({
  name: 'driver',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setOnlineStatus: (state, action) => {
      state.isOnline = action.payload;
      if (!action.payload) {
        state.status = 'free';
        state.rideRequests = [];
      }
    },
    setDriverStatus: (state, action) => {
      state.status = action.payload;
    },
    updateCurrentLocation: (state, action) => {
      state.currentLocation = action.payload;
    },
    addRideRequest: (state, action) => {
      if (state.isOnline && state.status === 'free') {
        state.rideRequests.push(action.payload);
      }
    },
    removeRideRequest: (state, action) => {
      state.rideRequests = state.rideRequests.filter(
        request => request.id !== action.payload
      );
    },
    setActiveRide: (state, action) => {
      state.activeRide = action.payload;
      state.rideRequests = [];
    },
    completeActiveRide: (state, action) => {
      if (state.activeRide) {
        // Add to recent earnings
        state.recentEarnings.unshift({
          ...state.activeRide,
          completedAt: new Date().toISOString(),
          earning: action.payload.earning,
        });
        
        // Update stats
        state.stats.totalRides += 1;
        state.earnings.today += action.payload.earning;
        
        // Clear active ride
        state.activeRide = null;
        state.status = 'free';
      }
    },
    resetLocationUpdateStatus: (state) => {
      state.locationUpdateStatus = 'idle';
    },
    resetStatusUpdateStatus: (state) => {
      state.statusUpdateStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      // Update location cases
      .addCase(updateDriverLocation.pending, (state) => {
        state.locationUpdateStatus = 'loading';
        state.error = null;
      })
      .addCase(updateDriverLocation.fulfilled, (state, action) => {
        state.locationUpdateStatus = 'succeeded';
        state.error = null;
      })
      .addCase(updateDriverLocation.rejected, (state, action) => {
        state.locationUpdateStatus = 'failed';
        state.error = action.payload;
      })
      
      // Get earnings cases
      .addCase(getDriverEarnings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getDriverEarnings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.earnings = action.payload.earnings || state.earnings;
        state.stats = action.payload.stats || state.stats;
        state.recentEarnings = action.payload.recentEarnings || state.recentEarnings;
        state.error = null;
      })
      .addCase(getDriverEarnings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Accept ride cases
      .addCase(acceptRideRequest.pending, (state) => {
        state.error = null;
      })
      .addCase(acceptRideRequest.fulfilled, (state, action) => {
        state.activeRide = action.payload;
        state.status = 'onPickup';
        state.rideRequests = [];
        state.error = null;
      })
      .addCase(acceptRideRequest.rejected, (state, action) => {
        state.error = action.payload;
      })
      
      // Update status cases
      .addCase(updateDriverStatus.pending, (state) => {
        state.statusUpdateStatus = 'loading';
        state.error = null;
      })
      .addCase(updateDriverStatus.fulfilled, (state, action) => {
        state.statusUpdateStatus = 'succeeded';
        state.status = action.payload.status;
        state.error = null;
      })
      .addCase(updateDriverStatus.rejected, (state, action) => {
        state.statusUpdateStatus = 'failed';
        state.error = action.payload;
      });
  },
});

export const {
  clearError,
  setOnlineStatus,
  setDriverStatus,
  updateCurrentLocation,
  addRideRequest,
  removeRideRequest,
  setActiveRide,
  completeActiveRide,
  resetLocationUpdateStatus,
  resetStatusUpdateStatus,
} = driverSlice.actions;

export default driverSlice.reducer;
