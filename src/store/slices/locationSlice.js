import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import Geolocation from 'react-native-geolocation-service';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { Platform } from 'react-native';

// Async thunks for location operations
export const requestLocationPermission = createAsyncThunk(
  'location/requestLocationPermission',
  async (_, { rejectWithValue }) => {
    try {
      const permission = Platform.OS === 'ios' 
        ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE 
        : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
      
      const result = await request(permission);
      
      if (result === RESULTS.GRANTED) {
        return { granted: true };
      } else {
        return rejectWithValue('Location permission denied');
      }
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to request location permission');
    }
  }
);

export const getCurrentLocation = createAsyncThunk(
  'location/getCurrentLocation',
  async (_, { rejectWithValue }) => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy, heading, speed } = position.coords;
          resolve({
            latitude,
            longitude,
            accuracy,
            heading: heading || 0,
            speed: speed || 0,
            timestamp: position.timestamp
          });
        },
        (error) => {
          reject(rejectWithValue(error.message || 'Failed to get current location'));
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    });
  }
);

export const startLocationTracking = createAsyncThunk(
  'location/startLocationTracking',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const watchId = Geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, accuracy, heading, speed } = position.coords;
          dispatch(updateCurrentLocation({
            latitude,
            longitude,
            accuracy,
            heading: heading || 0,
            speed: speed || 0,
            timestamp: position.timestamp
          }));
        },
        (error) => {
          dispatch(setLocationError(error.message));
        },
        {
          enableHighAccuracy: true,
          distanceFilter: 10, // Update every 10 meters
          interval: 5000, // Update every 5 seconds
          fastestInterval: 2000, // Fastest update every 2 seconds
        }
      );
      
      return { watchId };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to start location tracking');
    }
  }
);

export const stopLocationTracking = createAsyncThunk(
  'location/stopLocationTracking',
  async (watchId, { rejectWithValue }) => {
    try {
      if (watchId) {
        Geolocation.clearWatch(watchId);
      }
      return { stopped: true };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to stop location tracking');
    }
  }
);

export const reverseGeocode = createAsyncThunk(
  'location/reverseGeocode',
  async ({ latitude, longitude }, { rejectWithValue }) => {
    try {
      // Using Google Maps Geocoding API
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=YOUR_GOOGLE_MAPS_API_KEY`
      );
      const data = await response.json();
      
      if (data.status === 'OK' && data.results.length > 0) {
        const result = data.results[0];
        return {
          address: result.formatted_address,
          components: result.address_components,
          placeId: result.place_id
        };
      } else {
        return rejectWithValue('No address found for these coordinates');
      }
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to reverse geocode location');
    }
  }
);

export const searchPlaces = createAsyncThunk(
  'location/searchPlaces',
  async ({ query, location }, { rejectWithValue }) => {
    try {
      const locationBias = location 
        ? `&location=${location.latitude},${location.longitude}&radius=50000`
        : '';
      
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}${locationBias}&key=YOUR_GOOGLE_MAPS_API_KEY`
      );
      const data = await response.json();
      
      if (data.status === 'OK') {
        return data.results.map(place => ({
          placeId: place.place_id,
          name: place.name,
          address: place.formatted_address,
          location: place.geometry.location,
          rating: place.rating,
          types: place.types
        }));
      } else {
        return rejectWithValue('No places found for this search');
      }
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to search places');
    }
  }
);

