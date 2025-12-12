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
  Modal,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';

const TripPlannerScreen = () => {
  const [tripType, setTripType] = useState('local'); // local, outstation, rental, airport
  const [pickupLocation, setPickupLocation] = useState('');
  const [destinations, setDestinations] = useState(['']);
  const [tripDate, setTripDate] = useState(new Date());
  const [returnDate, setReturnDate] = useState(null);
  const [vehicleType, setVehicleType] = useState('sedan');
  const [passengers, setPassengers] = useState(1);
  const [isRoundTrip, setIsRoundTrip] = useState(false);
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [duration, setDuration] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    getCurrentLocation();
    calculateFare();
  }, [tripType, destinations, vehicleType, passengers, isRoundTrip]);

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
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const calculateFare = () => {
    let baseFare = 0;
    const destinationCount = destinations.filter(d => d.trim()).length;

    switch (tripType) {
      case 'local':
        baseFare = 150 * destinationCount;
        break;
      case 'airport':
        baseFare = 450;
        break;
      case 'outstation':
        baseFare = 2500 * destinationCount;
        break;
      case 'rental':
        baseFare = 200 * (duration ? parseInt(duration) : 4);
        break;
    }

    // Vehicle multiplier
    const vehicleMultiplier = {
      auto: 0.8,
      sedan: 1.0,
      suv: 1.5,
      luxury: 2.0,
    };

    const finalFare = baseFare * vehicleMultiplier[vehicleType] * (isRoundTrip ? 1.8 : 1);
    setEstimatedFare(Math.round(finalFare));
  };

  const addDestination = () => {
    if (destinations.length < 5) {
      setDestinations([...destinations, '']);
    } else {
      Toast.show({
        type: 'info',
        text1: 'Maximum Destinations',
        text2: 'You can add up to 5 destinations',
      });
    }
  };

  const removeDestination = (index) => {
    if (destinations.length > 1) {
      const newDestinations = destinations.filter((_, i) => i !== index);
      setDestinations(newDestinations);
    }
  };

  const updateDestination = (index, value) => {
    const newDestinations = [...destinations];
    newDestinations[index] = value;
    setDestinations(newDestinations);
  };

  const bookTrip = async () => {
    if (!pickupLocation || !destinations[0]) {
      Toast.show({
        type: 'error',
        text1: 'Missing Information',
        text2: 'Please enter pickup and at least one destination',
      });
      return;
    }

    const tripData = {
      type: tripType,
      pickup: pickupLocation,
      destinations: destinations.filter(d => d.trim()),
      tripDate: tripDate.toISOString(),
      returnDate: returnDate?.toISOString(),
      vehicleType,
      passengers,
      isRoundTrip,
      estimatedFare,
      duration,
      timestamp: new Date().toISOString(),
    };

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/trips/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(tripData),
      });

      if (response.ok) {
        Toast.show({
          type: 'success',
          text1: 'Trip Booked Successfully!',
          text2: 'You will receive confirmation shortly',
        });
        
        // Reset form
        setPickupLocation('');
        setDestinations(['']);
        setEstimatedFare(null);
      } else {
        throw new Error('Booking failed');
      }
    } catch (error) {
      console.error('Booking error:', error);
      Toast.show({
        type: 'error',
        text1: 'Booking Failed',
        text2: 'Please try again later',
      });
    }
  };

  const getTripTypeIcon = (type) => {
    switch (type) {
      case 'local': return '🏠';
      case 'airport': return '✈️';
      case 'outstation': return '🌆';
      case 'rental': return '⏰';
      default: return '🚗';
    }
  };

  const getVehicleIcon = (type) => {
    switch (type) {
      case 'auto': return '🛺';
      case 'sedan': return '🚗';
      case 'suv': return '🚙';
      case 'luxury': return '🏎️';
      default: return '🚗';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Plan Your Trip</Text>
          <Text style={styles.headerSubtitle}>Book rides for any occasion</Text>
        </View>

        {/* Trip Type Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip Type</Text>
          <View style={styles.tripTypeContainer}>
            {[
              { key: 'local', label: 'Local', desc: 'Within city' },
              { key: 'airport', label: 'Airport', desc: 'Airport transfer' },
              { key: 'outstation', label: 'Outstation', desc: 'Other cities' },
              { key: 'rental', label: 'Rental', desc: 'Hourly booking' },
            ].map((type) => (
              <TouchableOpacity
                key={type.key}
                style={[
                  styles.tripTypeButton,
                  tripType === type.key && styles.selectedTripType
                ]}
                onPress={() => setTripType(type.key)}
              >
                <Text style={styles.tripTypeIcon}>{getTripTypeIcon(type.key)}</Text>
                <Text style={styles.tripTypeLabel}>{type.label}</Text>
                <Text style={styles.tripTypeDesc}>{type.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Pickup Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pickup Location</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter pickup address"
            value={pickupLocation}
            onChangeText={setPickupLocation}
          />
        </View>

        {/* Destinations */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Destinations</Text>
            <TouchableOpacity onPress={addDestination} style={styles.addButton}>
              <Icon name="add" size={20} color="#3B82F6" />
              <Text style={styles.addButtonText}>Add Stop</Text>
            </TouchableOpacity>
          </View>
          
          {destinations.map((destination, index) => (
            <View key={index} style={styles.destinationContainer}>
              <TextInput
                style={[styles.input, styles.destinationInput]}
                placeholder={`Destination ${index + 1}`}
                value={destination}
                onChangeText={(value) => updateDestination(index, value)}
              />
              {destinations.length > 1 && (
                <TouchableOpacity
                  onPress={() => removeDestination(index)}
                  style={styles.removeButton}
                >
                  <Icon name="remove" size={20} color="#EF4444" />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Vehicle Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vehicle Type</Text>
          <View style={styles.vehicleContainer}>
            {[
              { key: 'auto', label: 'Auto', price: '₹8/km' },
              { key: 'sedan', label: 'Sedan', price: '₹12/km' },
              { key: 'suv', label: 'SUV', price: '₹18/km' },
              { key: 'luxury', label: 'Luxury', price: '₹25/km' },
            ].map((vehicle) => (
              <TouchableOpacity
                key={vehicle.key}
                style={[
                  styles.vehicleButton,
                  vehicleType === vehicle.key && styles.selectedVehicle
                ]}
                onPress={() => setVehicleType(vehicle.key)}
              >
                <Text style={styles.vehicleIcon}>{getVehicleIcon(vehicle.key)}</Text>
                <Text style={styles.vehicleLabel}>{vehicle.label}</Text>
                <Text style={styles.vehiclePrice}>{vehicle.price}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Trip Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip Options</Text>
          
          {/* Passengers */}
          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>Passengers</Text>
            <View style={styles.passengerControl}>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => setPassengers(Math.max(1, passengers - 1))}
              >
                <Text style={styles.controlButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.passengerCount}>{passengers}</Text>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => setPassengers(Math.min(8, passengers + 1))}
              >
                <Text style={styles.controlButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Round Trip Toggle */}
          {(tripType === 'airport' || tripType === 'outstation') && (
            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Round Trip</Text>
              <TouchableOpacity
                style={[styles.toggleButton, isRoundTrip && styles.toggleActive]}
                onPress={() => setIsRoundTrip(!isRoundTrip)}
              >
                <Text style={[styles.toggleText, isRoundTrip && styles.toggleTextActive]}>
                  {isRoundTrip ? 'Yes' : 'No'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Duration for Rental */}
          {tripType === 'rental' && (
            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Duration (hours)</Text>
              <TextInput
                style={styles.durationInput}
                placeholder="4"
                value={duration}
                onChangeText={setDuration}
                keyboardType="numeric"
              />
            </View>
          )}
        </View>

        {/* Estimated Fare */}
        {estimatedFare && (
          <View style={styles.fareSection}>
            <View style={styles.fareContainer}>
              <Text style={styles.fareLabel}>Estimated Fare</Text>
              <Text style={styles.fareAmount}>₹{estimatedFare}</Text>
            </View>
            <Text style={styles.fareNote}>
              *Final fare may vary based on actual distance and time
            </Text>
          </View>
        )}

        {/* Book Trip Button */}
        <TouchableOpacity style={styles.bookButton} onPress={bookTrip}>
          <Text style={styles.bookButtonText}>
            {getTripTypeIcon(tripType)} Book {tripType.charAt(0).toUpperCase() + tripType.slice(1)} Trip
          </Text>
        </TouchableOpacity>

        {/* Map Preview */}
        {userLocation && (
          <View style={styles.mapSection}>
            <Text style={styles.sectionTitle}>Location Preview</Text>
            <MapView
              style={styles.map}
              region={{
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
            >
              <Marker
                coordinate={userLocation}
                title="Your Location"
                pinColor="blue"
              />
            </MapView>
          </View>
        )}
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
  header: {
    backgroundColor: '#3B82F6',
    padding: 20,
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E5E7EB',
  },
  section: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  tripTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tripTypeButton: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedTripType: {
    backgroundColor: '#EBF4FF',
    borderColor: '#3B82F6',
  },
  tripTypeIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  tripTypeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  tripTypeDesc: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addButtonText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '500',
  },
  destinationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  destinationInput: {
    flex: 1,
  },
  removeButton: {
    padding: 8,
  },
  vehicleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vehicleButton: {
    flex: 1,
    minWidth: '22%',
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedVehicle: {
    backgroundColor: '#EBF4FF',
    borderColor: '#3B82F6',
  },
  vehicleIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  vehicleLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
  },
  vehiclePrice: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 2,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  optionLabel: {
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '500',
  },
  passengerControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  controlButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  passengerCount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    minWidth: 20,
    textAlign: 'center',
  },
  toggleButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  toggleActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  toggleText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '500',
  },
  toggleTextActive: {
    color: 'white',
  },
  durationInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 8,
    width: 80,
    textAlign: 'center',
    fontSize: 16,
  },
  fareSection: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
  },
  fareContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fareLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  fareAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10B981',
  },
  fareNote: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  bookButton: {
    backgroundColor: '#10B981',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
  },
  bookButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  mapSection: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
  },
  map: {
    height: 200,
    borderRadius: 8,
    marginTop: 8,
  },
});

export default TripPlannerScreen;
