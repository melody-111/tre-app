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

const RentalBookingScreen = () => {
  const navigation = useNavigation();
  const [pickup, setPickup] = useState('');
  const [selectedPackage, setSelectedPackage] = useState('4hr');
  const [vehicleType, setVehicleType] = useState('sedan');
  const [startTime, setStartTime] = useState(new Date());
  const [stops, setStops] = useState(['']);
  const [estimatedFare, setEstimatedFare] = useState(null);

  const rentalPackages = [
    {
      id: '4hr',
      name: '4 Hours',
      duration: 4,
      distance: '40 km',
      price: 600,
      description: 'Perfect for city shopping or meetings',
      popular: false
    },
    {
      id: '8hr',
      name: '8 Hours',
      duration: 8,
      distance: '80 km',
      price: 1100,
      description: 'Full day outings and business trips',
      popular: true
    },
    {
      id: '12hr',
      name: '12 Hours',
      duration: 12,
      distance: '120 km',
      price: 1500,
      description: 'Extended day trips and events',
      popular: false
    },
    {
      id: '24hr',
      name: '24 Hours',
      duration: 24,
      distance: '200 km',
      price: 2500,
      description: 'Full day with overnight stay',
      popular: false
    }
  ];

  const vehicleTypes = [
    {
      id: 'sedan',
      name: 'Sedan',
      icon: '🚗',
      capacity: 4,
      description: 'Comfortable AC sedan',
      multiplier: 1.0
    },
    {
      id: 'suv',
      name: 'SUV',
      icon: '🚙',
      capacity: 6,
      description: 'Spacious SUV',
      multiplier: 1.4
    },
    {
      id: 'luxury',
      name: 'Luxury',
      icon: '🏎️',
      capacity: 4,
      description: 'Premium luxury car',
      multiplier: 2.0
    }
  ];

  useEffect(() => {
    calculateFare();
  }, [selectedPackage, vehicleType]);

  const calculateFare = () => {
    const selectedPkg = rentalPackages.find(pkg => pkg.id === selectedPackage);
    const selectedVehicle = vehicleTypes.find(v => v.id === vehicleType);
    
    if (selectedPkg && selectedVehicle) {
      const baseFare = selectedPkg.price;
      const finalFare = Math.round(baseFare * selectedVehicle.multiplier);
      
      setEstimatedFare({
        base: baseFare,
        vehicle: selectedVehicle.multiplier,
        total: finalFare,
        package: selectedPkg
      });
    }
  };

  const addStop = () => {
    if (stops.length < 5) {
      setStops([...stops, '']);
    } else {
      Toast.show({
        type: 'error',
        text1: 'Maximum Stops Reached',
        text2: 'You can add up to 5 stops only',
      });
    }
  };

  const removeStop = (index) => {
    if (stops.length > 1) {
      const newStops = stops.filter((_, i) => i !== index);
      setStops(newStops);
    }
  };

  const updateStop = (index, value) => {
    const newStops = [...stops];
    newStops[index] = value;
    setStops(newStops);
  };

  const bookRental = () => {
    if (!pickup) {
      Toast.show({
        type: 'error',
        text1: 'Missing Information',
        text2: 'Please enter pickup location',
      });
      return;
    }

    const rentalData = {
      type: 'rental',
      pickup,
      stops: stops.filter(stop => stop.trim() !== ''),
      package: selectedPackage,
      vehicleType,
      startTime,
      estimatedFare,
      timestamp: new Date().toISOString(),
    };

    Alert.alert(
      'Rental Booked!',
      `Your ${estimatedFare?.package?.name} rental has been booked for ₹${estimatedFare?.total}`,
      [
        {
          text: 'Track Ride',
          onPress: () => navigation.navigate('ActiveTrips')
        },
        {
          text: 'OK',
          style: 'default'
        }
      ]
    );

    console.log('Rental booked:', rentalData);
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
          <Text style={styles.title}>Rental Booking</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Rental Packages */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose Package</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {rentalPackages.map((pkg) => (
              <TouchableOpacity
                key={pkg.id}
                style={[
                  styles.packageCard,
                  selectedPackage === pkg.id && styles.selectedPackage
                ]}
                onPress={() => setSelectedPackage(pkg.id)}
              >
                {pkg.popular && (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularText}>POPULAR</Text>
                  </View>
                )}
                
                <Text style={styles.packageName}>{pkg.name}</Text>
                <Text style={styles.packageDistance}>{pkg.distance} included</Text>
                <Text style={styles.packagePrice}>₹{pkg.price}</Text>
                <Text style={styles.packageDescription}>{pkg.description}</Text>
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

        {/* Multiple Stops */}
        <View style={styles.section}>
          <View style={styles.stopsHeader}>
            <Text style={styles.sectionTitle}>Stops ({stops.length}/5)</Text>
            <TouchableOpacity style={styles.addStopButton} onPress={addStop}>
              <Text style={styles.addStopText}>+ Add Stop</Text>
            </TouchableOpacity>
          </View>
          
          {stops.map((stop, index) => (
            <View key={index} style={styles.stopContainer}>
              <View style={styles.stopNumber}>
                <Text style={styles.stopNumberText}>{index + 1}</Text>
              </View>
              <View style={styles.stopInput}>
                <LocationAutocomplete
                  placeholder={`Stop ${index + 1} (optional)`}
                  value={stop}
                  onLocationSelect={(location) => updateStop(index, location.description)}
                />
              </View>
              {stops.length > 1 && (
                <TouchableOpacity 
                  style={styles.removeStopButton}
                  onPress={() => removeStop(index)}
                >
                  <Text style={styles.removeStopText}>×</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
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
                <Text style={styles.vehicleDescription}>{vehicle.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Fare Breakdown */}
        {estimatedFare && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fare Breakdown</Text>
            <View style={styles.fareCard}>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Package ({estimatedFare.package.name})</Text>
                <Text style={styles.fareValue}>₹{estimatedFare.base}</Text>
              </View>
              
              {estimatedFare.vehicle > 1 && (
                <View style={styles.fareRow}>
                  <Text style={styles.fareLabel}>Vehicle upgrade</Text>
                  <Text style={styles.fareValue}>
                    +₹{estimatedFare.total - estimatedFare.base}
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
                  • Includes {estimatedFare.package.distance} distance
                </Text>
                <Text style={styles.fareNoteText}>
                  • Extra distance: ₹12/km
                </Text>
                <Text style={styles.fareNoteText}>
                  • Waiting charges: ₹2/min after 5 min
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Book Button */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.bookButton} onPress={bookRental}>
            <Text style={styles.bookButtonText}>
              Book Rental - ₹{estimatedFare?.total || 0}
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
  packageCard: {
    width: 160,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  selectedPackage: {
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
  packageName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  packageDistance: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  packagePrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 8,
  },
  packageDescription: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 14,
  },
  stopsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addStopButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  addStopText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  stopContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stopNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stopNumberText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stopInput: {
    flex: 1,
  },
  removeStopButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  removeStopText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  vehicleGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  vehicleCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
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
  },
  vehicleName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  vehicleCapacity: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  vehicleDescription: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
  },
  fareCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 16,
  },
  fareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  fareLabel: {
    fontSize: 14,
    color: '#374151',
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

export default RentalBookingScreen;