export const getPlaceDetails = createAsyncThunk(
  'location/getPlaceDetails',
  async (placeId, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,formatted_address,geometry,formatted_phone_number,opening_hours,rating,reviews&key=YOUR_GOOGLE_MAPS_API_KEY`
      );
      const data = await response.json();
      
      if (data.status === 'OK') {
        return data.result;
      } else {
        return rejectWithValue('Failed to get place details');
      }
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to get place details');
    }
  }
);

const initialState = {
  // Current location
  currentLocation: {
    latitude: null,
    longitude: null,
    accuracy: null,
    heading: 0,
    speed: 0,
    timestamp: null
  },
  
  // Location permission status
  permissionStatus: 'unknown', // 'unknown', 'granted', 'denied', 'blocked'
  
  // Location tracking
  isTracking: false,
  watchId: null,
  
  // Address information
  currentAddress: {
    address: '',
    components: [],
    placeId: null
  },
  
  // Place search results
  searchResults: [],
  searchQuery: '',
  
  // Selected places
  selectedPickup: null,
  selectedDestination: null,
  
  // Place details
  placeDetails: null,
  
  // Recent locations
  recentLocations: [],
  
  // Favorite locations
  favoriteLocations: [
    {
      id: 'home',
      name: 'Home',
      address: '',
      location: null,
      icon: 'home'
    },
    {
      id: 'work',
      name: 'Work',
      address: '',
      location: null,
      icon: 'briefcase'
    }
  ],
  
  // Map region
  mapRegion: {
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  },
  
  // Loading states
  loading: {
    permission: false,
    currentLocation: false,
    tracking: false,
    geocoding: false,
    searching: false,
    placeDetails: false
  },
  
  // Error states
  error: {
    permission: null,
    location: null,
    tracking: null,
    geocoding: null,
    searching: null,
    placeDetails: null
  }
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    // Update current location (used by location tracking)
    updateCurrentLocation: (state, action) => {
      state.currentLocation = action.payload;
      
      // Update map region to center on current location
      state.mapRegion = {
        ...state.mapRegion,
        latitude: action.payload.latitude,
        longitude: action.payload.longitude,
      };
    },
    
    // Set location error
    setLocationError: (state, action) => {
      state.error.location = action.payload;
    },
    
    // Clear location error
    clearLocationError: (state) => {
      state.error.location = null;
    },
    
    // Set map region
    setMapRegion: (state, action) => {
      state.mapRegion = action.payload;
    },
    
    // Set selected pickup location
    setSelectedPickup: (state, action) => {
      state.selectedPickup = action.payload;
      
      // Add to recent locations if not already there
      if (action.payload && !state.recentLocations.find(loc => loc.placeId === action.payload.placeId)) {
        state.recentLocations.unshift({
          ...action.payload,
          timestamp: Date.now()
        });
        
        // Keep only last 10 recent locations
        if (state.recentLocations.length > 10) {
          state.recentLocations = state.recentLocations.slice(0, 10);
        }
      }
    },
    
    // Set selected destination location
    setSelectedDestination: (state, action) => {
      state.selectedDestination = action.payload;
      
      // Add to recent locations if not already there
      if (action.payload && !state.recentLocations.find(loc => loc.placeId === action.payload.placeId)) {
        state.recentLocations.unshift({
          ...action.payload,
          timestamp: Date.now()
        });
        
        // Keep only last 10 recent locations
        if (state.recentLocations.length > 10) {
          state.recentLocations = state.recentLocations.slice(0, 10);
        }
      }
    },
    
    // Clear search results
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchQuery = '';
    },
    
    // Set search query
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    
    // Add favorite location
    addFavoriteLocation: (state, action) => {
      const { id, name, address, location, icon } = action.payload;
      const existingIndex = state.favoriteLocations.findIndex(fav => fav.id === id);
      
      if (existingIndex !== -1) {
        state.favoriteLocations[existingIndex] = { id, name, address, location, icon };
      } else {
        state.favoriteLocations.push({ id, name, address, location, icon });
      }
    },
    
    // Remove favorite location
    removeFavoriteLocation: (state, action) => {
      state.favoriteLocations = state.favoriteLocations.filter(
        fav => fav.id !== action.payload
      );
    },
    
    // Update favorite location
    updateFavoriteLocation: (state, action) => {
      const { id, updates } = action.payload;
      const favoriteIndex = state.favoriteLocations.findIndex(fav => fav.id === id);
      
      if (favoriteIndex !== -1) {
        state.favoriteLocations[favoriteIndex] = {
          ...state.favoriteLocations[favoriteIndex],
          ...updates
        };
      }
    },
    
    // Clear all errors
    clearAllErrors: (state) => {
      state.error = {
        permission: null,
        location: null,
        tracking: null,
        geocoding: null,
        searching: null,
        placeDetails: null
      };
    }
  },
  
  extraReducers: (builder) => {
    // Request location permission
    builder
      .addCase(requestLocationPermission.pending, (state) => {
        state.loading.permission = true;
        state.error.permission = null;
      })
      .addCase(requestLocationPermission.fulfilled, (state, action) => {
        state.loading.permission = false;
        state.permissionStatus = 'granted';
      })
      .addCase(requestLocationPermission.rejected, (state, action) => {
        state.loading.permission = false;
        state.error.permission = action.payload;
        state.permissionStatus = 'denied';
      })
      
      // Get current location
      .addCase(getCurrentLocation.pending, (state) => {
        state.loading.currentLocation = true;
        state.error.location = null;
      })
      .addCase(getCurrentLocation.fulfilled, (state, action) => {
        state.loading.currentLocation = false;
        state.currentLocation = action.payload;
        state.mapRegion = {
          ...state.mapRegion,
          latitude: action.payload.latitude,
          longitude: action.payload.longitude,
        };
      })
      .addCase(getCurrentLocation.rejected, (state, action) => {
        state.loading.currentLocation = false;
        state.error.location = action.payload;
      })
      
      // Start location tracking
      .addCase(startLocationTracking.pending, (state) => {
        state.loading.tracking = true;
        state.error.tracking = null;
      })
      .addCase(startLocationTracking.fulfilled, (state, action) => {
        state.loading.tracking = false;
        state.isTracking = true;
        state.watchId = action.payload.watchId;
      })
      .addCase(startLocationTracking.rejected, (state, action) => {
        state.loading.tracking = false;
        state.error.tracking = action.payload;
      })
      
      // Stop location tracking
      .addCase(stopLocationTracking.fulfilled, (state) => {
        state.isTracking = false;
        state.watchId = null;
      })
      
      // Reverse geocode
      .addCase(reverseGeocode.pending, (state) => {
        state.loading.geocoding = true;
        state.error.geocoding = null;
      })
      .addCase(reverseGeocode.fulfilled, (state, action) => {
        state.loading.geocoding = false;
        state.currentAddress = action.payload;
      })
      .addCase(reverseGeocode.rejected, (state, action) => {
        state.loading.geocoding = false;
        state.error.geocoding = action.payload;
      })
      
      // Search places
      .addCase(searchPlaces.pending, (state) => {
        state.loading.searching = true;
        state.error.searching = null;
      })
      .addCase(searchPlaces.fulfilled, (state, action) => {
        state.loading.searching = false;
        state.searchResults = action.payload;
      })
      .addCase(searchPlaces.rejected, (state, action) => {
        state.loading.searching = false;
        state.error.searching = action.payload;
        state.searchResults = [];
      })
      
      // Get place details
      .addCase(getPlaceDetails.pending, (state) => {
        state.loading.placeDetails = true;
        state.error.placeDetails = null;
      })
      .addCase(getPlaceDetails.fulfilled, (state, action) => {
        state.loading.placeDetails = false;
        state.placeDetails = action.payload;
      })
      .addCase(getPlaceDetails.rejected, (state, action) => {
        state.loading.placeDetails = false;
        state.error.placeDetails = action.payload;
      });
  }
});

export const {
  updateCurrentLocation,
  setLocationError,
  clearLocationError,
  setMapRegion,
  setSelectedPickup,
  setSelectedDestination,
  clearSearchResults,
  setSearchQuery,
  addFavoriteLocation,
  removeFavoriteLocation,
  updateFavoriteLocation,
  clearAllErrors
} = locationSlice.actions;

export default locationSlice.reducer;
