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
} from 'react-native';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AdminDashboardScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDrivers: 0,
    activeRides: 0,
    todayRevenue: 0,
    totalRides: 0,
    emergencyAlerts: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [systemHealth, setSystemHealth] = useState({
    server: 'online',
    database: 'online',
    payments: 'online',
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Mock data - in real app, fetch from API
      setStats({
        totalUsers: 1247,
        totalDrivers: 89,
        activeRides: 23,
        todayRevenue: 45670,
        totalRides: 8934,
        emergencyAlerts: 2,
      });

      setRecentActivity([
        { id: 1, type: 'user_registration', message: 'New user registered: John Doe', time: '2 min ago' },
        { id: 2, type: 'ride_completed', message: 'Ride completed: ₹250 earned', time: '5 min ago' },
        { id: 3, type: 'driver_approved', message: 'Driver approved: Rajesh Kumar', time: '10 min ago' },
        { id: 4, type: 'emergency_alert', message: '🚨 SOS Alert from User ID: 1234', time: '15 min ago' },
        { id: 5, type: 'payment_received', message: 'Payment received: ₹1,250', time: '20 min ago' },
      ]);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load dashboard data',
      });
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
    Toast.show({
      type: 'success',
      text1: 'Refreshed',
      text2: 'Dashboard data updated',
    });
  };

  const handleEmergencyAlert = () => {
    Alert.alert(
      '🚨 Emergency Alerts',
      `You have ${stats.emergencyAlerts} active emergency alerts`,
      [
        { text: 'View All', onPress: () => console.log('Navigate to emergency alerts') },
        { text: 'Dismiss', style: 'cancel' },
      ]
    );
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'user_registration': return '👤';
      case 'ride_completed': return '✅';
      case 'driver_approved': return '🚗';
      case 'emergency_alert': return '🚨';
      case 'payment_received': return '💰';
      default: return '📱';
    }
  };

  const getHealthColor = (status) => {
    return status === 'online' ? '#10B981' : '#EF4444';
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
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
          <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
            <Text style={styles.refreshButtonText}>🔄</Text>
          </TouchableOpacity>
        </View>

        {/* System Health */}
        <View style={styles.systemHealth}>
          <Text style={styles.sectionTitle}>System Health</Text>
          <View style={styles.healthGrid}>
            <View style={styles.healthItem}>
              <View style={[styles.healthIndicator, { backgroundColor: getHealthColor(systemHealth.server) }]} />
              <Text style={styles.healthLabel}>Server</Text>
            </View>
            <View style={styles.healthItem}>
              <View style={[styles.healthIndicator, { backgroundColor: getHealthColor(systemHealth.database) }]} />
              <Text style={styles.healthLabel}>Database</Text>
            </View>
            <View style={styles.healthItem}>
              <View style={[styles.healthIndicator, { backgroundColor: getHealthColor(systemHealth.payments) }]} />
              <Text style={styles.healthLabel}>Payments</Text>
            </View>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalUsers}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
            <Text style={styles.statChange}>+12 today</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalDrivers}</Text>
            <Text style={styles.statLabel}>Total Drivers</Text>
            <Text style={styles.statChange}>+3 today</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#3B82F6' }]}>{stats.activeRides}</Text>
            <Text style={styles.statLabel}>Active Rides</Text>
            <Text style={styles.statChange}>Live</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#10B981' }]}>₹{stats.todayRevenue.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Today Revenue</Text>
            <Text style={styles.statChange}>+15% vs yesterday</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalRides}</Text>
            <Text style={styles.statLabel}>Total Rides</Text>
            <Text style={styles.statChange}>All time</Text>
          </View>
          
          <TouchableOpacity style={[styles.statCard, styles.alertCard]} onPress={handleEmergencyAlert}>
            <Text style={[styles.statValue, { color: '#EF4444' }]}>{stats.emergencyAlerts}</Text>
            <Text style={styles.statLabel}>Emergency Alerts</Text>
            <Text style={[styles.statChange, { color: '#EF4444' }]}>🚨 Active</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>👥</Text>
              <Text style={styles.actionText}>Manage Users</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>🚗</Text>
              <Text style={styles.actionText}>Manage Drivers</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>🚕</Text>
              <Text style={styles.actionText}>Live Rides</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>💰</Text>
              <Text style={styles.actionText}>Revenue</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>📊</Text>
              <Text style={styles.actionText}>Analytics</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>⚙️</Text>
              <Text style={styles.actionText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.recentActivity}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {recentActivity.map((activity) => (
            <View key={activity.id} style={styles.activityItem}>
              <Text style={styles.activityIcon}>{getActivityIcon(activity.type)}</Text>
              <View style={styles.activityContent}>
                <Text style={styles.activityMessage}>{activity.message}</Text>
                <Text style={styles.activityTime}>{activity.time}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Performance Metrics */}
        <View style={styles.performanceMetrics}>
          <Text style={styles.sectionTitle}>Performance Metrics</Text>
          
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Average Response Time</Text>
            <Text style={styles.metricValue}>2.3s</Text>
          </View>
          
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>Driver Acceptance Rate</Text>
            <Text style={styles.metricValue}>87%</Text>
          </View>
          
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>User Satisfaction</Text>
            <Text style={styles.metricValue}>4.6/5</Text>
          </View>
          
          <View style={styles.metricRow}>
            <Text style={styles.metricLabel}>System Uptime</Text>
            <Text style={styles.metricValue}>99.9%</Text>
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
  refreshButton: {
    padding: 8,
  },
  refreshButtonText: {
    fontSize: 20,
  },
  systemHealth: {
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
  healthGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  healthItem: {
    alignItems: 'center',
  },
  healthIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  healthLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
  },
  statCard: {
    width: '48%',
    backgroundColor: 'white',
    padding: 16,
    margin: 4,
    borderRadius: 8,
    alignItems: 'center',
  },
  alertCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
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
    textAlign: 'center',
  },
  statChange: {
    fontSize: 10,
    color: '#10B981',
    marginTop: 2,
  },
  quickActions: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '30%',
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: '#374151',
    textAlign: 'center',
  },
  recentActivity: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  activityIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityMessage: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  performanceMetrics: {
    padding: 16,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  metricLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
});

export default AdminDashboardScreen;
