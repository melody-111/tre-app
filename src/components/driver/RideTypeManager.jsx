import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import Toast from 'react-native-toast-message';

const RideTypeManager = ({ driverProfile, onRideAccept, onRideDecline }) => {
  const [availableRides, setAvailableRides] = useState([]);
  const [selectedRideType, setSelectedRideType] = useState('all');
  const [rideFilters, setRideFilters] = useState({
    distance: 'all', // all, near, far
    fare: 'all', // all, high, medium, low
    type: 'all' // all, ride, rental, outstation, etc.
  });

  const rideTypes = {
    ride: {
      name: 'Local Ride',
      icon: '🚗',
      color: '#3B82F6',
      avgDuration: '15-30 min',
      avgEarning: '₹50-200'
    },
    rental: {
      name: 'Rental',
      icon: '⏰',
      color: '#10B981',
      avgDuration: '4-24 hrs',
      avgEarning: '₹600-2500'
    },
    outstation: {
      name: 'Outstation',
      icon: '🛣️',
      color: '#8B5CF6',
      avgDuration: '4-12 hrs',
      avgEarning: '₹1000-5000'
    },
    airport: {
      name: 'Airport',
      icon: '✈️',
      color: '#0EA5E9',
      avgDuration: '45-90 min',
      avgEarning: '₹450'
    },
    railway: {
      name: 'Railway',
      icon: '🚂',
      color: '#059669',
      avgDuration: '30-60 min',
      avgEarning: '₹180'
    },
    trip: {
      name: 'Multi-Trip',
      icon: '🗺️',
      color: '#DC2626',
      avgDuration: '2-8 hrs',
      avgEarning: '₹300-1500'
    },
    subscription: {
      name: 'Premium',
      icon: '👑',
      color: '#F59E0B',
      avgDuration: '15-45 min',
      avgEarning: '₹80-300'
    }
  };

  // Mock ride requests data
  const mockRideRequests = [
    {
      id: 'ride_001',
      type: 'ride',
      pickup: 'Connaught Place, Delhi',
      destination: 'India Gate, Delhi',
      distance: '5.2 km',
      estimatedFare: 120,
      estimatedDuration: '18 min',
      passenger: {
        name: 'Rahul Sharma',
        rating: 4.8,
        phone: '+91 98765 43210'
      },
      vehicleType: 'sedan',
      priority: 'normal',
      timestamp: new Date(Date.now() - 2 * 60 * 1000) // 2 minutes ago
    },
    {
      id: 'rental_001',
      type: 'rental',
      pickup: 'Sector 18, Noida',
      stops: ['DLF Mall', 'Lotus Temple', 'Red Fort'],
      package: '8 Hours',
      estimatedFare: 1100,
      estimatedDuration: '8 hrs',
      passenger: {
        name: 'Priya Singh',
        rating: 4.9,
        phone: '+91 87654 32109'
      },
      vehicleType: 'suv',
      priority: 'high',
      timestamp: new Date(Date.now() - 5 * 60 * 1000) // 5 minutes ago
    },
    {
      id: 'outstation_001',
      type: 'outstation',
      pickup: 'Delhi',
      destination: 'Agra',
      tripType: 'round_trip',
      distance: '230 km',
      estimatedFare: 2800,
      estimatedDuration: '6 hrs',
      passenger: {
        name: 'Amit Kumar',
        rating: 4.7,
        phone: '+91 76543 21098'
      },
      vehicleType: 'sedan',
      priority: 'normal',
      timestamp: new Date(Date.now() - 1 * 60 * 1000) // 1 minute ago
    },
    {
      id: 'airport_001',
      type: 'airport',
      pickup: 'Karol Bagh, Delhi',
      destination: 'IGI Airport, Delhi',
      distance: '12 km',
      estimatedFare: 450,
      estimatedDuration: '35 min',
      passenger: {
        name: 'Sarah Johnson',
        rating: 5.0,
        phone: '+91 65432 10987'
      },
      vehicleType: 'sedan',
      priority: 'high',
      flightDetails: 'AI 131 - 14:30 Departure',
      timestamp: new Date(Date.now() - 30 * 1000) // 30 seconds ago
    },
    {
      id: 'trip_001',
      type: 'trip',
      pickup: 'CP Metro Station',
      destinations: ['India Gate', 'Red Fort', 'Lotus Temple', 'Akshardham'],
      estimatedFare: 850,
      estimatedDuration: '4 hrs',
      passenger: {
        name: 'Tourist Group',
        rating: 4.6,
        phone: '+91 54321 09876'
      },
      vehicleType: 'suv',
      priority: 'normal',
      timestamp: new Date(Date.now() - 3 * 60 * 1000) // 3 minutes ago
    }
  ];

  useEffect(() => {
    setAvailableRides(mockRideRequests);
  }, []);

  const getFilteredRides = () => {
    return availableRides.filter(ride => {
      if (selectedRideType !== 'all' && ride.type !== selectedRideType) {
        return false;
      }
      return true;
    });
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#EF4444';
      case 'normal': return '#10B981';
      case 'low': return '#6B7280';
      default: return '#6B7280';
    }
  };

  const getTimeAgo = (timestamp) => {
    const now = new Date();
    const diff = Math.floor((now - timestamp) / 1000);
    
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  };

  const handleAcceptRide = (ride) => {
    Alert.alert(
      'Accept Ride',
      `Accept ${rideTypes[ride.type].name} for ₹${ride.estimatedFare}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => {
            onRideAccept(ride);
            setAvailableRides(prev => prev.filter(r => r.id !== ride.id));
            Toast.show({
              type: 'success',
              text1: 'Ride Accepted!',
              text2: `${rideTypes[ride.type].name} ride accepted`,
            });
          }
        }
      ]
    );
  };

  const handleDeclineRide = (ride) => {
    onRideDecline(ride);
    setAvailableRides(prev => prev.filter(r => r.id !== ride.id));
    Toast.show({
      type: 'info',
      text1: 'Ride Declined',
      text2: 'Looking for more rides...',
    });
  };

  const renderRideCard = (ride) => {
    const rideTypeInfo = rideTypes[ride.type];
    
    return (
      <View key={ride.id} style={[styles.rideCard, { borderLeftColor: rideTypeInfo.color }]}>
        {/* Header */}
        <View style={styles.rideHeader}>
          <View style={styles.rideTypeInfo}>
            <Text style={styles.rideTypeIcon}>{rideTypeInfo.icon}</Text>
            <View>
              <Text style={styles.rideTypeName}>{rideTypeInfo.name}</Text>
              <Text style={styles.rideTime}>{getTimeAgo(ride.timestamp)}</Text>
            </View>
          </View>
          <View style={styles.ridePriority}>
            <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(ride.priority) }]} />
            <Text style={styles.priorityText}>{ride.priority.toUpperCase()}</Text>
          </View>
        </View>

        {/* Ride Details */}
        <View style={styles.rideDetails}>
          <View style={styles.locationInfo}>
            <View style={styles.locationRow}>
              <View style={[styles.locationDot, { backgroundColor: '#10B981' }]} />
              <Text style={styles.locationText}>{ride.pickup}</Text>
            </View>
            
            {ride.type === 'rental' && ride.stops ? (
              <View style={styles.stopsContainer}>
                <Text style={styles.stopsLabel}>Stops ({ride.stops.length}):</Text>
                {ride.stops.slice(0, 2).map((stop, index) => (
                  <Text key={index} style={styles.stopText}>• {stop}</Text>
                ))}
                {ride.stops.length > 2 && (
                  <Text style={styles.stopText}>• +{ride.stops.length - 2} more</Text>
                )}
              </View>
            ) : ride.type === 'trip' && ride.destinations ? (
              <View style={styles.stopsContainer}>
                <Text style={styles.stopsLabel}>Destinations ({ride.destinations.length}):</Text>
                {ride.destinations.slice(0, 2).map((dest, index) => (
                  <Text key={index} style={styles.stopText}>• {dest}</Text>
                ))}
                {ride.destinations.length > 2 && (
                  <Text style={styles.stopText}>• +{ride.destinations.length - 2} more</Text>
                )}
              </View>
            ) : (
              <View style={styles.locationRow}>
                <View style={[styles.locationDot, { backgroundColor: '#EF4444' }]} />
                <Text style={styles.locationText}>{ride.destination}</Text>
              </View>
            )}
          </View>

          {/* Ride Info */}
          <View style={styles.rideInfo}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Distance</Text>
              <Text style={styles.infoValue}>{ride.distance || 'N/A'}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Duration</Text>
              <Text style={styles.infoValue}>{ride.estimatedDuration}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Fare</Text>
              <Text style={[styles.infoValue, styles.fareValue]}>₹{ride.estimatedFare}</Text>
            </View>
          </View>

          {/* Passenger Info */}
          <View style={styles.passengerInfo}>
            <Text style={styles.passengerName}>{ride.passenger.name}</Text>
            <View style={styles.passengerRating}>
              <Text style={styles.ratingText}>⭐ {ride.passenger.rating}</Text>
              <Text style={styles.vehicleType}>{ride.vehicleType.toUpperCase()}</Text>
            </View>
          </View>

          {/* Special Info */}
          {ride.flightDetails && (
            <View style={styles.specialInfo}>
              <Text style={styles.specialInfoText}>✈️ {ride.flightDetails}</Text>
            </View>
          )}
          
          {ride.package && (
            <View style={styles.specialInfo}>
              <Text style={styles.specialInfoText}>📦 {ride.package} Package</Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.declineButton}
            onPress={() => handleDeclineRide(ride)}
          >
            <Text style={styles.declineButtonText}>Decline</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.acceptButton, { backgroundColor: rideTypeInfo.color }]}
            onPress={() => handleAcceptRide(ride)}
          >
            <Text style={styles.acceptButtonText}>Accept</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Available Rides</Text>
        <Text style={styles.headerSubtitle}>{getFilteredRides().length} rides available</Text>
      </View>

      {/* Ride Type Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, selectedRideType === 'all' && styles.filterButtonActive]}
          onPress={() => setSelectedRideType('all')}
        >
          <Text style={[styles.filterButtonText, selectedRideType === 'all' && styles.filterButtonTextActive]}>
            All Rides
          </Text>
        </TouchableOpacity>
        
        {Object.entries(rideTypes).map(([key, type]) => (
          <TouchableOpacity
            key={key}
            style={[styles.filterButton, selectedRideType === key && styles.filterButtonActive]}
            onPress={() => setSelectedRideType(key)}
          >
            <Text style={styles.filterButtonIcon}>{type.icon}</Text>
            <Text style={[styles.filterButtonText, selectedRideType === key && styles.filterButtonTextActive]}>
              {type.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Rides List */}
      <ScrollView style={styles.ridesList} showsVerticalScrollIndicator={false}>
        {getFilteredRides().length > 0 ? (
          getFilteredRides().map(renderRideCard)
        ) : (
          <View style={styles.noRidesContainer}>
            <Text style={styles.noRidesText}>No rides available</Text>
            <Text style={styles.noRidesSubtext}>Keep the app open to receive new ride requests</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  filterContainer: {
    backgroundColor: 'white',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  filterButtonActive: {
    backgroundColor: '#3B82F6',
  },
  filterButtonIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  filterButtonText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: 'white',
  },
  ridesList: {
    flex: 1,
    padding: 16,
  },
  rideCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rideTypeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rideTypeIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  rideTypeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  rideTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  ridePriority: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#6B7280',
  },
  rideDetails: {
    marginBottom: 16,
  },
  locationInfo: {
    marginBottom: 12,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  locationText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  stopsContainer: {
    marginLeft: 16,
    marginTop: 8,
  },
  stopsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  stopText: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  rideInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  fareValue: {
    color: '#059669',
  },
  passengerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  passengerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  passengerRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#F59E0B',
    marginRight: 8,
  },
  vehicleType: {
    fontSize: 10,
    color: '#6B7280',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  specialInfo: {
    backgroundColor: '#FEF3C7',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  specialInfoText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  declineButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
  },
  declineButtonText: {
    color: '#6B7280',
    fontWeight: '600',
  },
  acceptButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  noRidesContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noRidesText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6B7280',
    marginBottom: 8,
  },
  noRidesSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
});

export default RideTypeManager;
