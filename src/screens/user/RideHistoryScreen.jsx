import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  RefreshControl,
  TextInput,
} from 'react-native';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';

const RideHistoryScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [rides, setRides] = useState([]);
  const [filteredRides, setFilteredRides] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  useEffect(() => {
    loadRideHistory();
  }, []);

  useEffect(() => {
    filterRides();
  }, [rides, searchQuery, selectedFilter]);

  const loadRideHistory = async () => {
    try {
      // Mock ride history data
      const mockRides = [
        {
          id: 1,
          from: 'Home',
          to: 'Office',
          date: '2024-01-15',
          time: '09:30 AM',
          fare: 180,
          status: 'completed',
          driver: 'Rajesh Kumar',
          vehicle: 'Auto - MH 12 AB 1234',
          rating: 5,
          distance: '8.5 km',
          duration: '25 min',
        },
        {
          id: 2,
          from: 'Mall',
          to: 'Airport',
          date: '2024-01-14',
          time: '02:15 PM',
          fare: 450,
          status: 'completed',
          driver: 'Amit Singh',
          vehicle: 'Sedan - MH 14 CD 5678',
          rating: 4,
          distance: '22 km',
          duration: '45 min',
        },
        {
          id: 3,
          from: 'Office',
          to: 'Home',
          date: '2024-01-13',
          time: '06:45 PM',
          fare: 200,
          status: 'completed',
          driver: 'Suresh Yadav',
          vehicle: 'Auto - MH 11 EF 9012',
          rating: 5,
          distance: '9.2 km',
          duration: '30 min',
        },
        {
          id: 4,
          from: 'Restaurant',
          to: 'Friend\'s House',
          date: '2024-01-12',
          time: '08:30 PM',
          fare: 120,
          status: 'cancelled',
          driver: 'Vikram Patil',
          vehicle: 'Auto - MH 13 GH 3456',
          rating: null,
          distance: '5.5 km',
          duration: null,
        },
        {
          id: 5,
          from: 'Hospital',
          to: 'Pharmacy',
          date: '2024-01-11',
          time: '11:20 AM',
          fare: 80,
          status: 'completed',
          driver: 'Ravi Sharma',
          vehicle: 'Auto - MH 15 IJ 7890',
          rating: 4,
          distance: '3.2 km',
          duration: '15 min',
        },
      ];
      
      setRides(mockRides);
    } catch (error) {
      console.error('Error loading ride history:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load ride history',
      });
    }
  };

  const filterRides = () => {
    let filtered = rides;

    // Filter by status
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(ride => ride.status === selectedFilter);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(ride =>
        ride.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ride.to.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ride.driver.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredRides(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRideHistory();
    setRefreshing(false);
    Toast.show({
      type: 'success',
      text1: 'Refreshed',
      text2: 'Ride history updated',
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

  const getRatingStars = (rating) => {
    if (!rating) return 'Not rated';
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  const bookAgain = (ride) => {
    Toast.show({
      type: 'success',
      text1: 'Booking Again',
      text2: `Booking ride from ${ride.from} to ${ride.to}`,
    });
  };

  const viewReceipt = (ride) => {
    Toast.show({
      type: 'info',
      text1: 'Receipt',
      text2: `Viewing receipt for ride #${ride.id}`,
    });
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
          <Text style={styles.headerTitle}>Ride History</Text>
          <Text style={styles.headerSubtitle}>{filteredRides.length} rides</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search rides..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['all', 'completed', 'cancelled', 'ongoing'].map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterButton,
                  selectedFilter === filter && styles.activeFilter
                ]}
                onPress={() => setSelectedFilter(filter)}
              >
                <Text style={[
                  styles.filterText,
                  selectedFilter === filter && styles.activeFilterText
                ]}>
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Ride List */}
        <View style={styles.rideList}>
          {filteredRides.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>🚗</Text>
              <Text style={styles.emptyStateTitle}>No rides found</Text>
              <Text style={styles.emptyStateText}>
                {searchQuery || selectedFilter !== 'all' 
                  ? 'Try adjusting your search or filters'
                  : 'You haven\'t taken any rides yet'
                }
              </Text>
            </View>
          ) : (
            filteredRides.map((ride) => (
              <View key={ride.id} style={styles.rideCard}>
                {/* Ride Header */}
                <View style={styles.rideHeader}>
                  <View style={styles.rideRoute}>
                    <Text style={styles.rideFrom}>{ride.from}</Text>
                    <Text style={styles.rideArrow}>→</Text>
                    <Text style={styles.rideTo}>{ride.to}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(ride.status) }]}>
                    <Text style={styles.statusText}>{ride.status.toUpperCase()}</Text>
                  </View>
                </View>

                {/* Ride Details */}
                <View style={styles.rideDetails}>
                  <View style={styles.rideInfo}>
                    <Text style={styles.rideDate}>{ride.date} • {ride.time}</Text>
                    <Text style={styles.rideDriver}>Driver: {ride.driver}</Text>
                    <Text style={styles.rideVehicle}>{ride.vehicle}</Text>
                    {ride.distance && ride.duration && (
                      <Text style={styles.rideMeta}>{ride.distance} • {ride.duration}</Text>
                    )}
                  </View>
                  
                  <View style={styles.rideFareSection}>
                    <Text style={styles.rideFare}>₹{ride.fare}</Text>
                    {ride.rating && (
                      <Text style={styles.rideRating}>{getRatingStars(ride.rating)}</Text>
                    )}
                  </View>
                </View>

                {/* Action Buttons */}
                {ride.status === 'completed' && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity 
                      style={styles.actionButton}
                      onPress={() => bookAgain(ride)}
                    >
                      <Text style={styles.actionButtonText}>🔄 Book Again</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={styles.actionButton}
                      onPress={() => viewReceipt(ride)}
                    >
                      <Text style={styles.actionButtonText}>📄 Receipt</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {ride.status === 'cancelled' && (
                  <View style={styles.cancelledInfo}>
                    <Text style={styles.cancelledText}>
                      💔 This ride was cancelled
                    </Text>
                  </View>
                )}
              </View>
            ))
          )}
        </View>

        {/* Summary Stats */}
        {filteredRides.length > 0 && (
          <View style={styles.summaryStats}>
            <Text style={styles.summaryTitle}>Summary</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {filteredRides.filter(r => r.status === 'completed').length}
                </Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  ₹{filteredRides
                    .filter(r => r.status === 'completed')
                    .reduce((sum, r) => sum + r.fare, 0)
                    .toLocaleString()}
                </Text>
                <Text style={styles.statLabel}>Total Spent</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {filteredRides
                    .filter(r => r.rating)
                    .reduce((sum, r) => sum + r.rating, 0) / 
                   filteredRides.filter(r => r.rating).length || 0}
                </Text>
                <Text style={styles.statLabel}>Avg Rating</Text>
              </View>
            </View>
          </View>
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
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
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
  searchContainer: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  searchInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  filterContainer: {
    backgroundColor: 'white',
    paddingVertical: 16,
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  filterButton: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 4,
  },
  activeFilter: {
    backgroundColor: '#3B82F6',
  },
  filterText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  activeFilterText: {
    color: 'white',
  },
  rideList: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
    backgroundColor: 'white',
    borderRadius: 8,
    margin: 8,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  rideCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    marginHorizontal: 8,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rideRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rideFrom: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  rideArrow: {
    fontSize: 16,
    color: '#6B7280',
    marginHorizontal: 8,
  },
  rideTo: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
  },
  rideDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  rideInfo: {
    flex: 1,
  },
  rideDate: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  rideDriver: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 2,
  },
  rideVehicle: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  rideMeta: {
    fontSize: 12,
    color: '#6B7280',
  },
  rideFareSection: {
    alignItems: 'flex-end',
  },
  rideFare: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
    marginBottom: 4,
  },
  rideRating: {
    fontSize: 12,
    color: '#F59E0B',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  actionButtonText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  cancelledInfo: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
    alignItems: 'center',
  },
  cancelledText: {
    fontSize: 14,
    color: '#EF4444',
  },
  summaryStats: {
    backgroundColor: 'white',
    padding: 16,
    margin: 8,
    borderRadius: 8,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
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
});

export default RideHistoryScreen;
