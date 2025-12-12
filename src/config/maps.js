// Google Maps Configuration
// Replace 'YOUR_GOOGLE_MAPS_API_KEY_HERE' with your actual Google Maps API key

export const GOOGLE_MAPS_CONFIG = {
  // Google Maps API Key - Get from Google Cloud Console
  // https://console.cloud.google.com/apis/credentials
  API_KEY: 'YOUR_GOOGLE_MAPS_API_KEY_HERE',
  
  // Map configuration
  DEFAULT_REGION: {
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  },
  
  // Map style (optional)
  MAP_STYLE: [
    // You can add custom map styling here
    // Example: Hide points of interest
    {
      featureType: 'poi',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
  ],
  
  // Geolocation options
  GEOLOCATION_OPTIONS: {
    enableHighAccuracy: true,
    timeout: 15000,
    maximumAge: 10000,
  },
  
  // Location tracking options
  TRACKING_OPTIONS: {
    enableHighAccuracy: true,
    distanceFilter: 10, // Update every 10 meters
    interval: 5000, // Update every 5 seconds
    fastestInterval: 2000, // Fastest update every 2 seconds
  },
};

// Validation function to check if API key is configured
export const isGoogleMapsConfigured = () => {
  return GOOGLE_MAPS_CONFIG.API_KEY !== 'YOUR_GOOGLE_MAPS_API_KEY_HERE';
};

// Helper function to get API URLs
export const getGoogleMapsUrls = () => {
  const baseUrl = 'https://maps.googleapis.com/maps/api';
  const apiKey = GOOGLE_MAPS_CONFIG.API_KEY;
  
  return {
    geocoding: `${baseUrl}/geocode/json`,
    placeSearch: `${baseUrl}/place/textsearch/json`,
    placeDetails: `${baseUrl}/place/details/json`,
    directions: `${baseUrl}/directions/json`,
    distanceMatrix: `${baseUrl}/distancematrix/json`,
    staticMap: `${baseUrl}/staticmap`,
    apiKey,
  };
};

// Default map markers configuration
export const MAP_MARKERS = {
  user: {
    color: '#007AFF',
    size: 30,
  },
  driver: {
    free: '#4CAF50',
    busy: '#FF9800',
    offline: '#9E9E9E',
    size: 25,
  },
  pickup: {
    color: '#2196F3',
    size: 35,
  },
  destination: {
    color: '#F44336',
    size: 35,
  },
};
