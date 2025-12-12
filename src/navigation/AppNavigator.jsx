import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import WelcomeScreen from '../screens/WelcomeScreen';

// User Screens
import BookRideScreen from '../screens/user/BookRideScreen';
import UserDashboardScreen from '../screens/user/UserDashboardScreen';
import UserProfileScreen from '../screens/user/UserProfileScreen';
import RideHistoryScreen from '../screens/user/RideHistoryScreen';
import TripPlannerScreen from '../screens/user/TripPlannerScreen';
import ActiveTripsScreen from '../screens/user/ActiveTripsScreen';
import SubscriptionScreen from '../screens/user/SubscriptionScreen';

// Ride Type Screens
import RentalBookingScreen from '../screens/user/RentalBookingScreen';
import OutstationBookingScreen from '../screens/user/OutstationBookingScreen';
import TripBookingScreen from '../screens/user/TripBookingScreen';
import SubscriptionBookingScreen from '../screens/user/SubscriptionBookingScreen';
import ParcelBookingScreen from '../screens/user/ParcelBookingScreen';

// Common Screens
import CoreFeaturesScreen from '../screens/common/CoreFeaturesScreen';

// Driver Screens
import DriverDashboardScreen from '../screens/driver/DriverDashboardScreen';
import DriverEarningsScreen from '../screens/driver/DriverEarningsScreen';
import DriverProfileScreen from '../screens/driver/DriverProfileScreen';

// Admin Screens
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminUsersScreen from '../screens/admin/AdminUsersScreen';
import AdminDriversScreen from '../screens/admin/AdminDriversScreen';

// Common Components
import SOSButton from '../components/common/SOSButton';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// User Stack Navigator
const UserStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="UserTabs" component={UserTabsComponent} />
    <Stack.Screen name="TripPlanner" component={TripPlannerScreen} />
    <Stack.Screen name="Subscription" component={SubscriptionScreen} />
    <Stack.Screen name="CoreFeatures" component={CoreFeaturesScreen} />
    
    {/* Ride Type Screens */}
    <Stack.Screen name="RentalBooking" component={RentalBookingScreen} />
    <Stack.Screen name="OutstationBooking" component={OutstationBookingScreen} />
    <Stack.Screen name="TripBooking" component={TripBookingScreen} />
    <Stack.Screen name="SubscriptionBooking" component={SubscriptionBookingScreen} />
    <Stack.Screen name="ParcelBooking" component={ParcelBookingScreen} />
  </Stack.Navigator>
);

// User Tab Navigator
const UserTabsComponent = () => (
  <>
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: { paddingBottom: 5, height: 60 },
        tabBarLabelStyle: { fontSize: 12 },
        headerShown: false,
      }}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={UserDashboardScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="home" size={size} color={color} />,
          tabBarLabel: 'Home',
        }}
      />
      <Tab.Screen 
        name="BookRide" 
        component={BookRideScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="directions-car" size={size} color={color} />,
          tabBarLabel: 'Book Ride',
        }}
      />
      <Tab.Screen 
        name="ActiveTrips" 
        component={ActiveTripsScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="navigation" size={size} color={color} />,
          tabBarLabel: 'Active',
        }}
      />
      <Tab.Screen 
        name="History" 
        component={RideHistoryScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="history" size={size} color={color} />,
          tabBarLabel: 'History',
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={UserProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="person" size={size} color={color} />,
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
    <SOSButton />
  </>
);

// Driver Tab Navigator
const DriverTabs = () => (
  <>
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: { paddingBottom: 5, height: 60 },
        tabBarLabelStyle: { fontSize: 12 },
        headerShown: false,
      }}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DriverDashboardScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="dashboard" size={size} color={color} />,
          tabBarLabel: 'Dashboard',
        }}
      />
      <Tab.Screen 
        name="Earnings" 
        component={DriverEarningsScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="attach-money" size={size} color={color} />,
          tabBarLabel: 'Earnings',
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={DriverProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Icon name="person" size={size} color={color} />,
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
    <SOSButton />
  </>
);

// Admin Tab Navigator
const AdminTabs = () => (
  <Tab.Navigator
    screenOptions={{
      tabBarStyle: { paddingBottom: 5, height: 60 },
      tabBarLabelStyle: { fontSize: 12 },
      headerShown: false,
    }}
  >
    <Tab.Screen 
      name="Dashboard" 
      component={AdminDashboardScreen}
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="bar-chart" size={size} color={color} />,
        tabBarLabel: 'Dashboard',
      }}
    />
    <Tab.Screen 
      name="Users" 
      component={AdminUsersScreen}
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="group" size={size} color={color} />,
        tabBarLabel: 'Users',
      }}
    />
    <Tab.Screen 
      name="Drivers" 
      component={AdminDriversScreen}
      options={{
        tabBarIcon: ({ color, size }) => <Icon name="local-taxi" size={size} color={color} />,
        tabBarLabel: 'Drivers',
      }}
    />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userData = await AsyncStorage.getItem('user');
      const welcomeShown = await AsyncStorage.getItem('welcomeShown');
      
      if (token && userData) {
        const user = JSON.parse(userData);
        setIsAuthenticated(true);
        setUserRole(user.role);
      }
      
      // Show welcome screen only on first launch
      if (welcomeShown === 'true') {
        setShowWelcome(false);
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWelcomeComplete = async () => {
    await AsyncStorage.setItem('welcomeShown', 'true');
    setShowWelcome(false);
  };

  if (loading) {
    return null; // Show loading screen
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {showWelcome ? (
          // Welcome Screen
          <Stack.Screen name="Welcome">
            {(props) => <WelcomeScreen {...props} onComplete={handleWelcomeComplete} />}
          </Stack.Screen>
        ) : !isAuthenticated ? (
          // Auth Stack
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          // Authenticated Stacks based on role
          <>
            {userRole === 'admin' && (
              <Stack.Screen name="AdminTabs" component={AdminTabs} />
            )}
            {userRole === 'driver' && (
              <Stack.Screen name="DriverTabs" component={DriverTabs} />
            )}
            {userRole === 'user' && (
              <Stack.Screen name="UserStack" component={UserStack} />
            )}
          </>
        )}
      </Stack.Navigator>
      
      {/* Toast component */}
      <Toast />
    </NavigationContainer>
  );
};

export default AppNavigator;
