import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MapView, { Marker } from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import Toast from 'react-native-toast-message';
import Voice from 'react-native-voice';
import LocationAutocomplete from '../../components/LocationAutocomplete';
import AIAssistant from '../../components/AIAssistant';
import SmartBooking from '../../components/SmartBooking';
import RideTypeSelector from '../../components/RideTypeSelector';

const BookRideScreen = () => {
  const navigation = useNavigation();
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [vehicleType, setVehicleType] = useState('auto');
  const [passengers, setPassengers] = useState(1);
  const [userLocation, setUserLocation] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [pickupLocation, setPickupLocation] = useState(null);
  const [destinationLocation, setDestinationLocation] = useState(null);
  const [selectedRideType, setSelectedRideType] = useState('ride');
  const [userSubscription, setUserSubscription] = useState('premium'); // Mock user subscription

  useEffect(() => {
    requestLocationPermission();
    initializeVoice();
    
    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const requestLocationPermission = async () => {
    try {
      const result = await request(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);
      if (result === RESULTS.GRANTED) {
        getCurrentLocation();
      }
    } catch (error) {
      console.error('Location permission error:', error);
    }
  };

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        console.error('Location error:', error);
        Toast.show({
          type: 'error',
          text1: 'Location Error',
          text2: 'Unable to get your location',
        });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const initializeVoice = () => {
    Voice.onSpeechResults = (e) => {
      const transcript = e.value[0];
      processVoiceCommand(transcript);
      setIsListening(false);
    };

    Voice.onSpeechError = (e) => {
      console.error('Voice error:', e);
      setIsListening(false);
    };
  };

  const startVoiceBooking = async () => {
    try {
      await Voice.start('en-IN');
      setIsListening(true);
      Toast.show({
        type: 'info',
        text1: 'Listening...',
        text2: 'Speak your destination',
      });
    } catch (error) {
      console.error('Voice start error:', error);
      Toast.show({
        type: 'error',
        text1: 'Voice Error',
        text2: 'Unable to start voice recognition',
      });
    }
  };

  const processVoiceCommand = (transcript) => {
    // Simple voice command processing
    const lowerTranscript = transcript.toLowerCase();
    
    if (lowerTranscript.includes('airport')) {
      setDestination('Airport');
      setVehicleType('sedan');
    } else if (lowerTranscript.includes('railway') || lowerTranscript.includes('station')) {
      setDestination('Railway Station');
      setVehicleType('auto');
    } else {
      setDestination(transcript);
    }

    Toast.show({
      type: 'success',
      text1: 'Voice Command Processed',
      text2: `Destination set to: ${transcript}`,
    });
  };

  const bookRide = () => {
    if (!pickup || !destination) {
      Toast.show({
        type: 'error',
        text1: 'Missing Information',
        text2: 'Please enter pickup and destination',
      });
      return;
    }

    const rideData = {
      pickup,
      destination,
      vehicleType,
      passengers,
      estimatedFare,
      timestamp: new Date().toISOString(),
    };

    // Simulate ride booking
    Toast.show({
      type: 'success',
      text1: 'Ride Booked!',
      text2: 'Looking for nearby drivers...',
    });

    console.log('Ride booked:', rideData);
  };

  const quickBookAirport = () => {
    setDestination('Airport');
    setVehicleType('sedan');
    setEstimatedFare(450);
  };

  const quickBookRailway = () => {
    setDestination('Railway Station');
    setVehicleType('auto');
    setEstimatedFare(180);
  };

  const handlePickupLocationSelect = (location) => {
    setPickup(location.description);
    setPickupLocation(location);
    
    // Auto-detect current location if user selects "Current Location"
    if (location.description.toLowerCase().includes('current location')) {
      getCurrentLocation();
    }
  };

  const handleDestinationLocationSelect = (location) => {
    setDestination(location.description);
    setDestinationLocation(location);
    
    // Auto-suggest vehicle type based on destination
    const destLower = location.description.toLowerCase();
    if (destLower.includes('airport')) {
      setVehicleType('sedan');
      setEstimatedFare(450);
    } else if (destLower.includes('railway') || destLower.includes('station')) {
      setVehicleType('auto');
      setEstimatedFare(180);
    } else if (destLower.includes('hospital')) {
      setVehicleType('sedan'); // Premium for emergency
    }
  };

  const handleAISuggestion = (suggestion) => {
    if (suggestion.vehicleType) {
      setVehicleType(suggestion.vehicleType);
    }
    if (suggestion.destination) {
      setDestination(suggestion.destination);
    }
    if (suggestion.estimatedFare) {
      setEstimatedFare(suggestion.estimatedFare);
    }
    
    Toast.show({
      type: 'success',
      text1: 'AI Suggestion Applied',
      text2: 'Your booking has been optimized by AI',
    });
  };

  const handleSmartBookingUpdate = (updates) => {
    if (updates.vehicleType) {
      setVehicleType(updates.vehicleType);
    }
    if (updates.estimatedFare) {
      setEstimatedFare(updates.estimatedFare);
    }
    if (updates.passengers) {
      setPassengers(updates.passengers);
    }
  };

  const handleRideTypeSelect = (rideType) => {
    setSelectedRideType(rideType.id);
    
    // Navigate to specific ride type screens
    switch (rideType.id) {
      case 'rental':
        navigation.navigate('RentalBooking');
        break;
      case 'outstation':
        navigation.navigate('OutstationBooking');
        break;
      case 'trip':
        navigation.navigate('TripBooking');
        break;
      case 'subscription':
        navigation.navigate('SubscriptionBooking');
        break;
      case 'airport':
        setDestination('Airport');
        setVehicleType('sedan');
        setEstimatedFare(450);
        break;
      case 'railway':
        setDestination('Railway Station');
        setVehicleType('auto');
        setEstimatedFare(180);
        break;
      case 'parcel':
        navigation.navigate('ParcelBooking');
        break;
      case 'ride':
      default:
        // Stay on current screen for regular ride booking
        break;
    }
  };

  const getDriverColor = (status) => {
    switch (status) {
      case 'free': return '#10B981'; // Green
      case 'traffic': return '#EF4444'; // Red
      case 'onPickup': return '#F59E0B'; // Yellow
      case 'onTrip': return '#3B82F6'; // Blue
      default: return '#6B7280'; // Gray
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Ride Type Selector */}
        <RideTypeSelector
          selectedType={selectedRideType}
          onTypeSelect={handleRideTypeSelect}
          userSubscription={userSubscription}
        />

        {/* Quick Booking Options */}
        <View style={styles.quickBooking}>
          <Text style={styles.sectionTitle}>Quick Booking</Text>
          <View style={styles.quickButtons}>
            <TouchableOpacity style={styles.quickButton} onPress={quickBookAirport}>
              <Text style={styles.quickButtonIcon}>✈️</Text>
              <Text style={styles.quickButtonText}>Airport</Text>
              <Text style={styles.quickButtonPrice}>₹450</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickButton} onPress={quickBookRailway}>
              <Text style={styles.quickButtonIcon}>🚂</Text>
              <Text style={styles.quickButtonText}>Railway</Text>
              <Text style={styles.quickButtonPrice}>₹180</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickButton} onPress={startVoiceBooking}>
              <Text style={styles.quickButtonIcon}>🎤</Text>
              <Text style={styles.quickButtonText}>Voice</Text>
              <Text style={styles.quickButtonSubtext}>
                {isListening ? 'Listening...' : 'Speak'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* AI Assistant */}
        <AIAssistant
          pickup={pickup}
          destination={destination}
          currentTime={new Date()}
          userLocation={userLocation}
          onSuggestionSelect={handleAISuggestion}
        />

        {/* Smart Booking Insights */}
        <SmartBooking
          pickup={pickup}
          destination={destination}
          onBookingUpdate={handleSmartBookingUpdate}
          userProfile={{
            subscription: 'TRE Premium',
            discountPercent: 20,
            loyaltyPoints: 250,
            budget: 'medium',
            frequentDestinations: [
              { name: 'Office', frequency: 15 },
              { name: 'Airport', frequency: 3 },
            ]
          }}
          currentLocation={userLocation}
        />

        {/* Booking Form */}
        <View style={styles.bookingForm}>
          <Text style={styles.sectionTitle}>Book Your Ride</Text>
          
          <LocationAutocomplete
            label="Pickup Location"
            placeholder="Enter pickup location or use current location"
            value={pickup}
            onLocationSelect={handlePickupLocationSelect}
          />

          <LocationAutocomplete
            label="Destination"
            placeholder="Where to? (e.g., Agra, Uttar Pradesh)"
            value={destination}
            onLocationSelect={handleDestinationLocationSelect}
          />

          {/* Vehicle Selection */}
          <View style={styles.vehicleSelection}>
            <Text style={styles.label}>Vehicle Type</Text>
            <View style={styles.vehicleButtons}>
              {[
                { key: 'auto', label: 'Auto', icon: '🛺', price: '₹8/km' },
                { key: 'bike', label: 'Bike', icon: '🏍️', price: '₹5/km' },
                { key: 'cab', label: 'Cab', icon: '🚗', price: '₹10/km' },
                { key: 'sedan', label: 'Sedan', icon: '🚙', price: '₹12/km' },
                { key: 'prime', label: 'Prime', icon: '🚘', price: '₹15/km' },
                { key: 'luxury', label: 'Luxury', icon: '🏎️', price: '₹25/km' },
                { key: 'mini_bus', label: 'Mini Bus', icon: '🚐', price: '₹20/km' },
                { key: 'traveller', label: 'Traveller', icon: '🚌', price: '₹30/km' },
              ].map((vehicle) => (
                <TouchableOpacity
                  key={vehicle.key}
                  style={[
                    styles.vehicleButton,
                    vehicleType === vehicle.key && styles.selectedVehicle
                  ]}
                  onPress={() => setVehicleType(vehicle.key)}
                >
                  <Text style={styles.vehicleIcon}>{vehicle.icon}</Text>
                  <Text style={styles.vehicleText}>{vehicle.label}</Text>
                  <Text style={styles.vehiclePrice}>{vehicle.price}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Passengers */}
          <View style={styles.passengersContainer}>
            <Text style={styles.label}>Passengers</Text>
            <View style={styles.passengersControl}>
              <TouchableOpacity
                style={styles.passengerButton}
                onPress={() => setPassengers(Math.max(1, passengers - 1))}
              >
                <Text style={styles.passengerButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.passengerCount}>{passengers}</Text>
              <TouchableOpacity
                style={styles.passengerButton}
                onPress={() => setPassengers(Math.min(6, passengers + 1))}
              >
                <Text style={styles.passengerButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Estimated Fare */}
          {estimatedFare && (
            <View style={styles.fareContainer}>
              <Text style={styles.fareLabel}>Estimated Fare</Text>
              <Text style={styles.fareAmount}>₹{estimatedFare}</Text>
            </View>
          )}

          {/* Book Ride Button */}
          <TouchableOpacity style={styles.bookButton} onPress={bookRide}>
            <Text style={styles.bookButtonText}>🚗 Book Ride</Text>
          </TouchableOpacity>
        </View>

        {/* Map */}
        <View style={styles.mapContainer}>
          <Text style={styles.sectionTitle}>Nearby Drivers</Text>
          {userLocation && (
            <MapView
              style={styles.map}
              region={{
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
            >
              {/* User Location */}
              <Marker
                coordinate={userLocation}
                title="Your Location"
                pinColor="blue"
              />
              
              {/* Mock Drivers */}
              {[
                { id: 1, lat: userLocation.latitude + 0.002, lng: userLocation.longitude + 0.002, status: 'free' },
                { id: 2, lat: userLocation.latitude - 0.003, lng: userLocation.longitude + 0.001, status: 'traffic' },
                { id: 3, lat: userLocation.latitude + 0.001, lng: userLocation.longitude - 0.002, status: 'onPickup' },
              ].map((driver) => (
                <Marker
                  key={driver.id}
                  coordinate={{ latitude: driver.lat, longitude: driver.lng }}
                  title={`Driver ${driver.id}`}
                  description={`Status: ${driver.status}`}
                  pinColor={getDriverColor(driver.status)}
                />
              ))}
            </MapView>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  quickBooking: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  quickButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  quickButtonIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  quickButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  quickButtonPrice: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500',
  },
  quickButtonSubtext: {
    fontSize: 12,
    color: '#6B7280',
  },
  bookingForm: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  vehicleSelection: {
    marginBottom: 16,
  },
  vehicleButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  vehicleButton: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedVehicle: {
    borderColor: '#3B82F6',
    backgroundColor: '#EBF4FF',
  },
  vehicleIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  vehicleText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  vehiclePrice: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 2,
  },
  passengersContainer: {
    marginBottom: 16,
  },
  passengersControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  passengerButton: {
    backgroundColor: '#3B82F6',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passengerButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  passengerCount: {
    fontSize: 24,
    fontWeight: 'bold',
    marginHorizontal: 24,
    color: '#1F2937',
  },
  fareContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  fareLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#166534',
  },
  fareAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#15803D',
  },
  bookButton: {
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  bookButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  mapContainer: {
    padding: 16,
    backgroundColor: 'white',
  },
  map: {
    height: 300,
    borderRadius: 8,
  },
});

export default BookRideScreen;
