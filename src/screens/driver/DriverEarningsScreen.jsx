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
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DriverEarningsScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [earnings, setEarnings] = useState({
    today: 0,
    week: 0,
    month: 0,
    total: 0,
  });
  const [recentEarnings, setRecentEarnings] = useState([]);
  const [stats, setStats] = useState({
    totalRides: 0,
    averageRating: 0,
    totalDistance: 0,
    onlineHours: 0,
  });

  useEffect(() => {
    loadEarningsData();
  }, []);

  const loadEarningsData = async () => {
    try {
      // Mock earnings data
      setEarnings({
        today: 1250,
        week: 8750,
        month: 32500,
        total: 125000,
      });

      setStats({
        totalRides: 247,
        averageRating: 4.8,
        totalDistance: 2840,
        onlineHours: 156,
      });

      // Mock recent earnings
      setRecentEarnings([
        {
          id: 1,
          date: '2024-01-15',
          time: '09:30 AM',
          from: 'Airport',
          to: 'City Center',
          fare: 450,
          commission: 45,
          netEarning: 405,
          distance: '22 km',
          duration: '45 min',
        },
        {
          id: 2,
          date: '2024-01-15',
          time: '08:15 AM',
          from: 'Home',
          to: 'Office Complex',
          fare: 180,
          commission: 18,
          netEarning: 162,
          distance: '8.5 km',
          duration: '25 min',
        },
        {
          id: 3,
          date: '2024-01-14',
          time: '07:45 PM',
          from: 'Mall',
          to: 'Residential Area',
          fare: 220,
          commission: 22,
          netEarning: 198,
          distance: '12 km',
          duration: '35 min',
        },
        {
          id: 4,
          date: '2024-01-14',
          time: '06:30 PM',
          from: 'Hospital',
          to: 'Railway Station',
          fare: 150,
          commission: 15,
          netEarning: 135,
          distance: '7 km',
          duration: '20 min',
        },
        {
          id: 5,
          date: '2024-01-14',
          time: '02:15 PM',
          from: 'School',
          to: 'Home',
          fare: 100,
          commission: 10,
          netEarning: 90,
          distance: '5 km',
          duration: '15 min',
        },
      ]);

    } catch (error) {
      console.error('Error loading earnings data:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load earnings data',
      });
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEarningsData();
    setRefreshing(false);
    Toast.show({
      type: 'success',
      text1: 'Refreshed',
      text2: 'Earnings data updated',
    });
  };

  const getCurrentEarning = () => {
    return earnings[selectedPeriod] || 0;
  };

  const withdrawEarnings = () => {
    Toast.show({
      type: 'info',
      text1: 'Withdraw Request',
      text2: 'Withdrawal request will be processed within 24 hours',
    });
  };

  const viewStatement = () => {
    Toast.show({
      type: 'info',
      text1: 'Statement',
      text2: 'Generating detailed earnings statement...',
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
          <Text style={styles.headerTitle}>Earnings</Text>
          <TouchableOpacity style={styles.withdrawButton} onPress={withdrawEarnings}>
            <Text style={styles.withdrawButtonText}>💰 Withdraw</Text>
          </TouchableOpacity>
        </View>

        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {['today', 'week', 'month', 'total'].map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                selectedPeriod === period && styles.activePeriod
              ]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text style={[
                styles.periodText,
                selectedPeriod === period && styles.activePeriodText
              ]}>
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Main Earnings Display */}
        <View style={styles.mainEarnings}>
          <Text style={styles.earningsLabel}>
            {selectedPeriod === 'today' ? 'Today\'s Earnings' :
             selectedPeriod === 'week' ? 'This Week' :
             selectedPeriod === 'month' ? 'This Month' : 'Total Earnings'}
          </Text>
          <Text style={styles.earningsAmount}>₹{getCurrentEarning().toLocaleString()}</Text>
          
          {selectedPeriod === 'today' && (
            <View style={styles.todayStats}>
              <View style={styles.todayStat}>
                <Text style={styles.todayStatValue}>8</Text>
                <Text style={styles.todayStatLabel}>Rides</Text>
              </View>
              <View style={styles.todayStat}>
                <Text style={styles.todayStatValue}>6.5h</Text>
                <Text style={styles.todayStatLabel}>Online</Text>
              </View>
              <View style={styles.todayStat}>
                <Text style={styles.todayStatValue}>₹156</Text>
                <Text style={styles.todayStatLabel}>Avg/Ride</Text>
              </View>
            </View>
          )}
        </View>

        {/* Performance Stats */}
        <View style={styles.performanceStats}>
          <Text style={styles.sectionTitle}>Performance Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.totalRides}</Text>
              <Text style={styles.statLabel}>Total Rides</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.averageRating}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.totalDistance} km</Text>
              <Text style={styles.statLabel}>Distance</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.onlineHours}h</Text>
              <Text style={styles.statLabel}>Online Time</Text>
            </View>
          </View>
        </View>

        {/* Earnings Breakdown */}
        <View style={styles.earningsBreakdown}>
          <Text style={styles.sectionTitle}>Earnings Breakdown</Text>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Gross Earnings</Text>
            <Text style={styles.breakdownValue}>₹{(getCurrentEarning() * 1.1).toFixed(0)}</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Platform Commission (10%)</Text>
            <Text style={styles.breakdownValue}>-₹{(getCurrentEarning() * 0.1).toFixed(0)}</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Incentives & Bonuses</Text>
            <Text style={styles.breakdownValue}>+₹{(getCurrentEarning() * 0.05).toFixed(0)}</Text>
          </View>
          <View style={[styles.breakdownItem, styles.netEarnings]}>
            <Text style={styles.breakdownLabelBold}>Net Earnings</Text>
            <Text style={styles.breakdownValueBold}>₹{getCurrentEarning()}</Text>
          </View>
        </View>

        {/* Recent Rides */}
        <View style={styles.recentRides}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Rides</Text>
            <TouchableOpacity onPress={viewStatement}>
              <Text style={styles.viewAllText}>View Statement</Text>
            </TouchableOpacity>
          </View>
          
          {recentEarnings.map((ride) => (
            <View key={ride.id} style={styles.rideCard}>
              <View style={styles.rideHeader}>
                <View style={styles.rideRoute}>
                  <Text style={styles.rideFrom}>{ride.from}</Text>
                  <Text style={styles.rideArrow}>→</Text>
                  <Text style={styles.rideTo}>{ride.to}</Text>
                </View>
                <Text style={styles.rideEarning}>₹{ride.netEarning}</Text>
              </View>
              
              <View style={styles.rideDetails}>
                <Text style={styles.rideDateTime}>{ride.date} • {ride.time}</Text>
                <Text style={styles.rideMeta}>{ride.distance} • {ride.duration}</Text>
              </View>
              
              <View style={styles.rideFinancials}>
                <Text style={styles.rideFare}>Fare: ₹{ride.fare}</Text>
                <Text style={styles.rideCommission}>Commission: ₹{ride.commission}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>📊</Text>
              <Text style={styles.actionText}>Detailed Report</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>🎯</Text>
              <Text style={styles.actionText}>Set Goals</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>💳</Text>
              <Text style={styles.actionText}>Payment History</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>📄</Text>
              <Text style={styles.actionText}>Tax Documents</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tips Section */}
        <View style={styles.tipsSection}>
          <Text style={styles.sectionTitle}>💡 Earning Tips</Text>
          <View style={styles.tip}>
            <Text style={styles.tipText}>
              🕐 Drive during peak hours (7-10 AM, 6-9 PM) for higher fares
            </Text>
          </View>
          <View style={styles.tip}>
            <Text style={styles.tipText}>
              ⭐ Maintain high ratings to get more ride requests
            </Text>
          </View>
          <View style={styles.tip}>
            <Text style={styles.tipText}>
              🎯 Complete daily goals to earn bonus incentives
            </Text>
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
  withdrawButton: {
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  withdrawButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8,
  },
  periodButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  activePeriod: {
    backgroundColor: '#3B82F6',
  },
  periodText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  activePeriodText: {
    color: 'white',
  },
  mainEarnings: {
    backgroundColor: 'white',
    padding: 24,
    alignItems: 'center',
    marginBottom: 8,
  },
  earningsLabel: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  earningsAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#10B981',
    marginBottom: 16,
  },
  todayStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  todayStat: {
    alignItems: 'center',
  },
  todayStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  todayStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  performanceStats: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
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
  earningsBreakdown: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8,
  },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  netEarnings: {
    borderTopWidth: 2,
    borderTopColor: '#10B981',
    borderBottomWidth: 0,
    paddingTop: 12,
  },
  breakdownLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  breakdownValue: {
    fontSize: 14,
    color: '#374151',
  },
  breakdownLabelBold: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  breakdownValueBold: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
  },
  recentRides: {
    backgroundColor: 'white',
    padding: 16,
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
    borderLeftColor: '#10B981',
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
  rideEarning: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
  },
  rideDetails: {
    marginBottom: 8,
  },
  rideDateTime: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  rideMeta: {
    fontSize: 12,
    color: '#6B7280',
  },
  rideFinancials: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rideFare: {
    fontSize: 12,
    color: '#374151',
  },
  rideCommission: {
    fontSize: 12,
    color: '#EF4444',
  },
  quickActions: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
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
  tipsSection: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8,
  },
  tip: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  tipText: {
    fontSize: 14,
    color: '#92400E',
  },
});

export default DriverEarningsScreen;
