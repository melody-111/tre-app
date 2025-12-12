import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

const RideTypeSelector = ({ selectedType, onTypeSelect, userSubscription = 'basic' }) => {
  const rideTypes = [
    {
      id: 'ride',
      name: 'Ride',
      subtitle: 'Local',
      icon: '🚗',
      description: 'Quick city rides with instant booking',
      features: ['Voice booking', 'Real-time tracking', 'Multiple vehicle options'],
      basePrice: '₹8/km',
      estimatedTime: '5-10 min',
      available: true,
      subscriptionRequired: false,
      color: '#3B82F6'
    },
    {
      id: 'rental',
      name: 'Rental',
      subtitle: 'Hourly',
      icon: '⏰',
      description: 'Time-based booking with multiple stops',
      features: ['Hourly packages', 'Multiple stops', 'Wait time included'],
      basePrice: '₹150/hr',
      estimatedTime: '10-15 min',
      available: true,
      subscriptionRequired: false,
      color: '#10B981'
    },
    {
      id: 'outstation',
      name: 'Outstation',
      subtitle: 'Inter-city',
      icon: '🛣️',
      description: 'Long distance with round trip options',
      features: ['Round trip available', 'Driver allowance included', 'Flexible timing'],
      basePrice: '₹12/km',
      estimatedTime: '20-30 min',
      available: true,
      subscriptionRequired: false,
      color: '#8B5CF6'
    },
    {
      id: 'airport',
      name: 'Airport',
      subtitle: 'Transfer',
      icon: '✈️',
      description: 'Fixed ₹450 pricing with premium vehicles',
      features: ['Fixed pricing', 'Flight tracking', 'Premium vehicles'],
      basePrice: '₹450',
      estimatedTime: '15-20 min',
      available: true,
      subscriptionRequired: false,
      color: '#0EA5E9'
    },
    {
      id: 'railway',
      name: 'Railway',
      subtitle: 'Station',
      icon: '🚂',
      description: 'Fixed ₹180 pricing for quick booking',
      features: ['Fixed pricing', 'Platform access', 'Quick booking'],
      basePrice: '₹180',
      estimatedTime: '10-15 min',
      available: true,
      subscriptionRequired: false,
      color: '#059669'
    },
    {
      id: 'trip',
      name: 'Trip',
      subtitle: 'Multi-destination',
      icon: '🗺️',
      description: 'Up to 5 stops with route optimization',
      features: ['Up to 5 stops', 'Route optimization', 'Flexible scheduling'],
      basePrice: '₹10/km',
      estimatedTime: '15-25 min',
      available: userSubscription !== 'basic',
      subscriptionRequired: true,
      color: '#DC2626'
    },
    {
      id: 'subscription',
      name: 'Subscription',
      subtitle: 'Premium Mode',
      icon: '👑',
      description: 'Premium member exclusive benefits',
      features: ['Priority booking', 'Exclusive discounts', 'Premium support'],
      basePrice: 'Discounted',
      estimatedTime: '5-10 min',
      available: userSubscription !== 'basic',
      subscriptionRequired: true,
      color: '#F59E0B'
    },
    {
      id: 'parcel',
      name: 'Parcel',
      subtitle: 'Delivery',
      icon: '📦',
      description: 'Package delivery with driver bidding system',
      features: ['Driver bidding', 'Real-time tracking', 'Proof of delivery', 'Multiple sizes'],
      basePrice: '₹30-500',
      estimatedTime: '10-30 min',
      available: true,
      subscriptionRequired: false,
      color: '#EC4899'
    }
  ];

  const getSubscriptionBadge = (type) => {
    if (!type.subscriptionRequired) return null;
    
    return (
      <View style={styles.subscriptionBadge}>
        <Text style={styles.subscriptionBadgeText}>PREMIUM</Text>
      </View>
    );
  };

  const getAvailabilityStatus = (type) => {
    if (!type.available) {
      return (
        <View style={styles.unavailableBadge}>
          <Text style={styles.unavailableBadgeText}>UPGRADE REQUIRED</Text>
        </View>
      );
    }
    return null;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose Ride Type</Text>
      <Text style={styles.subtitle}>Select the perfect ride for your journey</Text>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {rideTypes.map((type) => (
          <TouchableOpacity
            key={type.id}
            style={[
              styles.rideTypeCard,
              selectedType === type.id && styles.selectedCard,
              !type.available && styles.disabledCard,
              { borderLeftColor: type.color }
            ]}
            onPress={() => type.available && onTypeSelect(type)}
            disabled={!type.available}
          >
            {getSubscriptionBadge(type)}
            {getAvailabilityStatus(type)}
            
            <View style={styles.cardHeader}>
              <Text style={styles.rideIcon}>{type.icon}</Text>
              <View style={styles.rideInfo}>
                <Text style={[styles.rideName, !type.available && styles.disabledText]}>
                  {type.name}
                </Text>
                <Text style={[styles.rideSubtitle, !type.available && styles.disabledText]}>
                  {type.subtitle}
                </Text>
              </View>
            </View>

            <Text style={[styles.rideDescription, !type.available && styles.disabledText]}>
              {type.description}
            </Text>

            <View style={styles.rideDetails}>
              <View style={styles.priceContainer}>
                <Text style={[styles.priceLabel, !type.available && styles.disabledText]}>
                  Starting from
                </Text>
                <Text style={[styles.price, !type.available && styles.disabledText]}>
                  {type.basePrice}
                </Text>
              </View>
              
              <View style={styles.timeContainer}>
                <Text style={[styles.timeLabel, !type.available && styles.disabledText]}>
                  ETA
                </Text>
                <Text style={[styles.time, !type.available && styles.disabledText]}>
                  {type.estimatedTime}
                </Text>
              </View>
            </View>

            <View style={styles.featuresContainer}>
              <Text style={[styles.featuresTitle, !type.available && styles.disabledText]}>
                Features:
              </Text>
              {type.features.map((feature, index) => (
                <Text key={index} style={[styles.feature, !type.available && styles.disabledText]}>
                  • {feature}
                </Text>
              ))}
            </View>

            {selectedType === type.id && (
              <View style={[styles.selectedIndicator, { backgroundColor: type.color }]}>
                <Text style={styles.selectedText}>✓ Selected</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  rideTypeCard: {
    width: width * 0.8,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginRight: 16,
    borderLeftWidth: 4,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    position: 'relative',
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: '#3B82F6',
    elevation: 8,
    shadowOpacity: 0.2,
  },
  disabledCard: {
    opacity: 0.6,
    backgroundColor: '#F9FAFB',
  },
  subscriptionBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  subscriptionBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  unavailableBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  unavailableBadgeText: {
    color: 'white',
    fontSize: 9,
    fontWeight: 'bold',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  rideIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  rideInfo: {
    flex: 1,
  },
  rideName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  rideSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  rideDescription: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 16,
  },
  rideDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },
  priceContainer: {
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#059669',
  },
  timeContainer: {
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  time: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  featuresContainer: {
    marginBottom: 16,
  },
  featuresTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  feature: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  selectedIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 8,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    alignItems: 'center',
  },
  selectedText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  disabledText: {
    color: '#9CA3AF',
  },
});

export default RideTypeSelector;
