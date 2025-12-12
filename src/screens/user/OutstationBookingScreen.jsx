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

const OutstationBookingScreen = () => {
  const navigation = useNavigation();
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [tripType, setTripType] = useState('one_way');
  const [departureDate, setDepartureDate] = useState(new Date());
  const [returnDate, setReturnDate] = useState(new Date());
  const [vehicleType, setVehicleType] = useState('sedan');
  const [estimatedFare, setEstimatedFare] = useState(null);

  const tripTypes = [
    {
      id: 'one_way',
      name: 'One Way',
      icon: '➡️',
      description: 'Single journey to destination',
      multiplier: 1.0
    },
    {
      id: 'round_trip',
      name: 'Round Trip',
      icon: '🔄',
      description: 'Return journey included',
      multiplier: 1.8,
      popular: true
    }
  ];

  const vehicleTypes = [
    {
      id: 'sedan',
      name: 'Sedan',
      icon: '🚗',
      capacity: 4,
      luggage: 2,
      baseRate: 12,
      description: 'Comfortable AC sedan',
      features: ['AC', 'Music System', 'Comfortable Seats']
    },
    {
      id: 'suv',
      name: 'SUV',
      icon: '🚙',
      capacity: 6,
      luggage: 4,
      baseRate: 16,
      description: 'Spacious SUV for families',
      features: ['AC', 'Extra Space', 'Family Friendly']
    },
    {
      id: 'luxury',
      name: 'Luxury',
      icon: '🏎️',
      capacity: 4,
      luggage: 3,
      baseRate: 25,
      description: 'Premium luxury experience',
      features: ['Premium AC', 'Leather Seats', 'Premium Sound']
    },
    {
      id: 'tempo',
      name: 'Tempo Traveller',
      icon: '🚐',
      capacity: 12,
      luggage: 8,
      baseRate: 20,
      description: 'Large group travel',
      features: ['AC', 'Group Travel', 'Extra Luggage']
    }
  ];

  useEffect(() => {
    if (pickup && destination) {
      calculateFare();
    }
  }, [pickup, destination, tripType, vehicleType]);

  const calculateFare = () => {
    // Mock distance calculation (in real app, use Google Maps API)
    const mockDistance = Math.random() * 200 + 100; // 100-300 km
    const selectedTrip = tripTypes.find(t => t.id === tripType);
    const selectedVehicle = vehicleTypes.find(v => v.id === vehicleType);
    
    if (selectedTrip && selectedVehicle) {
      const baseFare = mockDistance * selectedVehicle.baseRate;
      const tripMultiplier = selectedTrip.multiplier;
      const driverAllowance = tripType === 'round_trip' ? 500 : 300;
      const tollCharges = Math.round(mockDistance * 0.5); // Estimated tolls
      
      const subtotal = Math.round(baseFare * tripMultiplier);
      const total = subtotal + driverAllowance + tollCharges;
      
      setEstimatedFare({
        distance: mockDistance.toFixed(0),
        baseFare: Math.round(baseFare),
        tripMultiplier,
        subtotal,
        driverAllowance,
        tollCharges,
        total,
        vehicle: selectedVehicle,
        trip: selectedTrip
      });
    }
  };

  const bookOutstation = () => {
    if (!pickup || !destination) {
      Toast.show({
        type: 'error',
        text1: 'Missing Information',
        text2: 'Please enter pickup and destination',
      });
      return;
    }

    const outstationData = {
      type: 'outstation',
      pickup,
      destination,
      tripType,
      departureDate,
      returnDate: tripType === 'round_trip' ? returnDate : null,
      vehicleType,
      estimatedFare,
      timestamp: new Date().toISOString(),
    };

    Alert.alert(
      'Outstation Trip Booked!',
      `Your ${estimatedFare?.trip?.name} trip has been booked for ₹${estimatedFare?.total}`,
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

    console.log('Outstation booked:', outstationData);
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
          <Text style={styles.title}>Outstation Booking</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Trip Type Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trip Type</Text>
          <View style={styles.tripTypeContainer}>
            {tripTypes.map((trip) => (
              <TouchableOpacity
                key={trip.id}
                style={[
                  styles.tripTypeCard,
                  tripType === trip.id && styles.selectedTripType
                ]}
                onPress={() => setTripType(trip.id)}
              >
                {trip.popular && (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularText}>POPULAR</Text>
                  </View>
                )}
                
                <Text style={styles.tripTypeIcon}>{trip.icon}</Text>
                <Text style={styles.tripTypeName}>{trip.name}</Text>
                <Text style={styles.tripTypeDescription}>{trip.description}</Text>
                
                {tripType === trip.id && (
                  <View style={styles.selectedIndicator}>
                    <Text style={styles.selectedText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Locations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Journey Details</Text>
          
          <View style={styles.locationContainer}>
            <View style={[styles.locationDot, {backgroundColor: '#10B981'}]} />
            <View style={styles.locationInput}>
              <Text style={styles.locationLabel}>From (Pickup)</Text>
              <LocationAutocomplete
                placeholder="Enter pickup city"
                value={pickup}
                onLocationSelect={(location) => setPickup(location.description)}
              />
            </View>
          </View>

          <View style={styles.locationContainer}>
            <View style={[styles.locationDot, {backgroundColor: '#EF4444'}]} />
            <View style={styles.locationInput}>
              <Text style={styles.locationLabel}>To (Destination)</Text>
              <LocationAutocomplete
                placeholder="Enter destination city"
                value={destination}
                onLocationSelect={(location) => setDestination(location.description)}
              />
            </View>
          </View>
        </View>

        {/* Vehicle Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Vehicle</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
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
                <Text style={styles.vehicleCapacity}>
                  {vehicle.capacity} seats • {vehicle.luggage} bags
                </Text>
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
          </ScrollView>
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Travel Dates</Text>
          
          <View style={styles.dateContainer}>
            <View style={styles.dateCard}>
              <Text style={styles.dateLabel}>Departure</Text>
              <Text style={styles.dateValue}>
                {departureDate.toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric'
                })}
              </Text>
              <TouchableOpacity style={styles.changeDateButton}>
                <Text style={styles.changeDateText}>Change</Text>
              </TouchableOpacity>
            </View>
            
            {tripType === 'round_trip' && (
              <View style={styles.dateCard}>
                <Text style={styles.dateLabel}>Return</Text>
                <Text style={styles.dateValue}>
                  {returnDate.toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  })}
                </Text>
                <TouchableOpacity style={styles.changeDateButton}>
                  <Text style={styles.changeDateText}>Change</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Fare Breakdown */}
        {estimatedFare && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fare Breakdown</Text>
            <View style={styles.fareCard}>
              <View style={styles.fareHeader}>
                <Text style={styles.fareTitle}>
                  {estimatedFare.vehicle.name} • {estimatedFare.trip.name}
                </Text>
                <Text style={styles.fareDistance}>
                  ~{estimatedFare.distance} km
                </Text>
              </View>
              
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>
                  Base fare ({estimatedFare.distance} km × ₹{estimatedFare.vehicle.baseRate})
                </Text>
                <Text style={styles.fareValue}>₹{estimatedFare.baseFare}</Text>
              </View>
              
              {estimatedFare.tripMultiplier > 1 && (
                <View style={styles.fareRow}>
                  <Text style={styles.fareLabel}>Round trip charges</Text>
                  <Text style={styles.fareValue}>
                    ₹{estimatedFare.subtotal - estimatedFare.baseFare}
                  </Text>
                </View>
              )}
              
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Driver allowance</Text>
                <Text style={styles.fareValue}>₹{estimatedFare.driverAllowance}</Text>
              </View>
              
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Toll charges (estimated)</Text>
                <Text style={styles.fareValue}>₹{estimatedFare.tollCharges}</Text>
              </View>
              
              <View style={styles.fareDivider} />
              <View style={styles.fareRow}>
                <Text style={styles.fareTotalLabel}>Total Amount</Text>
                <Text style={styles.fareTotalValue}>₹{estimatedFare.total}</Text>
              </View>
              
              <View style={styles.fareNote}>
                <Text style={styles.fareNoteText}>
                  • Driver allowance includes food & accommodation
                </Text>
                <Text style={styles.fareNoteText}>
                  • Actual toll charges will be added to final bill
                </Text>
                <Text style={styles.fareNoteText}>
                  • Waiting charges: ₹2/min after 5 min
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Important Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Important Notes</Text>
          <View style={styles.notesContainer}>
            <Text style={styles.noteItem}>🕐 Driver will reach pickup location 15 minutes before departure</Text>
            <Text style={styles.noteItem}>🛣️ Route may change based on traffic and road conditions</Text>
            <Text style={styles.noteItem}>⛽ Fuel charges included in the fare</Text>
            <Text style={styles.noteItem}>📞 24/7 customer support during your journey</Text>
            <Text style={styles.noteItem}>🚫 Free cancellation up to 6 hours before departure</Text>
          </View>
        </View>

        {/* Book Button */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.bookButton} onPress={bookOutstation}>
            <Text style={styles.bookButtonText}>
              Book Outstation Trip - ₹{estimatedFare?.total || 0}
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
  tripTypeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  tripTypeCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  selectedTripType: {
    borderColor: '#3B82F6',
    backgroundColor: '#EBF4FF',
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    right: 8,
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  tripTypeIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  tripTypeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  tripTypeDescription: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  locationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  locationInput: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  vehicleCard: {
    width: 200,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedVehicle: {
    borderColor: '#3B82F6',
    backgroundColor: '#EBF4FF',
  },
  vehicleIcon: {
    fontSize: 32,
    marginBottom: 8,
    textAlign: 'center',
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 4,
  },
  vehicleCapacity: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 4,
  },
  vehicleRate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#059669',
    textAlign: 'center',
    marginBottom: 8,
  },
  vehicleDescription: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  vehicleFeatures: {
    alignItems: 'flex-start',
  },
  vehicleFeature: {
    fontSize: 10,
    color: '#6B7280',
    marginBottom: 2,
  },
  dateContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  dateCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  dateLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  changeDateButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  changeDateText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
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
  fareDistance: {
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
  notesContainer: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
  },
  noteItem: {
    fontSize: 14,
    color: '#92400E',
    marginBottom: 8,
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

export default OutstationBookingScreen;
