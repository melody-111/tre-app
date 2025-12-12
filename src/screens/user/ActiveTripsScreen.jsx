import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  RefreshControl,
  Alert,
  Linking,
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';

const ActiveTripsScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [activeTrips, setActiveTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);

  useEffect(() => {
    loadActiveTrips();
    const interval = setInterval(loadActiveTrips, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadActiveTrips = async () => {
    try {
      setRefreshing(true);
      
      // Mock active trips data
      const mockTrips = [
        {
          id: 'trip_001',
          type: 'airport',
          status: 'driver_assigned', // booked, driver_assigned, pickup_arrived, in_progress, completed, cancelled
          pickup: 'Home - Sector 15, Noida',
          destination: 'Indira Gandhi International Airport',
          bookingTime: '2024-01-15T09:30:00Z',
          scheduledTime: '2024-01-15T11:00:00Z',
          estimatedFare: 450,
          vehicleType: 'sedan',
          passengers: 2,
          isRoundTrip: false,
          driver: {
            id: 'driver_001',
            name: 'Rajesh Kumar',
            phone: '+91 9876543210',
            rating: 4.8,
            vehicle: {
              make: 'Honda',
              model: 'City',
              number: 'DL 8C AB 1234',
              color: 'White',
            },
            location: {
              latitude: 28.5355,
              longitude: 77.3910,
            },
          },
          route: {
            distance: '22.5 km',
            duration: '45 min',
            estimatedArrival: '2024-01-15T11:45:00Z',
          },
          tracking: {
            currentLocation: {
              latitude: 28.5355,
              longitude: 77.3910,
            },
            lastUpdated: '2024-01-15T10:15:00Z',
          },
        },
        {
          id: 'trip_002',
          type: 'outstation',
          status: 'in_progress',
          pickup: 'Delhi',
          destination: 'Agra',
          bookingTime: '2024-01-14T08:00:00Z',
          scheduledTime: '2024-01-14T09:00:00Z',
          estimatedFare: 2500,
          vehicleType: 'suv',
          passengers: 4,
          isRoundTrip: true,
          driver: {
            id: 'driver_002',
            name: 'Amit Singh',
            phone: '+91 9876543211',
            rating: 4.9,
            vehicle: {
              make: 'Toyota',
              model: 'Innova',
              number: 'UP 16 CD 5678',
              color: 'Silver',
            },
            location: {
              latitude: 27.1767,
              longitude: 78.0081,
            },
          },
          route: {
            distance: '233 km',
            duration: '4h 30min',
            estimatedArrival: '2024-01-14T13:30:00Z',
          },
          tracking: {
            currentLocation: {
              latitude: 27.1767,
              longitude: 78.0081,
            },
            lastUpdated: '2024-01-14T11:30:00Z',
          },
        },
      ];

      setActiveTrips(mockTrips);
    } catch (error) {
      console.error('Error loading active trips:', error);
      Toast.show({
        type: 'error',
        text1: 'Loading Error',
        text2: 'Failed to load active trips',
      });
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'booked': return '#3B82F6';
      case 'driver_assigned': return '#F59E0B';
      case 'pickup_arrived': return '#10B981';
      case 'in_progress': return '#8B5CF6';
      case 'completed': return '#059669';
      case 'cancelled': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'booked': return 'Finding Driver';
      case 'driver_assigned': return 'Driver Assigned';
      case 'pickup_arrived': return 'Driver Arrived';
      case 'in_progress': return 'Trip in Progress';
      case 'completed': return 'Trip Completed';
      case 'cancelled': return 'Trip Cancelled';
      default: return 'Unknown Status';
    }
  };

  const callDriver = (phone) => {
    Alert.alert(
      'Call Driver',
      `Do you want to call ${phone}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => Linking.openURL(`tel:${phone}`) },
      ]
    );
  };

  const cancelTrip = (tripId) => {
    Alert.alert(
      'Cancel Trip',
      'Are you sure you want to cancel this trip? Cancellation charges may apply.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              const response = await fetch(`http://localhost:5000/api/trips/${tripId}/cancel`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`,
                },
              });

              if (response.ok) {
                Toast.show({
                  type: 'success',
                  text1: 'Trip Cancelled',
                  text2: 'Your trip has been cancelled',
                });
                loadActiveTrips();
              } else {
                throw new Error('Cancellation failed');
              }
            } catch (error) {
              Toast.show({
                type: 'error',
                text1: 'Cancellation Failed',
                text2: 'Please try again or contact support',
              });
            }
          },
        },
      ]
    );
  };

  const shareLocation = (trip) => {
    const locationUrl = `https://maps.google.com/?q=${trip.tracking.currentLocation.latitude},${trip.tracking.currentLocation.longitude}`;
    
    Toast.show({
      type: 'success',
      text1: 'Location Ready',
      text2: 'Share this location with your contacts',
    });
    
    console.log('Share location:', locationUrl);
  };

  const renderTripCard = (trip) => (
    <View key={trip.id} style={styles.tripCard}>
      {/* Trip Header */}
      <View style={styles.tripHeader}>
        <View style={styles.tripInfo}>
          <Text style={styles.tripType}>
            {trip.type.charAt(0).toUpperCase() + trip.type.slice(1)} Trip
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(trip.status) }]}>
            <Text style={styles.statusText}>{getStatusText(trip.status)}</Text>
          </View>
        </View>
        <Text style={styles.tripId}>#{trip.id.slice(-6)}</Text>
      </View>

      {/* Route Info */}
      <View style={styles.routeInfo}>
        <View style={styles.locationRow}>
          <Icon name="my-location" size={16} color="#10B981" />
          <Text style={styles.locationText}>{trip.pickup}</Text>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.locationRow}>
          <Icon name="place" size={16} color="#EF4444" />
          <Text style={styles.locationText}>{trip.destination}</Text>
        </View>
      </View>

      {/* Trip Details */}
      <View style={styles.tripDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Vehicle:</Text>
          <Text style={styles.detailValue}>
            {trip.vehicleType.charAt(0).toUpperCase() + trip.vehicleType.slice(1)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Fare:</Text>
          <Text style={styles.detailValue}>₹{trip.estimatedFare}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Distance:</Text>
          <Text style={styles.detailValue}>{trip.route.distance}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Duration:</Text>
          <Text style={styles.detailValue}>{trip.route.duration}</Text>
        </View>
      </View>

      {/* Driver Info */}
      {trip.driver && (
        <View style={styles.driverInfo}>
          <View style={styles.driverHeader}>
            <Text style={styles.driverTitle}>Driver Details</Text>
            <View style={styles.ratingContainer}>
              <Icon name="star" size={16} color="#F59E0B" />
              <Text style={styles.rating}>{trip.driver.rating}</Text>
            </View>
          </View>
          
          <View style={styles.driverDetails}>
            <Text style={styles.driverName}>{trip.driver.name}</Text>
            <Text style={styles.vehicleInfo}>
              {trip.driver.vehicle.color} {trip.driver.vehicle.make} {trip.driver.vehicle.model}
            </Text>
            <Text style={styles.vehicleNumber}>{trip.driver.vehicle.number}</Text>
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        {trip.driver && (
          <TouchableOpacity
            style={[styles.actionButton, styles.callButton]}
            onPress={() => callDriver(trip.driver.phone)}
          >
            <Icon name="phone" size={18} color="white" />
            <Text style={styles.actionButtonText}>Call Driver</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={[styles.actionButton, styles.shareButton]}
          onPress={() => shareLocation(trip)}
        >
          <Icon name="share-location" size={18} color="white" />
          <Text style={styles.actionButtonText}>Share Location</Text>
        </TouchableOpacity>
        
        {(trip.status === 'booked' || trip.status === 'driver_assigned') && (
          <TouchableOpacity
            style={[styles.actionButton, styles.cancelButton]}
            onPress={() => cancelTrip(trip.id)}
          >
            <Icon name="cancel" size={18} color="white" />
            <Text style={styles.actionButtonText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Live Tracking Map */}
      {trip.tracking && (
        <View style={styles.mapContainer}>
          <Text style={styles.mapTitle}>Live Tracking</Text>
          <MapView
            style={styles.map}
            region={{
              latitude: trip.tracking.currentLocation.latitude,
              longitude: trip.tracking.currentLocation.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
          >
            <Marker
              coordinate={trip.tracking.currentLocation}
              title={trip.driver ? `${trip.driver.name} - ${trip.driver.vehicle.number}` : 'Vehicle'}
              pinColor={getStatusColor(trip.status)}
            />
          </MapView>
          <Text style={styles.lastUpdated}>
            Last updated: {new Date(trip.tracking.lastUpdated).toLocaleTimeString()}
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Active Trips</Text>
        <Text style={styles.headerSubtitle}>Track your ongoing journeys</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadActiveTrips} />
        }
      >
        {activeTrips.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="directions-car" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No Active Trips</Text>
            <Text style={styles.emptySubtitle}>
              You don't have any ongoing trips at the moment
            </Text>
          </View>
        ) : (
          activeTrips.map(renderTripCard)
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#3B82F6',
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
    color: '#E5E7EB',
  },
  scrollView: {
    flex: 1,
  },
  tripCard: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  tripInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tripType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  tripId: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  routeInfo: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  routeLine: {
    width: 2,
    height: 20,
    backgroundColor: '#D1D5DB',
    marginLeft: 7,
    marginBottom: 8,
  },
  tripDetails: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  driverInfo: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  driverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  driverTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 14,
    color: '#F59E0B',
    fontWeight: '600',
  },
  driverDetails: {
    gap: 4,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  vehicleInfo: {
    fontSize: 14,
    color: '#6B7280',
  },
  vehicleNumber: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 4,
  },
  callButton: {
    backgroundColor: '#10B981',
  },
  shareButton: {
    backgroundColor: '#3B82F6',
  },
  cancelButton: {
    backgroundColor: '#EF4444',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  mapContainer: {
    padding: 16,
  },
  mapTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  map: {
    height: 150,
    borderRadius: 8,
  },
  lastUpdated: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
});

export default ActiveTripsScreen;
