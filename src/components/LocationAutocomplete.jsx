import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';

const LocationAutocomplete = ({ 
  placeholder, 
  value, 
  onLocationSelect, 
  style,
  label 
}) => {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Indian cities and states data for offline autocomplete
  const indianLocations = [
    // Major Cities with States
    'Agra, Uttar Pradesh',
    'Ahmedabad, Gujarat',
    'Allahabad, Uttar Pradesh',
    'Amritsar, Punjab',
    'Aurangabad, Maharashtra',
    'Bangalore, Karnataka',
    'Bhopal, Madhya Pradesh',
    'Bhubaneswar, Odisha',
    'Chandigarh, Punjab',
    'Chennai, Tamil Nadu',
    'Coimbatore, Tamil Nadu',
    'Delhi, Delhi',
    'Faridabad, Haryana',
    'Ghaziabad, Uttar Pradesh',
    'Goa, Goa',
    'Gurgaon, Haryana',
    'Guwahati, Assam',
    'Hyderabad, Telangana',
    'Indore, Madhya Pradesh',
    'Jaipur, Rajasthan',
    'Jalandhar, Punjab',
    'Jammu, Jammu and Kashmir',
    'Jodhpur, Rajasthan',
    'Kanpur, Uttar Pradesh',
    'Kochi, Kerala',
    'Kolkata, West Bengal',
    'Lucknow, Uttar Pradesh',
    'Ludhiana, Punjab',
    'Madurai, Tamil Nadu',
    'Mangalore, Karnataka',
    'Meerut, Uttar Pradesh',
    'Mumbai, Maharashtra',
    'Mysore, Karnataka',
    'Nagpur, Maharashtra',
    'Nashik, Maharashtra',
    'New Delhi, Delhi',
    'Noida, Uttar Pradesh',
    'Patna, Bihar',
    'Pune, Maharashtra',
    'Raipur, Chhattisgarh',
    'Rajkot, Gujarat',
    'Ranchi, Jharkhand',
    'Srinagar, Jammu and Kashmir',
    'Surat, Gujarat',
    'Thiruvananthapuram, Kerala',
    'Udaipur, Rajasthan',
    'Vadodara, Gujarat',
    'Varanasi, Uttar Pradesh',
    'Vijayawada, Andhra Pradesh',
    'Visakhapatnam, Andhra Pradesh',
    
    // Popular destinations
    'Airport',
    'Railway Station',
    'Bus Stand',
    'Metro Station',
    'Hospital',
    'Mall',
    'Hotel',
    'University',
    'IT Park',
    'Business District',
  ];

  useEffect(() => {
    if (query.length > 1) {
      searchLocations(query);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);

  const searchLocations = async (searchQuery) => {
    setIsLoading(true);
    
    try {
      // First, search in our offline Indian locations database
      const offlineResults = indianLocations
        .filter(location => 
          location.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
        .map(location => ({
          id: location,
          description: location,
          place_id: location,
          types: ['locality'],
        }));

      // Add some smart suggestions based on common patterns
      const smartSuggestions = getSmartSuggestions(searchQuery);
      
      const combinedResults = [...smartSuggestions, ...offlineResults];
      
      setSuggestions(combinedResults.slice(0, 8));
      setShowSuggestions(true);
      
    } catch (error) {
      console.error('Location search error:', error);
      // Fallback to offline search only
      const offlineResults = indianLocations
        .filter(location => 
          location.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
        .map(location => ({
          id: location,
          description: location,
          place_id: location,
          types: ['locality'],
        }));
      
      setSuggestions(offlineResults);
      setShowSuggestions(true);
    } finally {
      setIsLoading(false);
    }
  };

  const getSmartSuggestions = (searchQuery) => {
    const lowerQuery = searchQuery.toLowerCase();
    const suggestions = [];

    // Airport suggestions
    if (lowerQuery.includes('airport') || lowerQuery.includes('air')) {
      suggestions.push({
        id: 'airport_suggestion',
        description: `${searchQuery} Airport`,
        place_id: 'airport_suggestion',
        types: ['airport'],
      });
    }

    // Railway station suggestions
    if (lowerQuery.includes('railway') || lowerQuery.includes('station') || lowerQuery.includes('train')) {
      suggestions.push({
        id: 'railway_suggestion',
        description: `${searchQuery} Railway Station`,
        place_id: 'railway_suggestion',
        types: ['transit_station'],
      });
    }

    // Hospital suggestions
    if (lowerQuery.includes('hospital') || lowerQuery.includes('medical')) {
      suggestions.push({
        id: 'hospital_suggestion',
        description: `${searchQuery} Hospital`,
        place_id: 'hospital_suggestion',
        types: ['hospital'],
      });
    }

    // Mall suggestions
    if (lowerQuery.includes('mall') || lowerQuery.includes('shopping')) {
      suggestions.push({
        id: 'mall_suggestion',
        description: `${searchQuery} Mall`,
        place_id: 'mall_suggestion',
        types: ['shopping_mall'],
      });
    }

    return suggestions;
  };

  const handleLocationSelect = (location) => {
    setQuery(location.description);
    setShowSuggestions(false);
    onLocationSelect && onLocationSelect(location);
  };

  const renderSuggestion = ({ item }) => (
    <TouchableOpacity
      style={styles.suggestionItem}
      onPress={() => handleLocationSelect(item)}
    >
      <View style={styles.suggestionContent}>
        <Text style={styles.suggestionIcon}>
          {item.types.includes('airport') ? '✈️' :
           item.types.includes('transit_station') ? '🚂' :
           item.types.includes('hospital') ? '🏥' :
           item.types.includes('shopping_mall') ? '🛍️' :
           '📍'}
        </Text>
        <View style={styles.suggestionText}>
          <Text style={styles.suggestionTitle}>{item.description}</Text>
          <Text style={styles.suggestionSubtitle}>
            {item.types.includes('airport') ? 'Airport' :
             item.types.includes('transit_station') ? 'Railway Station' :
             item.types.includes('hospital') ? 'Hospital' :
             item.types.includes('shopping_mall') ? 'Shopping Mall' :
             'Location'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          value={query}
          onChangeText={setQuery}
          onFocus={() => query.length > 1 && setShowSuggestions(true)}
        />
        
        {isLoading && (
          <ActivityIndicator 
            style={styles.loadingIndicator} 
            size="small" 
            color="#3B82F6" 
          />
        )}
      </View>

      {showSuggestions && suggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          <FlatList
            data={suggestions}
            renderItem={renderSuggestion}
            keyExtractor={(item) => item.id}
            style={styles.suggestionsList}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputContainer: {
    position: 'relative',
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    paddingRight: 40,
  },
  loadingIndicator: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  suggestionsContainer: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    maxHeight: 200,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  suggestionsList: {
    flex: 1,
  },
  suggestionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  suggestionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  suggestionIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  suggestionText: {
    flex: 1,
  },
  suggestionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
  },
  suggestionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
});

export default LocationAutocomplete;
