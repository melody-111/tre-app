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
  Alert,
} from 'react-native';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AdminDriversScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [drivers, setDrivers] = useState([]);
  const [filteredDrivers, setFilteredDrivers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    blocked: 0,
    online: 0,
  });

  useEffect(() => {
    loadDriversData();
  }, []);

  useEffect(() => {
    filterDrivers();
  }, [drivers, searchQuery, selectedFilter]);

  const loadDriversData = async () => {
    try {
      // Mock drivers data
      const mockDrivers = [
        {
          id: 1,
          firstName: 'Rajesh',
          lastName: 'Kumar',
          email: 'rajesh.kumar@email.com',
          phone: '+91 9876543210',
          status: 'active',
          isOnline: true,
          joinDate: '2024-01-05',
          vehicleType: 'Auto',
          vehicleNumber: 'MH 12 AB 1234',
          licenseNumber: 'DL123456789',
          totalRides: 247,
          totalEarnings: 125000,
          rating: 4.8,
          lastActive: '5 minutes ago',
          documentsVerified: true,
        },
        {
          id: 2,
          firstName: 'Amit',
          lastName: 'Singh',
          email: 'amit.singh@email.com',
          phone: '+91 9876543211',
          status: 'active',
          isOnline: false,
          joinDate: '2024-01-03',
          vehicleType: 'Sedan',
          vehicleNumber: 'MH 14 CD 5678',
          licenseNumber: 'DL987654321',
          totalRides: 189,
          totalEarnings: 98500,
          rating: 4.6,
          lastActive: '2 hours ago',
          documentsVerified: true,
        },
        {
          id: 3,
          firstName: 'Suresh',
          lastName: 'Yadav',
          email: 'suresh.yadav@email.com',
          phone: '+91 9876543212',
          status: 'pending',
          isOnline: false,
          joinDate: '2024-01-15',
          vehicleType: 'Auto',
          vehicleNumber: 'MH 11 EF 9012',
          licenseNumber: 'DL456789123',
          totalRides: 0,
          totalEarnings: 0,
          rating: 0,
          lastActive: 'Never',
          documentsVerified: false,
        },
        {
          id: 4,
          firstName: 'Vikram',
          lastName: 'Patil',
          email: 'vikram.patil@email.com',
          phone: '+91 9876543213',
          status: 'blocked',
          isOnline: false,
          joinDate: '2023-12-20',
          vehicleType: 'Auto',
          vehicleNumber: 'MH 13 GH 3456',
          licenseNumber: 'DL789123456',
          totalRides: 45,
          totalEarnings: 18900,
          rating: 3.2,
          lastActive: '1 week ago',
          documentsVerified: true,
        },
        {
          id: 5,
          firstName: 'Ravi',
          lastName: 'Sharma',
          email: 'ravi.sharma@email.com',
          phone: '+91 9876543214',
          status: 'active',
          isOnline: true,
          joinDate: '2024-01-01',
          vehicleType: 'SUV',
          vehicleNumber: 'MH 15 IJ 7890',
          licenseNumber: 'DL321654987',
          totalRides: 312,
          totalEarnings: 187500,
          rating: 4.9,
          lastActive: '1 minute ago',
          documentsVerified: true,
        },
      ];
      
      setDrivers(mockDrivers);
      
      // Calculate stats
      setStats({
        total: mockDrivers.length,
        active: mockDrivers.filter(d => d.status === 'active').length,
        pending: mockDrivers.filter(d => d.status === 'pending').length,
        blocked: mockDrivers.filter(d => d.status === 'blocked').length,
        online: mockDrivers.filter(d => d.isOnline).length,
      });
      
    } catch (error) {
      console.error('Error loading drivers data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load drivers data',
      });
    }
  };

  const filterDrivers = () => {
    let filtered = drivers;

    // Filter by status
    if (selectedFilter !== 'all') {
      if (selectedFilter === 'online') {
        filtered = filtered.filter(driver => driver.isOnline);
      } else {
        filtered = filtered.filter(driver => driver.status === selectedFilter);
      }
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(driver =>
        driver.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        driver.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        driver.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        driver.phone.includes(searchQuery) ||
        driver.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredDrivers(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDriversData();
    setRefreshing(false);
    Toast.show({
      type: 'success',
      text1: 'Refreshed',
      text2: 'Drivers data updated',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'blocked': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const approveDriver = (driver) => {
    Alert.alert(
      'Approve Driver',
      `Are you sure you want to approve ${driver.firstName} ${driver.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Approve', 
          onPress: () => {
            Toast.show({
              type: 'success',
              text1: 'Driver Approved',
              text2: `${driver.firstName} ${driver.lastName} has been approved`,
            });
            // Update driver status locally
            const updatedDrivers = drivers.map(d => 
              d.id === driver.id ? { ...d, status: 'active', documentsVerified: true } : d
            );
            setDrivers(updatedDrivers);
          }
        },
      ]
    );
  };

  const blockDriver = (driver) => {
    Alert.alert(
      'Block Driver',
      `Are you sure you want to block ${driver.firstName} ${driver.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Block', 
          style: 'destructive',
          onPress: () => {
            Toast.show({
              type: 'success',
              text1: 'Driver Blocked',
              text2: `${driver.firstName} ${driver.lastName} has been blocked`,
            });
            // Update driver status locally
            const updatedDrivers = drivers.map(d => 
              d.id === driver.id ? { ...d, status: 'blocked', isOnline: false } : d
            );
            setDrivers(updatedDrivers);
          }
        },
      ]
    );
  };

  const unblockDriver = (driver) => {
    Alert.alert(
      'Unblock Driver',
      `Are you sure you want to unblock ${driver.firstName} ${driver.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Unblock', 
          onPress: () => {
            Toast.show({
              type: 'success',
              text1: 'Driver Unblocked',
              text2: `${driver.firstName} ${driver.lastName} has been unblocked`,
            });
            // Update driver status locally
            const updatedDrivers = drivers.map(d => 
              d.id === driver.id ? { ...d, status: 'active' } : d
            );
            setDrivers(updatedDrivers);
          }
        },
      ]
    );
  };

  const viewDriverDetails = (driver) => {
    Alert.alert(
      'Driver Details',
      `Name: ${driver.firstName} ${driver.lastName}\nEmail: ${driver.email}\nPhone: ${driver.phone}\nVehicle: ${driver.vehicleType} - ${driver.vehicleNumber}\nLicense: ${driver.licenseNumber}\nJoined: ${driver.joinDate}\nTotal Rides: ${driver.totalRides}\nTotal Earnings: ₹${driver.totalEarnings}\nRating: ${driver.rating}/5\nDocuments: ${driver.documentsVerified ? 'Verified' : 'Pending'}\nLast Active: ${driver.lastActive}`,
      [{ text: 'OK' }]
    );
  };

  const viewDocuments = (driver) => {
    Toast.show({
      type: 'info',
      text1: 'Documents',
      text2: `Viewing documents for ${driver.firstName} ${driver.lastName}`,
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
          <Text style={styles.headerTitle}>Driver Management</Text>
          <TouchableOpacity style={styles.addButton}>
            <Text style={styles.addButtonText}>+ Add Driver</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Drivers</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#10B981' }]}>{stats.active}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#F59E0B' }]}>{stats.pending}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#EF4444' }]}>{stats.blocked}</Text>
            <Text style={styles.statLabel}>Blocked</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#3B82F6' }]}>{stats.online}</Text>
            <Text style={styles.statLabel}>Online Now</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search drivers..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['all', 'active', 'pending', 'blocked', 'online'].map((filter) => (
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

        {/* Drivers List */}
        <View style={styles.driversList}>
          {filteredDrivers.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>🚗</Text>
              <Text style={styles.emptyStateTitle}>No drivers found</Text>
              <Text style={styles.emptyStateText}>
                {searchQuery || selectedFilter !== 'all' 
                  ? 'Try adjusting your search or filters'
                  : 'No drivers registered yet'
                }
              </Text>
            </View>
          ) : (
            filteredDrivers.map((driver) => (
              <View key={driver.id} style={styles.driverCard}>
                {/* Driver Header */}
                <View style={styles.driverHeader}>
                  <View style={styles.driverInfo}>
                    <View style={styles.driverAvatar}>
                      <Text style={styles.driverInitial}>
                        {driver.firstName.charAt(0)}{driver.lastName.charAt(0)}
                      </Text>
                      {driver.isOnline && <View style={styles.onlineIndicator} />}
                    </View>
                    <View style={styles.driverDetails}>
                      <Text style={styles.driverName}>
                        {driver.firstName} {driver.lastName}
                      </Text>
                      <Text style={styles.driverEmail}>{driver.email}</Text>
                      <Text style={styles.driverPhone}>{driver.phone}</Text>
                      <Text style={styles.driverVehicle}>
                        {driver.vehicleType} - {driver.vehicleNumber}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.statusContainer}>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(driver.status) }]}>
                      <Text style={styles.statusText}>{driver.status.toUpperCase()}</Text>
                    </View>
                    {driver.isOnline && (
                      <Text style={styles.onlineText}>🟢 Online</Text>
                    )}
                  </View>
                </View>

                {/* Driver Stats */}
                <View style={styles.driverStats}>
                  <View style={styles.driverStat}>
                    <Text style={styles.driverStatValue}>{driver.totalRides}</Text>
                    <Text style={styles.driverStatLabel}>Rides</Text>
                  </View>
                  <View style={styles.driverStat}>
                    <Text style={styles.driverStatValue}>₹{driver.totalEarnings.toLocaleString()}</Text>
                    <Text style={styles.driverStatLabel}>Earnings</Text>
                  </View>
                  <View style={styles.driverStat}>
                    <Text style={styles.driverStatValue}>{driver.rating || 'N/A'}</Text>
                    <Text style={styles.driverStatLabel}>Rating</Text>
                  </View>
                  <View style={styles.driverStat}>
                    <Text style={styles.driverStatValue}>
                      {driver.documentsVerified ? '✅' : '⏳'}
                    </Text>
                    <Text style={styles.driverStatLabel}>Documents</Text>
                  </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => viewDriverDetails(driver)}
                  >
                    <Text style={styles.actionButtonText}>👁️ View</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => viewDocuments(driver)}
                  >
                    <Text style={styles.actionButtonText}>📄 Docs</Text>
                  </TouchableOpacity>
                  
                  {driver.status === 'pending' && (
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.approveButton]}
                      onPress={() => approveDriver(driver)}
                    >
                      <Text style={styles.actionButtonText}>✅ Approve</Text>
                    </TouchableOpacity>
                  )}
                  
                  {driver.status === 'blocked' ? (
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.unblockButton]}
                      onPress={() => unblockDriver(driver)}
                    >
                      <Text style={styles.actionButtonText}>✅ Unblock</Text>
                    </TouchableOpacity>
                  ) : driver.status === 'active' && (
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.blockButton]}
                      onPress={() => blockDriver(driver)}
                    >
                      <Text style={styles.actionButtonText}>🚫 Block</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))
          )}
        </View>

        {/* Driver Analytics */}
        <View style={styles.analytics}>
          <Text style={styles.sectionTitle}>Driver Analytics</Text>
          <View style={styles.analyticsGrid}>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsValue}>₹4,29,900</Text>
              <Text style={styles.analyticsLabel}>Total Earnings</Text>
            </View>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsValue}>4.6</Text>
              <Text style={styles.analyticsLabel}>Avg Rating</Text>
            </View>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsValue}>87%</Text>
              <Text style={styles.analyticsLabel}>Acceptance Rate</Text>
            </View>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsValue}>156</Text>
              <Text style={styles.analyticsLabel}>Avg Rides/Driver</Text>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  addButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 12,
    margin: 2,
    borderRadius: 8,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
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
  driversList: {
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
  driverCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    marginHorizontal: 8,
  },
  driverHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  driverAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    position: 'relative',
  },
  driverInitial: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: 'white',
  },
  driverDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  driverEmail: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  driverPhone: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  driverVehicle: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '500',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
  },
  onlineText: {
    fontSize: 10,
    color: '#10B981',
    fontWeight: '600',
  },
  driverStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  driverStat: {
    alignItems: 'center',
  },
  driverStatValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  driverStatLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  approveButton: {
    backgroundColor: '#D1FAE5',
  },
  blockButton: {
    backgroundColor: '#FEE2E2',
  },
  unblockButton: {
    backgroundColor: '#D1FAE5',
  },
  actionButtonText: {
    fontSize: 11,
    color: '#374151',
    fontWeight: '500',
  },
  analytics: {
    backgroundColor: 'white',
    padding: 16,
    margin: 8,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  analyticsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  analyticsItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
  },
  analyticsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  analyticsLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
});

export default AdminDriversScreen;
