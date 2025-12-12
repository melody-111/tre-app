import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');

const AIAssistant = ({ 
  pickup, 
  destination, 
  currentTime, 
  userLocation,
  onSuggestionSelect 
}) => {
  const [suggestions, setSuggestions] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    generateAISuggestions();
  }, [pickup, destination, currentTime]);

  useEffect(() => {
    if (suggestions.length > 0) {
      setIsVisible(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [suggestions]);

  const generateAISuggestions = () => {
    const aiSuggestions = [];
    const hour = new Date().getHours();
    const day = new Date().getDay(); // 0 = Sunday, 6 = Saturday

    // Time-based suggestions
    if (hour >= 6 && hour <= 9) {
      aiSuggestions.push({
        id: 'morning_rush',
        type: 'time_based',
        title: '🌅 Morning Rush Hour',
        description: 'Traffic is heavy. Consider booking a bike or metro route.',
        action: 'suggest_bike',
        priority: 'high',
      });
    } else if (hour >= 17 && hour <= 20) {
      aiSuggestions.push({
        id: 'evening_rush',
        type: 'time_based',
        title: '🌆 Evening Rush Hour',
        description: 'Heavy traffic expected. Book early or try shared rides.',
        action: 'suggest_shared',
        priority: 'high',
      });
    } else if (hour >= 22 || hour <= 5) {
      aiSuggestions.push({
        id: 'night_safety',
        type: 'safety',
        title: '🌙 Night Travel Safety',
        description: 'For safety, consider premium vehicles with verified drivers.',
        action: 'suggest_premium',
        priority: 'medium',
      });
    }

    // Weekend suggestions
    if (day === 0 || day === 6) {
      aiSuggestions.push({
        id: 'weekend_leisure',
        type: 'leisure',
        title: '🎉 Weekend Special',
        description: 'Enjoy 20% off on luxury rides this weekend!',
        action: 'suggest_luxury',
        priority: 'low',
      });
    }

    // Destination-based suggestions
    if (destination) {
      const destLower = destination.toLowerCase();
      
      if (destLower.includes('airport')) {
        aiSuggestions.push({
          id: 'airport_special',
          type: 'destination',
          title: '✈️ Airport Transfer',
          description: 'Fixed ₹450 rate. Book 30 mins early for flight schedules.',
          action: 'book_airport',
          priority: 'high',
        });
      } else if (destLower.includes('railway') || destLower.includes('station')) {
        aiSuggestions.push({
          id: 'railway_special',
          type: 'destination',
          title: '🚂 Railway Station',
          description: 'Fixed ₹180 rate. Allow extra time for platform access.',
          action: 'book_railway',
          priority: 'medium',
        });
      } else if (destLower.includes('hospital')) {
        aiSuggestions.push({
          id: 'hospital_emergency',
          type: 'emergency',
          title: '🏥 Hospital Emergency',
          description: 'Priority booking available. Fastest route selected.',
          action: 'emergency_booking',
          priority: 'high',
        });
      } else if (destLower.includes('mall') || destLower.includes('shopping')) {
        aiSuggestions.push({
          id: 'shopping_suggestion',
          type: 'leisure',
          title: '🛍️ Shopping Trip',
          description: 'Consider return booking for shopping trips.',
          action: 'suggest_return',
          priority: 'low',
        });
      }
    }

    // Weather-based suggestions (mock data)
    const weatherConditions = ['sunny', 'rainy', 'cloudy'][Math.floor(Math.random() * 3)];
    if (weatherConditions === 'rainy') {
      aiSuggestions.push({
        id: 'weather_rain',
        type: 'weather',
        title: '🌧️ Rainy Weather Alert',
        description: 'Roads may be slippery. Consider covered vehicles.',
        action: 'suggest_covered',
        priority: 'medium',
      });
    }

    // Distance-based suggestions
    if (pickup && destination) {
      // Mock distance calculation
      const estimatedDistance = Math.random() * 20 + 2; // 2-22 km
      
      if (estimatedDistance > 15) {
        aiSuggestions.push({
          id: 'long_distance',
          type: 'distance',
          title: '🛣️ Long Distance Trip',
          description: 'Consider outstation booking for better rates.',
          action: 'suggest_outstation',
          priority: 'medium',
        });
      } else if (estimatedDistance < 3) {
        aiSuggestions.push({
          id: 'short_distance',
          type: 'distance',
          title: '🚶‍♂️ Short Distance',
          description: 'Walking or bike might be faster and eco-friendly.',
          action: 'suggest_bike_walk',
          priority: 'low',
        });
      }
    }

    // Smart route suggestions
    aiSuggestions.push({
      id: 'smart_route',
      type: 'route',
      title: '🧠 AI Route Optimization',
      description: 'I found a faster route avoiding traffic jams.',
      action: 'optimize_route',
      priority: 'medium',
    });

    // Cost optimization
    aiSuggestions.push({
      id: 'cost_optimization',
      type: 'cost',
      title: '💰 Cost Saver',
      description: 'Shared rides available - save up to 40% on this route.',
      action: 'suggest_shared_ride',
      priority: 'medium',
    });

    setSuggestions(aiSuggestions.slice(0, 4)); // Show max 4 suggestions
  };

  const handleSuggestionPress = (suggestion) => {
    switch (suggestion.action) {
      case 'suggest_bike':
        onSuggestionSelect && onSuggestionSelect({ vehicleType: 'bike' });
        break;
      case 'suggest_premium':
        onSuggestionSelect && onSuggestionSelect({ vehicleType: 'prime' });
        break;
      case 'suggest_luxury':
        onSuggestionSelect && onSuggestionSelect({ vehicleType: 'luxury' });
        break;
      case 'book_airport':
        onSuggestionSelect && onSuggestionSelect({ 
          destination: 'Airport', 
          vehicleType: 'sedan',
          estimatedFare: 450 
        });
        break;
      case 'book_railway':
        onSuggestionSelect && onSuggestionSelect({ 
          destination: 'Railway Station', 
          vehicleType: 'auto',
          estimatedFare: 180 
        });
        break;
      case 'emergency_booking':
        onSuggestionSelect && onSuggestionSelect({ 
          vehicleType: 'sedan',
          priority: 'emergency' 
        });
        break;
      case 'suggest_return':
        Toast.show({
          type: 'info',
          text1: 'Return Booking',
          text2: 'Would you like to book a return trip?',
        });
        break;
      case 'suggest_outstation':
        Toast.show({
          type: 'info',
          text1: 'Outstation Booking',
          text2: 'Switching to outstation mode for better rates.',
        });
        break;
      case 'optimize_route':
        Toast.show({
          type: 'success',
          text1: 'Route Optimized',
          text2: 'AI has selected the fastest route for you.',
        });
        break;
      case 'suggest_shared_ride':
        Toast.show({
          type: 'info',
          text1: 'Shared Ride Available',
          text2: 'Save money with shared rides on this route.',
        });
        break;
      default:
        Toast.show({
          type: 'info',
          text1: 'AI Suggestion',
          text2: suggestion.description,
        });
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return '#6B7280';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'time_based': return '⏰';
      case 'safety': return '🛡️';
      case 'leisure': return '🎉';
      case 'destination': return '📍';
      case 'emergency': return '🚨';
      case 'weather': return '🌤️';
      case 'distance': return '📏';
      case 'route': return '🗺️';
      case 'cost': return '💰';
      default: return '🤖';
    }
  };

  if (!isVisible || suggestions.length === 0) {
    return null;
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🤖 AI Assistant</Text>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={() => setIsVisible(false)}
        >
          <Text style={styles.closeButtonText}>×</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.suggestionsScroll}
      >
        {suggestions.map((suggestion) => (
          <TouchableOpacity
            key={suggestion.id}
            style={[
              styles.suggestionCard,
              { borderLeftColor: getPriorityColor(suggestion.priority) }
            ]}
            onPress={() => handleSuggestionPress(suggestion)}
          >
            <View style={styles.suggestionHeader}>
              <Text style={styles.suggestionIcon}>
                {getTypeIcon(suggestion.type)}
              </Text>
              <View style={[
                styles.priorityBadge,
                { backgroundColor: getPriorityColor(suggestion.priority) }
              ]}>
                <Text style={styles.priorityText}>
                  {suggestion.priority.toUpperCase()}
                </Text>
              </View>
            </View>
            
            <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
            <Text style={styles.suggestionDescription}>
              {suggestion.description}
            </Text>
            
            <View style={styles.suggestionFooter}>
              <Text style={styles.actionText}>Tap to apply</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    marginBottom: 8,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  closeButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: 'bold',
  },
  suggestionsScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  suggestionCard: {
    width: width * 0.7,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginRight: 12,
    borderLeftWidth: 4,
  },
  suggestionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  suggestionIcon: {
    fontSize: 20,
  },
  priorityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  suggestionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  suggestionDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 8,
  },
  suggestionFooter: {
    alignItems: 'center',
  },
  actionText: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '500',
  },
});

export default AIAssistant;
