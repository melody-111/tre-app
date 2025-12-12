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

const AdminUsersScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    blocked: 0,
    newToday: 0,
  });

  useEffect(() => {
    loadUsersData();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchQuery, selectedFilter]);

  const loadUsersData = async () => {
    try {
      // Mock users data
      const mockUsers = [
        {
          id: 1,
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@email.com',
          phone: '+91 9876543210',
          status: 'active',
          joinDate: '2024-01-10',
          totalRides: 47,
          totalSpent: 12450,
          rating: 4.8,
          lastActive: '2 hours ago',
        },
        {
          id: 2,
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane.smith@email.com',
          phone: '+91 9876543211',
          status: 'active',
          joinDate: '2024-01-08',
          totalRides: 23,
          totalSpent: 6780,
          rating: 4.6,
          lastActive: '1 day ago',
        },
        {
          id: 3,
          firstName: 'Mike',
          lastName: 'Johnson',
          email: 'mike.johnson@email.com',
          phone: '+91 9876543212',
          status: 'blocked',
          joinDate: '2024-01-05',
          totalRides: 12,
          totalSpent: 2340,
          rating: 3.2,
          lastActive: '1 week ago',
        },
        {
          id: 4,
          firstName: 'Sarah',
          lastName: 'Williams',
          email: 'sarah.williams@email.com',
          phone: '+91 9876543213',
          status: 'active',
          joinDate: '2024-01-15',
          totalRides: 8,
          totalSpent: 1890,
          rating: 4.9,
          lastActive: '30 minutes ago',
        },
        {
          id: 5,
          firstName: 'David',
          lastName: 'Brown',
          email: 'david.brown@email.com',
          phone: '+91 9876543214',
          status: 'inactive',
          joinDate: '2023-12-20',
          totalRides: 156,
          totalSpent: 45600,
          rating: 4.7,
          lastActive: '2 weeks ago',
        },
      ];
      
      setUsers(mockUsers);
      
      // Calculate stats
      setStats({
        total: mockUsers.length,
        active: mockUsers.filter(u => u.status === 'active').length,
        blocked: mockUsers.filter(u => u.status === 'blocked').length,
        newToday: mockUsers.filter(u => u.joinDate === '2024-01-15').length,
      });
      
    } catch (error) {
      console.error('Error loading users data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load users data',
      });
    }
  };

  const filterUsers = () => {
    let filtered = users;

    // Filter by status
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(user => user.status === selectedFilter);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(user =>
        user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.phone.includes(searchQuery)
      );
    }

    setFilteredUsers(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUsersData();
    setRefreshing(false);
    Toast.show({
      type: 'success',
      text1: 'Refreshed',
      text2: 'Users data updated',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'inactive': return '#F59E0B';
      case 'blocked': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const blockUser = (user) => {
    Alert.alert(
      'Block User',
      `Are you sure you want to block ${user.firstName} ${user.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Block', 
          style: 'destructive',
          onPress: () => {
            Toast.show({
              type: 'success',
              text1: 'User Blocked',
              text2: `${user.firstName} ${user.lastName} has been blocked`,
            });
            // Update user status locally
            const updatedUsers = users.map(u => 
              u.id === user.id ? { ...u, status: 'blocked' } : u
            );
            setUsers(updatedUsers);
          }
        },
      ]
    );
  };

  const unblockUser = (user) => {
    Alert.alert(
      'Unblock User',
      `Are you sure you want to unblock ${user.firstName} ${user.lastName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Unblock', 
          onPress: () => {
            Toast.show({
              type: 'success',
              text1: 'User Unblocked',
              text2: `${user.firstName} ${user.lastName} has been unblocked`,
            });
            // Update user status locally
            const updatedUsers = users.map(u => 
              u.id === user.id ? { ...u, status: 'active' } : u
            );
            setUsers(updatedUsers);
          }
        },
      ]
    );
  };

  const viewUserDetails = (user) => {
    Alert.alert(
      'User Details',
      `Name: ${user.firstName} ${user.lastName}\nEmail: ${user.email}\nPhone: ${user.phone}\nJoined: ${user.joinDate}\nTotal Rides: ${user.totalRides}\nTotal Spent: ₹${user.totalSpent}\nRating: ${user.rating}/5\nLast Active: ${user.lastActive}`,
      [{ text: 'OK' }]
    );
  };

  const sendNotification = (user) => {
    Toast.show({
      type: 'success',
      text1: 'Notification Sent',
      text2: `Notification sent to ${user.firstName} ${user.lastName}`,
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
          <Text style={styles.headerTitle}>User Management</Text>
          <TouchableOpacity style={styles.addButton}>
            <Text style={styles.addButtonText}>+ Add User</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#10B981' }]}>{stats.active}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#EF4444' }]}>{stats.blocked}</Text>
            <Text style={styles.statLabel}>Blocked</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#3B82F6' }]}>{stats.newToday}</Text>
            <Text style={styles.statLabel}>New Today</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search users..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['all', 'active', 'inactive', 'blocked'].map((filter) => (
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

        {/* Users List */}
        <View style={styles.usersList}>
          {filteredUsers.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>👥</Text>
              <Text style={styles.emptyStateTitle}>No users found</Text>
              <Text style={styles.emptyStateText}>
                {searchQuery || selectedFilter !== 'all' 
                  ? 'Try adjusting your search or filters'
                  : 'No users registered yet'
                }
              </Text>
            </View>
          ) : (
            filteredUsers.map((user) => (
              <View key={user.id} style={styles.userCard}>
                {/* User Header */}
                <View style={styles.userHeader}>
                  <View style={styles.userInfo}>
                    <View style={styles.userAvatar}>
                      <Text style={styles.userInitial}>
                        {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                      </Text>
                    </View>
                    <View style={styles.userDetails}>
                      <Text style={styles.userName}>
                        {user.firstName} {user.lastName}
                      </Text>
                      <Text style={styles.userEmail}>{user.email}</Text>
                      <Text style={styles.userPhone}>{user.phone}</Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(user.status) }]}>
                    <Text style={styles.statusText}>{user.status.toUpperCase()}</Text>
                  </View>
                </View>

                {/* User Stats */}
                <View style={styles.userStats}>
                  <View style={styles.userStat}>
                    <Text style={styles.userStatValue}>{user.totalRides}</Text>
                    <Text style={styles.userStatLabel}>Rides</Text>
                  </View>
                  <View style={styles.userStat}>
                    <Text style={styles.userStatValue}>₹{user.totalSpent.toLocaleString()}</Text>
                    <Text style={styles.userStatLabel}>Spent</Text>
                  </View>
                  <View style={styles.userStat}>
                    <Text style={styles.userStatValue}>{user.rating}</Text>
                    <Text style={styles.userStatLabel}>Rating</Text>
                  </View>
                  <View style={styles.userStat}>
                    <Text style={styles.userStatValue}>{user.lastActive}</Text>
                    <Text style={styles.userStatLabel}>Last Active</Text>
                  </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => viewUserDetails(user)}
                  >
                    <Text style={styles.actionButtonText}>👁️ View</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => sendNotification(user)}
                  >
                    <Text style={styles.actionButtonText}>📱 Notify</Text>
                  </TouchableOpacity>
                  
                  {user.status === 'blocked' ? (
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.unblockButton]}
                      onPress={() => unblockUser(user)}
                    >
                      <Text style={styles.actionButtonText}>✅ Unblock</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.blockButton]}
                      onPress={() => blockUser(user)}
                    >
                      <Text style={styles.actionButtonText}>🚫 Block</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))
          )}
        </View>

        {/* Bulk Actions */}
        {filteredUsers.length > 0 && (
          <View style={styles.bulkActions}>
            <Text style={styles.sectionTitle}>Bulk Actions</Text>
            <View style={styles.bulkButtonsContainer}>
              <TouchableOpacity style={styles.bulkButton}>
                <Text style={styles.bulkButtonText}>📧 Send Notification</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.bulkButton}>
                <Text style={styles.bulkButtonText}>📊 Export Data</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.bulkButton}>
                <Text style={styles.bulkButtonText}>🎫 Send Promo</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Summary Analytics */}
        <View style={styles.analytics}>
          <Text style={styles.sectionTitle}>User Analytics</Text>
          <View style={styles.analyticsGrid}>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsValue}>₹2,45,670</Text>
              <Text style={styles.analyticsLabel}>Total Revenue</Text>
            </View>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsValue}>4.7</Text>
              <Text style={styles.analyticsLabel}>Avg Rating</Text>
            </View>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsValue}>89%</Text>
              <Text style={styles.analyticsLabel}>Retention Rate</Text>
            </View>
            <View style={styles.analyticsItem}>
              <Text style={styles.analyticsValue}>12.5</Text>
              <Text style={styles.analyticsLabel}>Avg Rides/User</Text>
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
  usersList: {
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
  userCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    marginHorizontal: 8,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userInitial: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  userPhone: {
    fontSize: 14,
    color: '#6B7280',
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
  userStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  userStat: {
    alignItems: 'center',
  },
  userStatValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  userStatLabel: {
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
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  blockButton: {
    backgroundColor: '#FEE2E2',
  },
  unblockButton: {
    backgroundColor: '#D1FAE5',
  },
  actionButtonText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  bulkActions: {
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
  bulkButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bulkButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  bulkButtonText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  analytics: {
    backgroundColor: 'white',
    padding: 16,
    margin: 8,
    borderRadius: 8,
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

export default AdminUsersScreen;
