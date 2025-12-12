import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';

const SubscriptionScreen = () => {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const subscriptionPlans = [
    {
      id: 'basic',
      name: 'TRE Basic',
      price: 299,
      duration: 'Monthly',
      color: '#3B82F6',
      features: [
        'Unlimited Ride bookings',
        '10% discount on all rides',
        'Priority customer support',
        'Basic ride types: Auto, Bike, Cab',
        'Airport & Railway transfers',
        'SOS emergency support',
      ],
      rideTypes: ['ride', 'airport', 'railway'],
      vehicleTypes: ['auto', 'bike', 'cab'],
      discount: 10,
    },
    {
      id: 'premium',
      name: 'TRE Premium',
      price: 599,
      duration: 'Monthly',
      color: '#10B981',
      popular: true,
      features: [
        'All Basic features included',
        '20% discount on all rides',
        'Premium vehicles: Sedan, Prime',
        'Rental services (hourly booking)',
        'Outstation trips',
        '24/7 priority support',
        'Free cancellation (3 times/month)',
        'Referral bonus: ₹100',
      ],
      rideTypes: ['ride', 'rental', 'outstation', 'airport', 'railway'],
      vehicleTypes: ['auto', 'bike', 'cab', 'sedan', 'prime'],
      discount: 20,
    },
    {
      id: 'luxury',
      name: 'TRE Luxury',
      price: 999,
      duration: 'Monthly',
      color: '#8B5CF6',
      features: [
        'All Premium features included',
        '30% discount on all rides',
        'Luxury vehicles: Luxury, Traveller',
        'Mini Bus for group trips',
        'Trip planning with multiple stops',
        'Dedicated relationship manager',
        'Free cancellation (unlimited)',
        'Airport lounge access vouchers',
        'Referral bonus: ₹200',
      ],
      rideTypes: ['ride', 'rental', 'outstation', 'airport', 'railway', 'trip'],
      vehicleTypes: ['auto', 'bike', 'cab', 'sedan', 'prime', 'luxury', 'mini_bus', 'traveller'],
      discount: 30,
    },
    {
      id: 'corporate',
      name: 'TRE Corporate',
      price: 1999,
      duration: 'Monthly',
      color: '#EF4444',
      features: [
        'All Luxury features included',
        '40% discount on all rides',
        'Corporate billing & invoicing',
        'Multiple user accounts',
        'Advanced trip analytics',
        'Custom vehicle requirements',
        'Dedicated fleet management',
        'API access for integration',
        'Priority booking guarantee',
        'Referral bonus: ₹500',
      ],
      rideTypes: ['ride', 'rental', 'outstation', 'airport', 'railway', 'trip', 'subscription'],
      vehicleTypes: ['auto', 'bike', 'cab', 'sedan', 'prime', 'luxury', 'mini_bus', 'traveller'],
      discount: 40,
    },
  ];

  useEffect(() => {
    loadCurrentSubscription();
  }, []);

  const loadCurrentSubscription = async () => {
    try {
      const subscription = await AsyncStorage.getItem('currentSubscription');
      if (subscription) {
        setCurrentSubscription(JSON.parse(subscription));
      }
    } catch (error) {
      console.error('Error loading subscription:', error);
    }
  };

  const getRideTypeIcon = (type) => {
    switch (type) {
      case 'ride': return '🚗';
      case 'rental': return '⏰';
      case 'outstation': return '🌆';
      case 'airport': return '✈️';
      case 'railway': return '🚂';
      case 'trip': return '🗺️';
      case 'subscription': return '💎';
      default: return '🚗';
    }
  };

  const getVehicleTypeIcon = (type) => {
    switch (type) {
      case 'auto': return '🛺';
      case 'bike': return '🏍️';
      case 'cab': return '🚗';
      case 'sedan': return '🚙';
      case 'prime': return '🚘';
      case 'luxury': return '🏎️';
      case 'mini_bus': return '🚐';
      case 'traveller': return '🚌';
      default: return '🚗';
    }
  };

  const subscribeToPlan = async (plan) => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/subscriptions/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          planId: plan.id,
          planName: plan.name,
          price: plan.price,
          duration: plan.duration,
          features: plan.features,
          rideTypes: plan.rideTypes,
          vehicleTypes: plan.vehicleTypes,
          discount: plan.discount,
        }),
      });

      if (response.ok) {
        const subscriptionData = {
          ...plan,
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
          status: 'active',
        };

        await AsyncStorage.setItem('currentSubscription', JSON.stringify(subscriptionData));
        setCurrentSubscription(subscriptionData);
        setShowPlanModal(false);

        Toast.show({
          type: 'success',
          text1: 'Subscription Activated! 🎉',
          text2: `Welcome to ${plan.name}! Enjoy ${plan.discount}% discount on all rides.`,
        });
      } else {
        throw new Error('Subscription failed');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      Toast.show({
        type: 'error',
        text1: 'Subscription Failed',
        text2: 'Please try again or contact support',
      });
    } finally {
      setLoading(false);
    }
  };

  const cancelSubscription = () => {
    Alert.alert(
      'Cancel Subscription',
      'Are you sure you want to cancel your subscription? You will lose all benefits.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('currentSubscription');
              setCurrentSubscription(null);
              Toast.show({
                type: 'info',
                text1: 'Subscription Cancelled',
                text2: 'Your subscription has been cancelled',
              });
            } catch (error) {
              console.error('Cancel subscription error:', error);
            }
          },
        },
      ]
    );
  };

  const renderPlanCard = (plan) => (
    <View key={plan.id} style={[styles.planCard, { borderColor: plan.color }]}>
      {plan.popular && (
        <View style={[styles.popularBadge, { backgroundColor: plan.color }]}>
          <Text style={styles.popularText}>MOST POPULAR</Text>
        </View>
      )}
      
      <View style={styles.planHeader}>
        <Text style={[styles.planName, { color: plan.color }]}>{plan.name}</Text>
        <View style={styles.priceContainer}>
          <Text style={styles.currency}>₹</Text>
          <Text style={[styles.price, { color: plan.color }]}>{plan.price}</Text>
          <Text style={styles.duration}>/{plan.duration}</Text>
        </View>
      </View>

      <View style={styles.featuresContainer}>
        <Text style={styles.featuresTitle}>Features:</Text>
        {plan.features.map((feature, index) => (
          <View key={index} style={styles.featureRow}>
            <Icon name="check-circle" size={16} color={plan.color} />
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>

      <View style={styles.rideTypesContainer}>
        <Text style={styles.sectionTitle}>Ride Types:</Text>
        <View style={styles.typeGrid}>
          {plan.rideTypes.map((type, index) => (
            <View key={index} style={styles.typeItem}>
              <Text style={styles.typeIcon}>{getRideTypeIcon(type)}</Text>
              <Text style={styles.typeText}>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.vehicleTypesContainer}>
        <Text style={styles.sectionTitle}>Vehicle Types:</Text>
        <View style={styles.typeGrid}>
          {plan.vehicleTypes.map((type, index) => (
            <View key={index} style={styles.typeItem}>
              <Text style={styles.typeIcon}>{getVehicleTypeIcon(type)}</Text>
              <Text style={styles.typeText}>
                {type.replace('_', ' ').charAt(0).toUpperCase() + type.replace('_', ' ').slice(1)}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.subscribeButton, { backgroundColor: plan.color }]}
        onPress={() => {
          setSelectedPlan(plan);
          setShowPlanModal(true);
        }}
        disabled={currentSubscription?.id === plan.id}
      >
        <Text style={styles.subscribeButtonText}>
          {currentSubscription?.id === plan.id ? 'Current Plan' : 'Subscribe Now'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderCurrentSubscription = () => {
    if (!currentSubscription) return null;

    const daysLeft = Math.ceil((new Date(currentSubscription.endDate) - new Date()) / (1000 * 60 * 60 * 24));

    return (
      <View style={[styles.currentSubscriptionCard, { borderColor: currentSubscription.color }]}>
        <View style={styles.currentSubscriptionHeader}>
          <Text style={styles.currentSubscriptionTitle}>Current Subscription</Text>
          <TouchableOpacity onPress={cancelSubscription} style={styles.cancelButton}>
            <Icon name="cancel" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
        
        <Text style={[styles.currentPlanName, { color: currentSubscription.color }]}>
          {currentSubscription.name}
        </Text>
        
        <View style={styles.subscriptionInfo}>
          <Text style={styles.subscriptionInfoText}>
            💎 {currentSubscription.discount}% discount on all rides
          </Text>
          <Text style={styles.subscriptionInfoText}>
            📅 {daysLeft} days remaining
          </Text>
          <Text style={styles.subscriptionInfoText}>
            🚗 Access to {currentSubscription.vehicleTypes.length} vehicle types
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>TRE Subscriptions</Text>
        <Text style={styles.headerSubtitle}>Choose your perfect ride plan</Text>
      </View>

      <ScrollView style={styles.scrollView}>
        {renderCurrentSubscription()}

        <View style={styles.plansContainer}>
          <Text style={styles.plansTitle}>Available Plans</Text>
          {subscriptionPlans.map(renderPlanCard)}
        </View>

        <View style={styles.benefitsContainer}>
          <Text style={styles.benefitsTitle}>Why Subscribe to TRE?</Text>
          <View style={styles.benefitsList}>
            <View style={styles.benefitItem}>
              <Icon name="savings" size={24} color="#10B981" />
              <Text style={styles.benefitText}>Save up to 40% on every ride</Text>
            </View>
            <View style={styles.benefitItem}>
              <Icon name="priority-high" size={24} color="#3B82F6" />
              <Text style={styles.benefitText}>Priority booking & support</Text>
            </View>
            <View style={styles.benefitItem}>
              <Icon name="cancel" size={24} color="#F59E0B" />
              <Text style={styles.benefitText}>Free cancellations</Text>
            </View>
            <View style={styles.benefitItem}>
              <Icon name="card-giftcard" size={24} color="#8B5CF6" />
              <Text style={styles.benefitText}>Exclusive rewards & referrals</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Subscription Confirmation Modal */}
      <Modal
        visible={showPlanModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPlanModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Confirm Subscription</Text>
            
            {selectedPlan && (
              <>
                <Text style={[styles.modalPlanName, { color: selectedPlan.color }]}>
                  {selectedPlan.name}
                </Text>
                <Text style={styles.modalPrice}>₹{selectedPlan.price}/{selectedPlan.duration}</Text>
                
                <View style={styles.modalFeatures}>
                  <Text style={styles.modalFeaturesTitle}>You'll get:</Text>
                  <Text style={styles.modalFeatureText}>• {selectedPlan.discount}% discount on all rides</Text>
                  <Text style={styles.modalFeatureText}>• Access to {selectedPlan.rideTypes.length} ride types</Text>
                  <Text style={styles.modalFeatureText}>• {selectedPlan.vehicleTypes.length} vehicle options</Text>
                  <Text style={styles.modalFeatureText}>• Priority customer support</Text>
                </View>

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.modalCancelButton}
                    onPress={() => setShowPlanModal(false)}
                  >
                    <Text style={styles.modalCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.modalConfirmButton, { backgroundColor: selectedPlan.color }]}
                    onPress={() => subscribeToPlan(selectedPlan)}
                    disabled={loading}
                  >
                    <Text style={styles.modalConfirmText}>
                      {loading ? 'Processing...' : 'Subscribe'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#1F2937',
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
    color: '#D1D5DB',
  },
  scrollView: {
    flex: 1,
  },
  currentSubscriptionCard: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    elevation: 4,
  },
  currentSubscriptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  currentSubscriptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  cancelButton: {
    padding: 4,
  },
  currentPlanName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  subscriptionInfo: {
    gap: 4,
  },
  subscriptionInfoText: {
    fontSize: 14,
    color: '#6B7280',
  },
  plansContainer: {
    padding: 16,
  },
  plansTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  planCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 2,
    elevation: 4,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    left: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  planHeader: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  planName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  currency: {
    fontSize: 18,
    color: '#6B7280',
  },
  price: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  duration: {
    fontSize: 16,
    color: '#6B7280',
  },
  featuresContainer: {
    marginBottom: 20,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  rideTypesContainer: {
    marginBottom: 20,
  },
  vehicleTypesContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeItem: {
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 60,
  },
  typeIcon: {
    fontSize: 16,
    marginBottom: 2,
  },
  typeText: {
    fontSize: 10,
    color: '#374151',
    textAlign: 'center',
  },
  subscribeButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  subscribeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  benefitsContainer: {
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  benefitsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  benefitsList: {
    gap: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  benefitText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalPlanName: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalPrice: {
    fontSize: 18,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalFeatures: {
    marginBottom: 24,
  },
  modalFeaturesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  modalFeatureText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  modalConfirmButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalConfirmText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SubscriptionScreen;
