import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Async thunk for booking a ride
export const bookRide = createAsyncThunk(
  'user/bookRide',
  async (rideData, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/rides/book', rideData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to book ride'
      );
    }
  }
);

// Async thunk for getting ride history
export const getRideHistory = createAsyncThunk(
  'user/getRideHistory',
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/rides/history', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch ride history'
      );
    }
  }
);

// Async thunk for updating user profile
export const updateUserProfile = createAsyncThunk(
  'user/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.put('http://localhost:5000/api/user/profile', profileData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      // Update stored user data
      await AsyncStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update profile'
      );
    }
  }
);

// Async thunk for sending SOS alert
export const sendSOSAlert = createAsyncThunk(
  'user/sendSOSAlert',
  async (sosData, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/emergency/sos', sosData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to send SOS alert'
      );
    }
  }
);

const initialState = {
  currentRide: null,
  rideHistory: [],
  bookingStatus: 'idle', // 'idle', 'loading', 'succeeded', 'failed'
  sosStatus: 'idle',
  profileUpdateStatus: 'idle',
  error: null,
  stats: {
    totalRides: 0,
    totalSpent: 0,
    savedMoney: 0,
  },
  preferences: {
    notifications: true,
    darkMode: false,
    autoBook: false,
  },
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentRide: (state, action) => {
      state.currentRide = action.payload;
    },
    updateRideStatus: (state, action) => {
      if (state.currentRide) {
        state.currentRide.status = action.payload;
      }
    },
    cancelCurrentRide: (state) => {
      state.currentRide = null;
    },
    updatePreferences: (state, action) => {
      state.preferences = { ...state.preferences, ...action.payload };
    },
    resetBookingStatus: (state) => {
      state.bookingStatus = 'idle';
    },
    resetSOSStatus: (state) => {
      state.sosStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      // Book ride cases
      .addCase(bookRide.pending, (state) => {
        state.bookingStatus = 'loading';
        state.error = null;
      })
      .addCase(bookRide.fulfilled, (state, action) => {
        state.bookingStatus = 'succeeded';
        state.currentRide = action.payload;
        state.error = null;
      })
      .addCase(bookRide.rejected, (state, action) => {
        state.bookingStatus = 'failed';
        state.error = action.payload;
      })
      
      // Get ride history cases
      .addCase(getRideHistory.pending, (state) => {
        state.error = null;
      })
      .addCase(getRideHistory.fulfilled, (state, action) => {
        state.rideHistory = action.payload.rides || [];
        state.stats = action.payload.stats || state.stats;
        state.error = null;
      })
      .addCase(getRideHistory.rejected, (state, action) => {
        state.error = action.payload;
      })
      
      // Update profile cases
      .addCase(updateUserProfile.pending, (state) => {
        state.profileUpdateStatus = 'loading';
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.profileUpdateStatus = 'succeeded';
        state.error = null;
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.profileUpdateStatus = 'failed';
        state.error = action.payload;
      })
      
      // SOS alert cases
      .addCase(sendSOSAlert.pending, (state) => {
        state.sosStatus = 'loading';
        state.error = null;
      })
      .addCase(sendSOSAlert.fulfilled, (state, action) => {
        state.sosStatus = 'succeeded';
        state.error = null;
      })
      .addCase(sendSOSAlert.rejected, (state, action) => {
        state.sosStatus = 'failed';
        state.error = action.payload;
      });
  },
});

export const {
  clearError,
  setCurrentRide,
  updateRideStatus,
  cancelCurrentRide,
  updatePreferences,
  resetBookingStatus,
  resetSOSStatus,
} = userSlice.actions;

export default userSlice.reducer;
