import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ParcelOrdersCard from '../../components/driver/ParcelOrdersCard';

const DriverDashboardScreen = () => {
  const [isOnline, setIsOnline] = useState(false);
  const [driverStatus, setDriverStatus] = useState('free'); // free, traffic, onPickup, onTrip
  const [currentLocation, setCurrentLocation] = useState(null);
  const [todayEarnings, setTodayEarnings] = useState(0);
  const [totalRides, setTotalRides] = useState(0);
  const [activeRide, setActiveRide] = useState(null);
  const [rideRequests, setRideRequests] = useState([]);

  useEffect(() => {
    getCurrentLocation();
    loadDriverData();
  }, []);

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setCurrentLocation(location);
        
        // Update location on server if online
        if (isOnline) {
          updateLocationOnServer(location);
        }
      },
      (error) => {
        console.error('Location error:', error);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const loadDriverData = async () => {
    try {
      const earnings = await AsyncStorage.getItem('todayEarnings');
      const rides = await AsyncStorage.getItem('totalRides');
      
      if (earnings) setTodayEarnings(parseFloat(earnings));
      if (rides) setTotalRides(parseInt(rides));
    } catch (error) {
      console.error('Error loading driver data:', error);
    }
  };

  const updateLocationOnServer = async (location) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/driver/location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          location,
          status: driverStatus,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update location');
      }
    } catch (error) {
      console.error('Location update error:', error);
    }
  };

  const toggleOnlineStatus = () => {
    if (!isOnline) {
      // Going online
      if (!currentLocation) {
        Toast.show({
          type: 'error',
          text1: 'Location Required',
          text2: 'Please enable location to go online',
        });
        return;
      }
      
      setIsOnline(true);
      updateLocationOnServer(currentLocation);
      Toast.show({
        type: 'success',
        text1: 'You are now Online',
        text2: 'Ready to receive ride requests',
      });
    } else {
      // Going offline
      setIsOnline(false);
      Toast.show({
        type: 'info',
        text1: 'You are now Offline',
        text2: 'You will not receive new ride requests',
      });
    }
  };

  const changeDriverStatus = (newStatus) => {
    setDriverStatus(newStatus);
    
    if (isOnline && currentLocation) {
      updateLocationOnServer(currentLocation);
    }

    const statusMessages = {
      free: 'Available for new rides',
      traffic: 'Stuck in traffic',
      onPickup: 'On the way to pickup',
      onTrip: 'Currently on a trip',
    };

    Toast.show({
      type: 'info',
      text1: 'Status Updated',
      text2: statusMessages[newStatus],
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'free': return '#10B981';
      case 'traffic': return '#EF4444';
      case 'onPickup': return '#F59E0B';
      case 'onTrip': return '#3B82F6';
      default: return '#6B7280';
    }
  };

  const acceptRideRequest = (rideId) => {
    Alert.alert(
      'Accept Ride Request',
      'Do you want to accept this ride?',
      [
        { text: 'Decline', style: 'cancel' },
        { 
          text: 'Accept', 
          onPress: () => {
            setActiveRide({ id: rideId, status: 'accepted' });
            changeDriverStatus('onPickup');
            Toast.show({
              type: 'success',
              text1: 'Ride Accepted',
              text2: 'Navigate to pickup location',
            });
          }
        },
      ]
    );
  };

  const startRide = () => {
    Alert.alert(
      'Start Ride',
      'Enter OTP to start the ride',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Start', 
          onPress: () => {
            changeDriverStatus('onTrip');
            setActiveRide(prev => ({ ...prev, status: 'started' }));
            Toast.show({
              type: 'success',
              text1: 'Ride Started',
              text2: 'Navigate to destination',
            });
          }
        },
      ]
    );
  };

  const completeRide = () => {
    Alert.alert(
      'Complete Ride',
      'Mark this ride as completed?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Complete', 
          onPress: () => {
            const rideEarning = 250; // Mock earning
            setTodayEarnings(prev => prev + rideEarning);
            setTotalRides(prev => prev + 1);
            setActiveRide(null);
            changeDriverStatus('free');
            
            // Save to storage
            AsyncStorage.setItem('todayEarnings', (todayEarnings + rideEarning).toString());
            AsyncStorage.setItem('totalRides', (totalRides + 1).toString());
            
            Toast.show({
              type: 'success',
              text1: 'Ride Completed',
              text2: `Earned ₹${rideEarning}`,
            });
          }
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Driver Dashboard</Text>
          <View style={styles.onlineToggle}>
            <Text style={styles.onlineLabel}>
              {isOnline ? '🟢 Online' : '🔴 Offline'}
            </Text>
            <Switch
              value={isOnline}
              onValueChange={toggleOnlineStatus}
              trackColor={{ false: '#D1D5DB', true: '#10B981' }}
              thumbColor={isOnline ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>₹{todayEarnings}</Text>
            <Text style={styles.statLabel}>Today's Earnings</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalRides}</Text>
            <Text style={styles.statLabel}>Total Rides</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: getStatusColor(driverStatus) }]}>
              {driverStatus.toUpperCase()}
            </Text>
            <Text style={styles.statLabel}>Current Status</Text>
          </View>
        </View>

        {/* Status Control */}
        <View style={styles.statusControl}>
          <Text style={styles.sectionTitle}>Driver Status</Text>
          <View style={styles.statusButtons}>
            {['free', 'traffic', 'onPickup', 'onTrip'].map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.statusButton,
                  { backgroundColor: getStatusColor(status) },
                  driverStatus === status && styles.activeStatusButton
                ]}
                onPress={() => changeDriverStatus(status)}
              >
                <Text style={styles.statusButtonText}>
                  {status === 'free' ? '🟢 Free' :
                   status === 'traffic' ? '🔴 Traffic' :
                   status === 'onPickup' ? '🟡 Pickup' : '🔵 Trip'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Active Ride */}
        {activeRide && (
          <View style={styles.activeRide}>
            <Text style={styles.sectionTitle}>Active Ride</Text>
            <View style={styles.rideCard}>
              <Text style={styles.rideInfo}>Ride ID: {activeRide.id}</Text>
              <Text style={styles.rideInfo}>Status: {activeRide.status}</Text>
              
              <View style={styles.rideActions}>
                {activeRide.status === 'accepted' && (
                  <TouchableOpacity style={styles.actionButton} onPress={startRide}>
                    <Text style={styles.actionButtonText}>🚀 Start Ride</Text>
                  </TouchableOpacity>
                )}
                
                {activeRide.status === 'started' && (
                  <TouchableOpacity style={styles.actionButton} onPress={completeRide}>
                    <Text style={styles.actionButtonText}>✅ Complete Ride</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Ride Requests */}
        {isOnline && !activeRide && (
          <View style={styles.rideRequests}>
            <Text style={styles.sectionTitle}>Ride Requests</Text>
            {rideRequests.length === 0 ? (
              <View style={styles.noRequests}>
                <Text style={styles.noRequestsText}>🔍 Looking for ride requests...</Text>
                <Text style={styles.noRequestsSubtext}>Stay online to receive requests</Text>
              </View>
            ) : (
              rideRequests.map((request) => (
                <View key={request.id} style={styles.requestCard}>
                  <Text style={styles.requestInfo}>From: {request.pickup}</Text>
                  <Text style={styles.requestInfo}>To: {request.destination}</Text>
                  <Text style={styles.requestFare}>Fare: ₹{request.fare}</Text>
                  
                  <TouchableOpacity
                    style={styles.acceptButton}
                    onPress={() => acceptRideRequest(request.id)}
                  >
                    <Text style={styles.acceptButtonText}>Accept Ride</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {/* Parcel Orders */}
        {isOnline && (
          <ParcelOrdersCard />
        )}

        {/* Map */}
        <View style={styles.mapContainer}>
          <Text style={styles.sectionTitle}>Your Location</Text>
          {currentLocation && (
            <MapView
              style={styles.map}
              region={{
                latitude: currentLocation.latitude,
                longitude: currentLocation.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
            >
              <Marker
                coordinate={currentLocation}
                title="Your Location"
                description={`Status: ${driverStatus}`}
                pinColor={getStatusColor(driverStatus)}
              />
            </MapView>
          )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  onlineToggle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  onlineLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  statusControl: {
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
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statusButton: {
    width: '48%',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  activeStatusButton: {
    borderWidth: 3,
    borderColor: '#1F2937',
  },
  statusButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  activeRide: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  rideCard: {
    backgroundColor: '#F0FDF4',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  rideInfo: {
    fontSize: 16,
    color: '#166534',
    marginBottom: 4,
  },
  rideActions: {
    marginTop: 12,
  },
  actionButton: {
    backgroundColor: '#10B981',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  rideRequests: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  noRequests: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  noRequestsText: {
    fontSize: 18,
    color: '#6B7280',
    marginBottom: 8,
  },
  noRequestsSubtext: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  requestCard: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  requestInfo: {
    fontSize: 14,
    color: '#92400E',
    marginBottom: 4,
  },
  requestFare: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#92400E',
    marginBottom: 12,
  },
  acceptButton: {
    backgroundColor: '#F59E0B',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  mapContainer: {
    padding: 16,
    backgroundColor: 'white',
  },
  map: {
    height: 300,
    borderRadius: 8,
  },
});

export default DriverDashboardScreen;
