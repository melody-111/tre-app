import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';

const UserDashboardScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState({});
  const [recentRides, setRecentRides] = useState([]);
  const [stats, setStats] = useState({
    totalRides: 0,
    totalSpent: 0,
    savedMoney: 0,
  });
  const navigation = useNavigation();

  useEffect(() => {
    loadUserData();
    loadRecentRides();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
      
      // Load user stats
      setStats({
        totalRides: 47,
        totalSpent: 12450,
        savedMoney: 3200,
      });
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadRecentRides = () => {
    // Mock recent rides data
    setRecentRides([
      {
        id: 1,
        from: 'Home',
        to: 'Office',
        date: '2024-01-15',
        fare: 180,
        status: 'completed',
        driver: 'Rajesh Kumar',
      },
      {
        id: 2,
        from: 'Mall',
        to: 'Airport',
        date: '2024-01-14',
        fare: 450,
        status: 'completed',
        driver: 'Amit Singh',
      },
      {
        id: 3,
        from: 'Office',
        to: 'Home',
        date: '2024-01-13',
        fare: 200,
        status: 'completed',
        driver: 'Suresh Yadav',
      },
    ]);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUserData();
    loadRecentRides();
    setRefreshing(false);
    Toast.show({
      type: 'success',
      text1: 'Refreshed',
      text2: 'Dashboard updated successfully',
    });
  };

  const quickBookRide = (type) => {
    navigation.navigate('BookRide');
    
    Toast.show({
      type: 'info',
      text1: `${type} Booking`,
      text2: 'Redirecting to booking page...',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'cancelled': return '#EF4444';
      case 'ongoing': return '#3B82F6';
      default: return '#6B7280';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good Morning! 👋</Text>
            <Text style={styles.userName}>{user.firstName || 'User'}</Text>
          </View>
          <TouchableOpacity style={styles.profileButton}>
            <Text style={styles.profileIcon}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Book</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => quickBookRide('Regular')}
            >
              <Text style={styles.actionIcon}>🚗</Text>
              <Text style={styles.actionText}>Book Ride</Text>
              <Text style={styles.actionSubtext}>Instant booking</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => quickBookRide('Airport')}
            >
              <Text style={styles.actionIcon}>✈️</Text>
              <Text style={styles.actionText}>Airport</Text>
              <Text style={styles.actionSubtext}>₹450 approx</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => quickBookRide('Railway')}
            >
              <Text style={styles.actionIcon}>🚂</Text>
              <Text style={styles.actionText}>Railway</Text>
              <Text style={styles.actionSubtext}>₹180 approx</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => navigation.navigate('TripPlanner')}
            >
              <Text style={styles.actionIcon}>🗺️</Text>
              <Text style={styles.actionText}>Plan Trip</Text>
              <Text style={styles.actionSubtext}>Multi-city trips</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalRides}</Text>
            <Text style={styles.statLabel}>Total Rides</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statValue}>₹{stats.totalSpent.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Total Spent</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#10B981' }]}>₹{stats.savedMoney.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Money Saved</Text>
          </View>
        </View>

        {/* Recent Rides */}
        <View style={styles.recentRides}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Rides</Text>
            <TouchableOpacity onPress={() => navigation.navigate('History')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          {recentRides.map((ride) => (
            <View key={ride.id} style={styles.rideCard}>
              <View style={styles.rideHeader}>
                <View style={styles.rideRoute}>
                  <Text style={styles.rideFrom}>{ride.from}</Text>
                  <Text style={styles.rideArrow}>→</Text>
                  <Text style={styles.rideTo}>{ride.to}</Text>
                </View>
                <Text style={styles.rideFare}>₹{ride.fare}</Text>
              </View>
              
              <View style={styles.rideDetails}>
                <Text style={styles.rideDate}>{ride.date}</Text>
                <Text style={styles.rideDriver}>Driver: {ride.driver}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(ride.status) }]}>
                  <Text style={styles.statusText}>{ride.status.toUpperCase()}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Promotional Banner */}
        <View style={styles.promoBanner}>
          <Text style={styles.promoTitle}>🎉 Special Offer!</Text>
          <Text style={styles.promoText}>
            Get 20% off on your next 5 rides. Use code: SAVE20
          </Text>
          <TouchableOpacity style={styles.promoButton}>
            <Text style={styles.promoButtonText}>Claim Now</Text>
          </TouchableOpacity>
        </View>

        {/* Safety Features */}
        <View style={styles.safetySection}>
          <Text style={styles.sectionTitle}>Safety Features</Text>
          <View style={styles.safetyGrid}>
            <View style={styles.safetyItem}>
              <Text style={styles.safetyIcon}>🚨</Text>
              <Text style={styles.safetyText}>SOS Button</Text>
            </View>
            <View style={styles.safetyItem}>
              <Text style={styles.safetyIcon}>📍</Text>
              <Text style={styles.safetyText}>Live Tracking</Text>
            </View>
            <View style={styles.safetyItem}>
              <Text style={styles.safetyIcon}>📞</Text>
              <Text style={styles.safetyText}>Emergency Contacts</Text>
            </View>
            <View style={styles.safetyItem}>
              <Text style={styles.safetyIcon}>🛡️</Text>
              <Text style={styles.safetyText}>Verified Drivers</Text>
            </View>
          </View>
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
  greeting: {
    fontSize: 16,
    color: '#6B7280',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIcon: {
    fontSize: 20,
  },
  quickActions: {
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
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  actionSubtext: {
    fontSize: 12,
    color: '#6B7280',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 16,
    margin: 4,
    borderRadius: 8,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  recentRides: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '600',
  },
  rideCard: {
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  rideRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rideFrom: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  rideArrow: {
    fontSize: 14,
    color: '#6B7280',
    marginHorizontal: 8,
  },
  rideTo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  rideFare: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
  },
  rideDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rideDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  rideDriver: {
    fontSize: 12,
    color: '#6B7280',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
  },
  promoBanner: {
    margin: 16,
    padding: 16,
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  promoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#92400E',
    marginBottom: 8,
  },
  promoText: {
    fontSize: 14,
    color: '#92400E',
    marginBottom: 12,
  },
  promoButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  promoButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  safetySection: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  safetyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  safetyItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
  },
  safetyIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  safetyText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
});

export default UserDashboardScreen;
