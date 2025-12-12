import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LocationAutocomplete from '../../components/LocationAutocomplete';
import Toast from 'react-native-toast-message';

const TripBookingScreen = () => {
  const navigation = useNavigation();
  const [pickup, setPickup] = useState('');
  const [destinations, setDestinations] = useState(['']);
  const [vehicleType, setVehicleType] = useState('sedan');
  const [tripDuration, setTripDuration] = useState('4hr');
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [routeOptimized, setRouteOptimized] = useState(false);

  const vehicleTypes = [
    {
      id: 'sedan',
      name: 'Sedan',
      icon: '🚗',
      capacity: 4,
      baseRate: 15,
      description: 'Comfortable for city trips',
      features: ['AC', 'Music System', '4 Seats']
    },
    {
      id: 'suv',
      name: 'SUV',
      icon: '🚙',
      capacity: 6,
      baseRate: 20,
      description: 'Spacious for group trips',
      features: ['AC', 'Extra Space', '6 Seats']
    },
    {
      id: 'luxury',
      name: 'Luxury',
      icon: '🏎️',
      capacity: 4,
      baseRate: 30,
      description: 'Premium experience',
      features: ['Premium AC', 'Leather Seats', 'Premium Sound']
    }
  ];

  const durationOptions = [
    { id: '4hr', name: '4 Hours', hours: 4, price: 600 },
    { id: '8hr', name: '8 Hours', hours: 8, price: 1000 },
    { id: '12hr', name: '12 Hours', hours: 12, price: 1400 },
    { id: 'full_day', name: 'Full Day', hours: 24, price: 2000 }
  ];

  useEffect(() => {
    if (pickup && destinations.some(dest => dest.trim() !== '')) {
      calculateFare();
    }
  }, [pickup, destinations, vehicleType, tripDuration]);

  const calculateFare = () => {
    const validDestinations = destinations.filter(dest => dest.trim() !== '');
    const selectedVehicle = vehicleTypes.find(v => v.id === vehicleType);
    const selectedDuration = durationOptions.find(d => d.id === tripDuration);
    
    if (selectedVehicle && selectedDuration && validDestinations.length > 0) {
      // Mock distance calculation for multi-destination trip
      const avgDistancePerDestination = 15; // km
      const totalDistance = validDestinations.length * avgDistancePerDestination;
      
      const baseFare = selectedDuration.price;
      const vehicleMultiplier = selectedVehicle.baseRate / 15; // Normalize to sedan rate
      const destinationCharges = validDestinations.length * 50; // Extra charge per destination
      const optimizationDiscount = routeOptimized ? 100 : 0;
      
      const subtotal = Math.round(baseFare * vehicleMultiplier) + destinationCharges;
      const total = subtotal - optimizationDiscount;
      
      setEstimatedFare({
        destinations: validDestinations.length,
        totalDistance,
        baseFare: Math.round(baseFare * vehicleMultiplier),
        destinationCharges,
        optimizationDiscount,
        subtotal,
        total,
        vehicle: selectedVehicle,
        duration: selectedDuration
      });
    }
  };

  const addDestination = () => {
    if (destinations.length < 5) {
      setDestinations([...destinations, '']);
    } else {
      Toast.show({
        type: 'error',
        text1: 'Maximum Destinations Reached',
        text2: 'You can add up to 5 destinations only',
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

  const optimizeRoute = () => {
    if (destinations.filter(dest => dest.trim() !== '').length < 2) {
      Toast.show({
        type: 'error',
        text1: 'Insufficient Destinations',
        text2: 'Add at least 2 destinations to optimize route',
      });
      return;
    }

    setRouteOptimized(true);
    Toast.show({
      type: 'success',
      text1: 'Route Optimized!',
      text2: 'AI has optimized your route to save time and money',
    });
  };

  const bookTrip = () => {
    const validDestinations = destinations.filter(dest => dest.trim() !== '');
    
    if (!pickup) {
      Toast.show({
        type: 'error',
        text1: 'Missing Information',
        text2: 'Please enter pickup location',
      });
      return;
    }

    if (validDestinations.length === 0) {
      Toast.show({
        type: 'error',
        text1: 'Missing Information',
        text2: 'Please add at least one destination',
      });
      return;
    }

    const tripData = {
      type: 'trip',
      pickup,
      destinations: validDestinations,
      vehicleType,
      tripDuration,
      routeOptimized,
      estimatedFare,
      timestamp: new Date().toISOString(),
    };

    Alert.alert(
      'Multi-Destination Trip Booked!',
      `Your ${estimatedFare?.duration?.name} trip with ${validDestinations.length} destinations has been booked for ₹${estimatedFare?.total}`,
      [
        {
          text: 'Track Trip',
          onPress: () => navigation.navigate('ActiveTrips')
        },
        {
          text: 'OK',
          style: 'default'
        }
      ]
    );

    console.log('Trip booked:', tripData);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Multi-Destination Trip</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Trip Duration */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip Duration</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {durationOptions.map((duration) => (
              <TouchableOpacity
                key={duration.id}
                style={[
                  styles.durationCard,
                  tripDuration === duration.id && styles.selectedDuration
                ]}
                onPress={() => setTripDuration(duration.id)}
              >
                <Text style={styles.durationName}>{duration.name}</Text>
                <Text style={styles.durationPrice}>₹{duration.price}</Text>
                <Text style={styles.durationDescription}>
                  {duration.hours} hours included
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Pickup Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pickup Location</Text>
          <LocationAutocomplete
            placeholder="Enter pickup location"
            value={pickup}
            onLocationSelect={(location) => setPickup(location.description)}
          />
        </View>

        {/* Destinations */}
        <View style={styles.section}>
          <View style={styles.destinationsHeader}>
            <Text style={styles.sectionTitle}>
              Destinations ({destinations.filter(d => d.trim() !== '').length}/5)
            </Text>
            <View style={styles.destinationActions}>
              <TouchableOpacity style={styles.optimizeButton} onPress={optimizeRoute}>
                <Text style={styles.optimizeButtonText}>
                  {routeOptimized ? '✓ Optimized' : '🧠 Optimize Route'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addDestinationButton} onPress={addDestination}>
                <Text style={styles.addDestinationText}>+ Add</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {destinations.map((destination, index) => (
            <View key={index} style={styles.destinationContainer}>
              <View style={styles.destinationNumber}>
                <Text style={styles.destinationNumberText}>{index + 1}</Text>
              </View>
              <View style={styles.destinationInput}>
                <LocationAutocomplete
                  placeholder={`Destination ${index + 1}`}
                  value={destination}
                  onLocationSelect={(location) => updateDestination(index, location.description)}
                />
              </View>
              {destinations.length > 1 && (
                <TouchableOpacity 
                  style={styles.removeDestinationButton}
                  onPress={() => removeDestination(index)}
                >
                  <Text style={styles.removeDestinationText}>×</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}

          {routeOptimized && (
            <View style={styles.optimizedRoute}>
              <Text style={styles.optimizedRouteTitle}>🎯 Route Optimized!</Text>
              <Text style={styles.optimizedRouteDescription}>
                AI has reordered your destinations for the most efficient route, saving you time and money.
              </Text>
            </View>
          )}
        </View>

        {/* Vehicle Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Vehicle</Text>
          <View style={styles.vehicleGrid}>
            {vehicleTypes.map((vehicle) => (
              <TouchableOpacity
                key={vehicle.id}
                style={[
                  styles.vehicleCard,
                  vehicleType === vehicle.id && styles.selectedVehicle
                ]}
                onPress={() => setVehicleType(vehicle.id)}
              >
                <Text style={styles.vehicleIcon}>{vehicle.icon}</Text>
                <Text style={styles.vehicleName}>{vehicle.name}</Text>
                <Text style={styles.vehicleCapacity}>{vehicle.capacity} seats</Text>
                <Text style={styles.vehicleRate}>₹{vehicle.baseRate}/km</Text>
                <Text style={styles.vehicleDescription}>{vehicle.description}</Text>
                
                <View style={styles.vehicleFeatures}>
                  {vehicle.features.map((feature, index) => (
                    <Text key={index} style={styles.vehicleFeature}>
                      • {feature}
                    </Text>
                  ))}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Fare Breakdown */}
        {estimatedFare && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fare Breakdown</Text>
            <View style={styles.fareCard}>
              <View style={styles.fareHeader}>
                <Text style={styles.fareTitle}>
                  {estimatedFare.vehicle.name} • {estimatedFare.duration.name}
                </Text>
                <Text style={styles.fareSubtitle}>
                  {estimatedFare.destinations} destinations • ~{estimatedFare.totalDistance} km
                </Text>
              </View>
              
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>
                  Base package ({estimatedFare.duration.name})
                </Text>
                <Text style={styles.fareValue}>₹{estimatedFare.baseFare}</Text>
              </View>
              
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>
                  Multiple destinations ({estimatedFare.destinations} × ₹50)
                </Text>
                <Text style={styles.fareValue}>₹{estimatedFare.destinationCharges}</Text>
              </View>
              
              {estimatedFare.optimizationDiscount > 0 && (
                <View style={styles.fareRow}>
                  <Text style={[styles.fareLabel, styles.discountLabel]}>
                    Route optimization discount
                  </Text>
                  <Text style={[styles.fareValue, styles.discountValue]}>
                    -₹{estimatedFare.optimizationDiscount}
                  </Text>
                </View>
              )}
              
              <View style={styles.fareDivider} />
              <View style={styles.fareRow}>
                <Text style={styles.fareTotalLabel}>Total Amount</Text>
                <Text style={styles.fareTotalValue}>₹{estimatedFare.total}</Text>
              </View>
              
              <View style={styles.fareNote}>
                <Text style={styles.fareNoteText}>
                  • Includes {estimatedFare.duration.hours} hours of service
                </Text>
                <Text style={styles.fareNoteText}>
                  • Extra time: ₹{estimatedFare.vehicle.baseRate * 2}/hour
                </Text>
                <Text style={styles.fareNoteText}>
                  • Waiting charges: ₹2/min after 5 min at each stop
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Trip Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip Features</Text>
          <View style={styles.featuresContainer}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🗺️</Text>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Smart Route Planning</Text>
                <Text style={styles.featureDescription}>
                  AI optimizes your route for minimum travel time
                </Text>
              </View>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>⏱️</Text>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Flexible Timing</Text>
                <Text style={styles.featureDescription}>
                  Spend as much time as you want at each destination
                </Text>
              </View>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📱</Text>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Real-time Tracking</Text>
                <Text style={styles.featureDescription}>
                  Track your trip progress and share with family
                </Text>
              </View>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🎯</Text>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Multiple Stops</Text>
                <Text style={styles.featureDescription}>
                  Visit up to 5 destinations in a single trip
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Book Button */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.bookButton} onPress={bookTrip}>
            <Text style={styles.bookButtonText}>
              Book Multi-Destination Trip - ₹{estimatedFare?.total || 0}
            </Text>
          </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 20,
    color: '#374151',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  placeholder: {
    width: 40,
  },
  section: {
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
  durationCard: {
    width: 120,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedDuration: {
    borderColor: '#3B82F6',
    backgroundColor: '#EBF4FF',
  },
  durationName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  durationPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 4,
  },
  durationDescription: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
  },
  destinationsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  destinationActions: {
    flexDirection: 'row',
    gap: 8,
  },
  optimizeButton: {
    backgroundColor: routeOptimized => routeOptimized ? '#10B981' : '#8B5CF6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  optimizeButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  addDestinationButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  addDestinationText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  destinationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  destinationNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  destinationNumberText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  destinationInput: {
    flex: 1,
  },
  removeDestinationButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  removeDestinationText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  optimizedRoute: {
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  optimizedRouteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#065F46',
    marginBottom: 4,
  },
  optimizedRouteDescription: {
    fontSize: 14,
    color: '#047857',
    lineHeight: 20,
  },
  vehicleGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  vehicleCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 2,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedVehicle: {
    borderColor: '#3B82F6',
    backgroundColor: '#EBF4FF',
  },
  vehicleIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  vehicleName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  vehicleCapacity: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 2,
  },
  vehicleRate: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 4,
  },
  vehicleDescription: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 6,
  },
  vehicleFeatures: {
    alignItems: 'flex-start',
  },
  vehicleFeature: {
    fontSize: 9,
    color: '#6B7280',
    marginBottom: 1,
  },
  fareCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 16,
  },
  fareHeader: {
    marginBottom: 12,
  },
  fareTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  fareSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  fareLabel: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  fareValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  discountLabel: {
    color: '#059669',
  },
  discountValue: {
    color: '#059669',
  },
  fareDivider: {
    height: 1,
    backgroundColor: '#D1D5DB',
    marginVertical: 8,
  },
  fareTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  fareTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#059669',
  },
  fareNote: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#D1D5DB',
  },
  fareNoteText: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  featuresContainer: {
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 12,
    marginTop: 2,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  bookButton: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  bookButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default TripBookingScreen;
