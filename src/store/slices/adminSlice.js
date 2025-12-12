import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

// Async thunks for admin operations
export const fetchDashboardStats = createAsyncThunk(
  'admin/fetchDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/dashboard/stats`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard stats');
    }
  }
);

export const fetchAllUsers = createAsyncThunk(
  'admin/fetchAllUsers',
  async ({ page = 1, limit = 10, search = '', status = 'all' }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/users`, {
        params: { page, limit, search, status }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch users');
    }
  }
);

export const fetchAllDrivers = createAsyncThunk(
  'admin/fetchAllDrivers',
  async ({ page = 1, limit = 10, search = '', status = 'all' }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/drivers`, {
        params: { page, limit, search, status }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch drivers');
    }
  }
);

export const updateUserStatus = createAsyncThunk(
  'admin/updateUserStatus',
  async ({ userId, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/admin/users/${userId}/status`, { status });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user status');
    }
  }
);

export const updateDriverStatus = createAsyncThunk(
  'admin/updateDriverStatus',
  async ({ driverId, status }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/admin/drivers/${driverId}/status`, { status });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update driver status');
    }
  }
);

export const approveDriverDocuments = createAsyncThunk(
  'admin/approveDriverDocuments',
  async ({ driverId, documentType }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${API_BASE_URL}/admin/drivers/${driverId}/approve-document`, {
        documentType
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to approve document');
    }
  }
);

export const fetchSystemHealth = createAsyncThunk(
  'admin/fetchSystemHealth',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/system/health`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch system health');
    }
  }
);

export const fetchRevenueStats = createAsyncThunk(
  'admin/fetchRevenueStats',
  async ({ period = 'month' }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/revenue/stats`, {
        params: { period }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch revenue stats');
    }
  }
);

const initialState = {
  // Dashboard data
  dashboardStats: {
    totalUsers: 0,
    totalDrivers: 0,
    activeRides: 0,
    totalRevenue: 0,
    todayRides: 0,
    pendingDriverApprovals: 0
  },
  
  // System health
  systemHealth: {
    status: 'unknown',
    uptime: 0,
    memoryUsage: 0,
    cpuUsage: 0,
    activeConnections: 0
  },
  
  // Users management
  users: {
    data: [],
    totalPages: 0,
    currentPage: 1,
    totalCount: 0
  },
  
  // Drivers management
  drivers: {
    data: [],
    totalPages: 0,
    currentPage: 1,
    totalCount: 0
  },
  
  // Revenue stats
  revenueStats: {
    totalRevenue: 0,
    monthlyRevenue: 0,
    dailyRevenue: 0,
    revenueGrowth: 0,
    chartData: []
  },
  
  // Loading states
  loading: {
    dashboard: false,
    users: false,
    drivers: false,
    systemHealth: false,
    revenue: false
  },
  
  // Error states
  error: {
    dashboard: null,
    users: null,
    drivers: null,
    systemHealth: null,
    revenue: null
  }
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearErrors: (state) => {
      state.error = {
        dashboard: null,
        users: null,
        drivers: null,
        systemHealth: null,
        revenue: null
      };
    },
    
    setUsersPage: (state, action) => {
      state.users.currentPage = action.payload;
    },
    
    setDriversPage: (state, action) => {
      state.drivers.currentPage = action.payload;
    },
    
    updateUserInList: (state, action) => {
      const { userId, updates } = action.payload;
      const userIndex = state.users.data.findIndex(user => user._id === userId);
      if (userIndex !== -1) {
        state.users.data[userIndex] = { ...state.users.data[userIndex], ...updates };
      }
    },
    
    updateDriverInList: (state, action) => {
      const { driverId, updates } = action.payload;
      const driverIndex = state.drivers.data.findIndex(driver => driver._id === driverId);
      if (driverIndex !== -1) {
        state.drivers.data[driverIndex] = { ...state.drivers.data[driverIndex], ...updates };
      }
    }
  },
  
  extraReducers: (builder) => {
    // Dashboard stats
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading.dashboard = true;
        state.error.dashboard = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading.dashboard = false;
        state.dashboardStats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading.dashboard = false;
        state.error.dashboard = action.payload;
      })
      
      // Users
      .addCase(fetchAllUsers.pending, (state) => {
        state.loading.users = true;
        state.error.users = null;
      })
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.loading.users = false;
        state.users = action.payload;
      })
      .addCase(fetchAllUsers.rejected, (state, action) => {
        state.loading.users = false;
        state.error.users = action.payload;
      })
      
      // Drivers
      .addCase(fetchAllDrivers.pending, (state) => {
        state.loading.drivers = true;
        state.error.drivers = null;
      })
      .addCase(fetchAllDrivers.fulfilled, (state, action) => {
        state.loading.drivers = false;
        state.drivers = action.payload;
      })
      .addCase(fetchAllDrivers.rejected, (state, action) => {
        state.loading.drivers = false;
        state.error.drivers = action.payload;
      })
      
      // System health
      .addCase(fetchSystemHealth.pending, (state) => {
        state.loading.systemHealth = true;
        state.error.systemHealth = null;
      })
      .addCase(fetchSystemHealth.fulfilled, (state, action) => {
        state.loading.systemHealth = false;
        state.systemHealth = action.payload;
      })
      .addCase(fetchSystemHealth.rejected, (state, action) => {
        state.loading.systemHealth = false;
        state.error.systemHealth = action.payload;
      })
      
      // Revenue stats
      .addCase(fetchRevenueStats.pending, (state) => {
        state.loading.revenue = true;
        state.error.revenue = null;
      })
      .addCase(fetchRevenueStats.fulfilled, (state, action) => {
        state.loading.revenue = false;
        state.revenueStats = action.payload;
      })
      .addCase(fetchRevenueStats.rejected, (state, action) => {
        state.loading.revenue = false;
        state.error.revenue = action.payload;
      })
      
      // Update user status
      .addCase(updateUserStatus.fulfilled, (state, action) => {
        const { userId, status } = action.payload;
        adminSlice.caseReducers.updateUserInList(state, {
          payload: { userId, updates: { status } }
        });
      })
      
      // Update driver status
      .addCase(updateDriverStatus.fulfilled, (state, action) => {
        const { driverId, status } = action.payload;
        adminSlice.caseReducers.updateDriverInList(state, {
          payload: { driverId, updates: { status } }
        });
      })
      
      // Approve driver documents
      .addCase(approveDriverDocuments.fulfilled, (state, action) => {
        const { driverId, documentType, status } = action.payload;
        const driverIndex = state.drivers.data.findIndex(driver => driver._id === driverId);
        if (driverIndex !== -1) {
          if (!state.drivers.data[driverIndex].documents) {
            state.drivers.data[driverIndex].documents = {};
          }
          state.drivers.data[driverIndex].documents[documentType] = {
            ...state.drivers.data[driverIndex].documents[documentType],
            status
          };
        }
      });
  }
});

export const {
  clearErrors,
  setUsersPage,
  setDriversPage,
  updateUserInList,
  updateDriverInList
} = adminSlice.actions;

export default adminSlice.reducer;
