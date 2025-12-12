import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import AIService from './AIService';
import Toast from 'react-native-toast-message';

const SmartBooking = ({ 
  pickup, 
  destination, 
  onBookingUpdate,
  userProfile = {},
  currentLocation 
}) => {
  const [smartSuggestions, setSmartSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pricingInfo, setPricingInfo] = useState(null);
  const [etaInfo, setEtaInfo] = useState(null);

  useEffect(() => {
    if (pickup && destination) {
      generateSmartSuggestions();
    }
  }, [pickup, destination]);

  const generateSmartSuggestions = async () => {
    setIsLoading(true);
    
    try {
      const currentTime = new Date();
      
      // Get vehicle recommendations
      const vehicleRecommendations = AIService.recommendVehicle(
        10, // mock distance
        1,  // passengers
        'sunny', // weather
        userProfile.budget || 'medium'
      );

      // Get route optimization
      const routeOptions = AIService.optimizeRoute(pickup, destination, 'normal');

      // Get pricing prediction
      const pricing = AIService.predictPricing(
        { pickup, destination },
        currentTime,
        'normal'
      );
      setPricingInfo(pricing);

      // Get ETA calculation
      const eta = AIService.calculateSmartETA(
        pickup,
        destination,
        'auto',
        currentTime
      );
      setEtaInfo(eta);

      // Get personalized suggestions
      const personalizedSuggestions = AIService.getPersonalizedSuggestions(
        userProfile,
        { pickup, destination, time: currentTime }
      );

      // Combine all suggestions
      const allSuggestions = [
        ...vehicleRecommendations.slice(0, 2).map(rec => ({
          id: `vehicle_${rec.vehicle}`,
          type: 'vehicle_recommendation',
          title: `🚗 Recommended: ${rec.vehicle.toUpperCase()}`,
          description: rec.reason,
          confidence: rec.confidence,
          action: () => handleVehicleRecommendation(rec.vehicle),
        })),
        ...routeOptions.slice(0, 1).map(route => ({
          id: `route_${route.type}`,
          type: 'route_optimization',
          title: `🗺️ ${route.type.replace('_', ' ').toUpperCase()}`,
          description: route.description,
          confidence: route.confidence,
          action: () => handleRouteOptimization(route),
        })),
        ...personalizedSuggestions.slice(0, 2),
      ];

      setSmartSuggestions(allSuggestions);
      
    } catch (error) {
      console.error('Smart suggestions error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVehicleRecommendation = (vehicleType) => {
    onBookingUpdate && onBookingUpdate({ vehicleType });
    Toast.show({
      type: 'success',
      text1: 'Vehicle Updated',
      text2: `Switched to ${vehicleType} as recommended by AI`,
    });
  };

  const handleRouteOptimization = (route) => {
    Toast.show({
      type: 'info',
      text1: 'Route Optimized',
      text2: route.description,
    });
  };

  const handlePricingOptimization = () => {
    if (pricingInfo?.prediction === 'decreasing') {
      Toast.show({
        type: 'info',
        text1: 'Price Alert',
        text2: 'Prices are expected to decrease. Consider waiting 10-15 minutes.',
      });
    } else if (pricingInfo?.prediction === 'increasing') {
      Toast.show({
        type: 'warning',
        text1: 'Price Alert',
        text2: 'Prices are increasing. Book now to save money!',
      });
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return '#10B981'; // Green
    if (confidence >= 0.6) return '#F59E0B'; // Yellow
    return '#EF4444'; // Red
  };

  if (!pickup || !destination) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🧠 Smart Booking Insights</Text>
        {isLoading && <ActivityIndicator size="small" color="#3B82F6" />}
      </View>

      {/* Pricing Information */}
      {pricingInfo && (
        <View style={styles.pricingCard}>
          <View style={styles.pricingHeader}>
            <Text style={styles.pricingTitle}>💰 Fare Analysis</Text>
            <TouchableOpacity onPress={handlePricingOptimization}>
              <Text style={styles.pricingOptimize}>Optimize</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.pricingContent}>
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Base Fare:</Text>
              <Text style={styles.pricingValue}>₹{pricingInfo.baseFare}</Text>
            </View>
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Final Fare:</Text>
              <Text style={[styles.pricingValue, styles.finalFare]}>
                ₹{pricingInfo.finalFare}
              </Text>
            </View>
            <View style={styles.pricingFactors}>
              {pricingInfo.factors.map((factor, index) => (
                <Text key={index} style={styles.pricingFactor}>
                  • {factor}
                </Text>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* ETA Information */}
      {etaInfo && (
        <View style={styles.etaCard}>
          <Text style={styles.etaTitle}>⏱️ Estimated Time</Text>
          <View style={styles.etaContent}>
            <Text style={styles.etaTime}>{etaInfo.estimatedMinutes} mins</Text>
            <View style={styles.etaConfidence}>
              <Text style={styles.etaConfidenceText}>
                {Math.round(etaInfo.confidence * 100)}% confident
              </Text>
            </View>
          </View>
          {etaInfo.factors.length > 0 && (
            <View style={styles.etaFactors}>
              {etaInfo.factors.map((factor, index) => (
                <Text key={index} style={styles.etaFactor}>
                  • {factor}
                </Text>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Smart Suggestions */}
      {smartSuggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsTitle}>💡 Smart Suggestions</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {smartSuggestions.map((suggestion) => (
              <TouchableOpacity
                key={suggestion.id}
                style={styles.suggestionCard}
                onPress={suggestion.action}
              >
                <View style={styles.suggestionHeader}>
                  <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
                  {suggestion.confidence && (
                    <View 
                      style={[
                        styles.confidenceBadge,
                        { backgroundColor: getConfidenceColor(suggestion.confidence) }
                      ]}
                    >
                      <Text style={styles.confidenceText}>
                        {Math.round(suggestion.confidence * 100)}%
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.suggestionDescription}>
                  {suggestion.description}
                </Text>
                <Text style={styles.suggestionAction}>Tap to apply</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    marginBottom: 8,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  
  // Pricing styles
  pricingCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  pricingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pricingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#166534',
  },
  pricingOptimize: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500',
  },
  pricingContent: {
    gap: 4,
  },
  pricingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pricingLabel: {
    fontSize: 14,
    color: '#374151',
  },
  pricingValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  finalFare: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#15803D',
  },
  pricingFactors: {
    marginTop: 8,
  },
  pricingFactor: {
    fontSize: 12,
    color: '#6B7280',
  },

  // ETA styles
  etaCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  etaTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E40AF',
    marginBottom: 8,
  },
  etaContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  etaTime: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E40AF',
  },
  etaConfidence: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  etaConfidenceText: {
    fontSize: 12,
    color: '#1E40AF',
    fontWeight: '500',
  },
  etaFactors: {
    marginTop: 8,
  },
  etaFactor: {
    fontSize: 12,
    color: '#6B7280',
  },

  // Suggestions styles
  suggestionsContainer: {
    marginTop: 8,
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  suggestionCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
    width: 200,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  suggestionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  suggestionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  confidenceBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  confidenceText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  suggestionDescription: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
    marginBottom: 8,
  },
  suggestionAction: {
    fontSize: 11,
    color: '#3B82F6',
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default SmartBooking;
