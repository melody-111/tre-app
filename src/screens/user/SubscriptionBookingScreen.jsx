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

const SubscriptionBookingScreen = () => {
  const navigation = useNavigation();
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [vehicleType, setVehicleType] = useState('sedan');
  const [userSubscription, setUserSubscription] = useState('premium'); // Mock user subscription
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [priorityBooking, setPriorityBooking] = useState(false);

  const subscriptionPlans = {
    basic: {
      name: 'TRE Basic',
      discount: 10,
      color: '#6B7280',
      features: ['10% discount', 'Basic ride types', '3 vehicle types']
    },
    premium: {
      name: 'TRE Premium',
      discount: 20,
      color: '#3B82F6',
      features: ['20% discount', '5 ride types', '5 vehicle types', 'Priority booking']
    },
    luxury: {
      name: 'TRE Luxury',
      discount: 30,
      color: '#8B5CF6',
      features: ['30% discount', '6 ride types', '8 vehicle types', 'Luxury vehicles', 'Premium support']
    },
    corporate: {
      name: 'TRE Corporate',
      discount: 40,
      color: '#F59E0B',
      features: ['40% discount', 'All features', 'API access', 'Dedicated support', 'Custom billing']
    }
  };

  const vehicleTypes = [
    {
      id: 'auto',
      name: 'Auto',
      icon: '🛺',
      baseRate: 8,
      available: ['basic', 'premium', 'luxury', 'corporate']
    },
    {
      id: 'bike',
      name: 'Bike',
      icon: '🏍️',
      baseRate: 5,
      available: ['basic', 'premium', 'luxury', 'corporate']
    },
    {
      id: 'sedan',
      name: 'Sedan',
      icon: '🚗',
      baseRate: 12,
      available: ['basic', 'premium', 'luxury', 'corporate']
    },
    {
      id: 'prime',
      name: 'Prime',
      icon: '🚘',
      baseRate: 15,
      available: ['premium', 'luxury', 'corporate']
    },
    {
      id: 'suv',
      name: 'SUV',
      icon: '🚙',
      baseRate: 18,
      available: ['luxury', 'corporate']
    },
    {
      id: 'luxury',
      name: 'Luxury',
      icon: '🏎️',
      baseRate: 25,
      available: ['luxury', 'corporate']
    },
    {
      id: 'mini_bus',
      name: 'Mini Bus',
      icon: '🚐',
      baseRate: 20,
      available: ['luxury', 'corporate']
    },
    {
      id: 'traveller',
      name: 'Traveller',
      icon: '🚌',
      baseRate: 30,
      available: ['luxury', 'corporate']
    }
  ];

  const subscriptionBenefits = [
    {
      icon: '⚡',
      title: 'Priority Booking',
      description: 'Skip the queue with instant driver assignment'
    },
    {
      icon: '💰',
      title: 'Exclusive Discounts',
      description: `${subscriptionPlans[userSubscription]?.discount}% off on every ride`
    },
    {
      icon: '🎯',
      title: 'Premium Vehicles',
      description: 'Access to luxury and premium vehicle categories'
    },
    {
      icon: '📞',
      title: 'Dedicated Support',
      description: '24/7 priority customer support'
    },
    {
      icon: '🎁',
      title: 'Special Offers',
      description: 'Exclusive deals and seasonal promotions'
    },
    {
      icon: '📊',
      title: 'Ride Analytics',
      description: 'Detailed insights and monthly reports'
    }
  ];

  useEffect(() => {
    if (pickup && destination) {
      calculateFare();
    }
  }, [pickup, destination, vehicleType, priorityBooking]);

  const calculateFare = () => {
    const selectedVehicle = vehicleTypes.find(v => v.id === vehicleType);
    const currentPlan = subscriptionPlans[userSubscription];
    
    if (selectedVehicle && currentPlan) {
      // Mock distance calculation
      const mockDistance = Math.random() * 15 + 5; // 5-20 km
      const baseFare = mockDistance * selectedVehicle.baseRate;
      const discount = (baseFare * currentPlan.discount) / 100;
      const priorityCharge = priorityBooking ? 50 : 0;
      const finalFare = baseFare - discount + priorityCharge;
      
      setEstimatedFare({
        distance: mockDistance.toFixed(1),
        baseFare: Math.round(baseFare),
        discount: Math.round(discount),
        priorityCharge,
        finalFare: Math.round(finalFare),
        savings: Math.round(discount),
        vehicle: selectedVehicle,
        plan: currentPlan
      });
    }
  };

  const getAvailableVehicles = () => {
    return vehicleTypes.filter(vehicle => 
      vehicle.available.includes(userSubscription)
    );
  };

  const bookSubscriptionRide = () => {
    if (!pickup || !destination) {
      Toast.show({
        type: 'error',
        text1: 'Missing Information',
        text2: 'Please enter pickup and destination',
      });
      return;
    }

    const rideData = {
      type: 'subscription',
      pickup,
      destination,
      vehicleType,
      subscription: userSubscription,
      priorityBooking,
      estimatedFare,
      timestamp: new Date().toISOString(),
    };

    Alert.alert(
      'Subscription Ride Booked!',
      `Your ${estimatedFare?.plan?.name} ride has been booked for ₹${estimatedFare?.finalFare} (Saved ₹${estimatedFare?.savings})`,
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

    console.log('Subscription ride booked:', rideData);
  };

  const currentPlan = subscriptionPlans[userSubscription];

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
          <Text style={styles.title}>Subscription Booking</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Subscription Status */}
        <View style={styles.section}>
          <View style={[styles.subscriptionCard, { borderLeftColor: currentPlan.color }]}>
            <View style={styles.subscriptionHeader}>
              <View>
                <Text style={styles.subscriptionTitle}>👑 {currentPlan.name}</Text>
                <Text style={styles.subscriptionDiscount}>
                  {currentPlan.discount}% discount on all rides
                </Text>
              </View>
              <TouchableOpacity 
                style={[styles.upgradeButton, { backgroundColor: currentPlan.color }]}
                onPress={() => navigation.navigate('Subscription')}
              >
                <Text style={styles.upgradeButtonText}>Manage</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.subscriptionFeatures}>
              {currentPlan.features.map((feature, index) => (
                <Text key={index} style={styles.subscriptionFeature}>
                  ✓ {feature}
                </Text>
              ))}
            </View>
          </View>
        </View>

        {/* Priority Booking Toggle */}
        <View style={styles.section}>
          <View style={styles.priorityContainer}>
            <View style={styles.priorityInfo}>
              <Text style={styles.priorityTitle}>⚡ Priority Booking</Text>
              <Text style={styles.priorityDescription}>
                Get instant driver assignment (+₹50)
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.priorityToggle, priorityBooking && styles.priorityToggleActive]}
              onPress={() => setPriorityBooking(!priorityBooking)}
            >
              <View style={[styles.priorityToggleCircle, priorityBooking && styles.priorityToggleCircleActive]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Locations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Journey Details</Text>
          
          <View style={styles.locationContainer}>
            <View style={[styles.locationDot, { backgroundColor: '#10B981' }]} />
            <View style={styles.locationInput}>
              <Text style={styles.locationLabel}>Pickup Location</Text>
              <LocationAutocomplete
                placeholder="Enter pickup location"
                value={pickup}
                onLocationSelect={(location) => setPickup(location.description)}
              />
            </View>
          </View>

          <View style={styles.locationContainer}>
            <View style={[styles.locationDot, { backgroundColor: '#EF4444' }]} />
            <View style={styles.locationInput}>
              <Text style={styles.locationLabel}>Destination</Text>
              <LocationAutocomplete
                placeholder="Where to?"
                value={destination}
                onLocationSelect={(location) => setDestination(location.description)}
              />
            </View>
          </View>
        </View>

        {/* Vehicle Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available Vehicles</Text>
          <Text style={styles.sectionSubtitle}>
            Vehicles available with your {currentPlan.name} plan
          </Text>
          
          <View style={styles.vehicleGrid}>
            {getAvailableVehicles().map((vehicle) => (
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
                <Text style={styles.vehicleRate}>₹{vehicle.baseRate}/km</Text>
                
                {vehicleType === vehicle.id && (
                  <View style={styles.selectedIndicator}>
                    <Text style={styles.selectedText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Subscription Benefits */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Subscription Benefits</Text>
          <View style={styles.benefitsGrid}>
            {subscriptionBenefits.map((benefit, index) => (
              <View key={index} style={styles.benefitCard}>
                <Text style={styles.benefitIcon}>{benefit.icon}</Text>
                <Text style={styles.benefitTitle}>{benefit.title}</Text>
                <Text style={styles.benefitDescription}>{benefit.description}</Text>
              </View>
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
                  {estimatedFare.vehicle.name} • {estimatedFare.plan.name}
                </Text>
                <Text style={styles.fareDistance}>~{estimatedFare.distance} km</Text>
              </View>
              
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Base fare</Text>
                <Text style={styles.fareValue}>₹{estimatedFare.baseFare}</Text>
              </View>
              
              <View style={styles.fareRow}>
                <Text style={[styles.fareLabel, styles.discountLabel]}>
                  Subscription discount ({estimatedFare.plan.discount}%)
                </Text>
                <Text style={[styles.fareValue, styles.discountValue]}>
                  -₹{estimatedFare.discount}
                </Text>
              </View>
              
              {estimatedFare.priorityCharge > 0 && (
                <View style={styles.fareRow}>
                  <Text style={styles.fareLabel}>Priority booking</Text>
                  <Text style={styles.fareValue}>+₹{estimatedFare.priorityCharge}</Text>
                </View>
              )}
              
              <View style={styles.fareDivider} />
              <View style={styles.fareRow}>
                <Text style={styles.fareTotalLabel}>Final Amount</Text>
                <Text style={styles.fareTotalValue}>₹{estimatedFare.finalFare}</Text>
              </View>
              
              <View style={styles.savingsHighlight}>
                <Text style={styles.savingsText}>
                  🎉 You saved ₹{estimatedFare.savings} with your subscription!
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Book Button */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={[styles.bookButton, { backgroundColor: currentPlan.color }]} 
            onPress={bookSubscriptionRide}
          >
            <Text style={styles.bookButtonText}>
              Book with {currentPlan.name} - ₹{estimatedFare?.finalFare || 0}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.upgradePrompt}
            onPress={() => navigation.navigate('Subscription')}
          >
            <Text style={styles.upgradePromptText}>
              Want better discounts? Upgrade your plan →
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
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    marginTop: -8,
  },
  subscriptionCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
  },
  subscriptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  subscriptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  subscriptionDiscount: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '600',
  },
  upgradeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  upgradeButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  subscriptionFeatures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  subscriptionFeature: {
    fontSize: 12,
    color: '#374151',
    backgroundColor: 'white',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
  },
  priorityInfo: {
    flex: 1,
  },
  priorityTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#92400E',
    marginBottom: 4,
  },
  priorityDescription: {
    fontSize: 14,
    color: '#A16207',
  },
  priorityToggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#D1D5DB',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  priorityToggleActive: {
    backgroundColor: '#F59E0B',
  },
  priorityToggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'white',
    alignSelf: 'flex-start',
  },
  priorityToggleCircleActive: {
    alignSelf: 'flex-end',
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
  vehicleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vehicleCard: {
    width: '23%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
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
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  vehicleRate: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  benefitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  benefitCard: {
    width: '48%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  benefitIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  benefitTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 4,
  },
  benefitDescription: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 14,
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
  savingsHighlight: {
    backgroundColor: '#ECFDF5',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    alignItems: 'center',
  },
  savingsText: {
    fontSize: 14,
    color: '#047857',
    fontWeight: '600',
  },
  bookButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  bookButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  upgradePrompt: {
    alignItems: 'center',
    padding: 12,
  },
  upgradePromptText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500',
  },
});

export default SubscriptionBookingScreen;
