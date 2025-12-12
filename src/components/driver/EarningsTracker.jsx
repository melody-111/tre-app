import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');

const EarningsTracker = ({ driverData }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [earningsData, setEarningsData] = useState(null);

  const periods = [
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
    { id: 'year', label: 'This Year' }
  ];

  const rideTypeEarnings = {
    ride: {
      name: 'Local Rides',
      icon: '🚗',
      color: '#3B82F6',
      earnings: 1250,
      rides: 15,
      avgFare: 83
    },
    rental: {
      name: 'Rentals',
      icon: '⏰',
      color: '#10B981',
      earnings: 2200,
      rides: 3,
      avgFare: 733
    },
    outstation: {
      name: 'Outstation',
      icon: '🛣️',
      color: '#8B5CF6',
      earnings: 3500,
      rides: 2,
      avgFare: 1750
    },
    airport: {
      name: 'Airport',
      icon: '✈️',
      color: '#0EA5E9',
      earnings: 900,
      rides: 2,
      avgFare: 450
    },
    railway: {
      name: 'Railway',
      icon: '🚂',
      color: '#059669',
      earnings: 540,
      rides: 3,
      avgFare: 180
    },
    trip: {
      name: 'Multi-Trip',
      icon: '🗺️',
      color: '#DC2626',
      earnings: 850,
      rides: 1,
      avgFare: 850
    },
    subscription: {
      name: 'Premium',
      icon: '👑',
      color: '#F59E0B',
      earnings: 680,
      rides: 4,
      avgFare: 170
    }
  };

  const mockEarningsData = {
    today: {
      totalEarnings: 1250,
      totalRides: 15,
      onlineHours: 8.5,
      avgRating: 4.8,
      tips: 120,
      incentives: 200,
      rideTypes: {
        ride: { earnings: 800, rides: 12 },
        airport: { earnings: 450, rides: 1 },
        subscription: { earnings: 0, rides: 0 },
        rental: { earnings: 0, rides: 0 },
        outstation: { earnings: 0, rides: 0 },
        railway: { earnings: 0, rides: 0 },
        trip: { earnings: 0, rides: 0 }
      }
    },
    week: {
      totalEarnings: 9920,
      totalRides: 45,
      onlineHours: 42,
      avgRating: 4.7,
      tips: 580,
      incentives: 800,
      rideTypes: rideTypeEarnings
    },
    month: {
      totalEarnings: 42500,
      totalRides: 180,
      onlineHours: 168,
      avgRating: 4.8,
      tips: 2400,
      incentives: 3200,
      rideTypes: rideTypeEarnings
    },
    year: {
      totalEarnings: 485000,
      totalRides: 2100,
      onlineHours: 1950,
      avgRating: 4.8,
      tips: 28000,
      incentives: 35000,
      rideTypes: rideTypeEarnings
    }
  };

  useEffect(() => {
    setEarningsData(mockEarningsData[selectedPeriod]);
  }, [selectedPeriod]);

  const getTopRideType = () => {
    if (!earningsData?.rideTypes) return null;
    
    const rideTypes = Object.entries(earningsData.rideTypes);
    const topType = rideTypes.reduce((max, [key, data]) => 
      data.earnings > max.earnings ? { key, ...data } : max, 
      { earnings: 0 }
    );
    
    return topType.earnings > 0 ? topType : null;
  };

  const renderEarningsCard = () => (
    <View style={styles.earningsCard}>
      <View style={styles.earningsHeader}>
        <Text style={styles.earningsTitle}>Total Earnings</Text>
        <Text style={styles.earningsPeriod}>{periods.find(p => p.id === selectedPeriod)?.label}</Text>
      </View>
      
      <Text style={styles.earningsAmount}>₹{earningsData?.totalEarnings?.toLocaleString()}</Text>
      
      <View style={styles.earningsStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{earningsData?.totalRides}</Text>
          <Text style={styles.statLabel}>Rides</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{earningsData?.onlineHours}h</Text>
          <Text style={styles.statLabel}>Online</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>⭐ {earningsData?.avgRating}</Text>
          <Text style={styles.statLabel}>Rating</Text>
        </View>
      </View>
    </View>
  );

  const renderBreakdown = () => (
    <View style={styles.breakdownCard}>
      <Text style={styles.breakdownTitle}>Earnings Breakdown</Text>
      
      <View style={styles.breakdownItem}>
        <Text style={styles.breakdownLabel}>Ride Earnings</Text>
        <Text style={styles.breakdownValue}>₹{(earningsData?.totalEarnings - earningsData?.tips - earningsData?.incentives)?.toLocaleString()}</Text>
      </View>
      
      <View style={styles.breakdownItem}>
        <Text style={styles.breakdownLabel}>Tips</Text>
        <Text style={[styles.breakdownValue, styles.tipsValue]}>₹{earningsData?.tips?.toLocaleString()}</Text>
      </View>
      
      <View style={styles.breakdownItem}>
        <Text style={styles.breakdownLabel}>Incentives</Text>
        <Text style={[styles.breakdownValue, styles.incentivesValue]}>₹{earningsData?.incentives?.toLocaleString()}</Text>
      </View>
      
      <View style={styles.breakdownDivider} />
      
      <View style={styles.breakdownItem}>
        <Text style={styles.breakdownTotalLabel}>Total Earnings</Text>
        <Text style={styles.breakdownTotalValue}>₹{earningsData?.totalEarnings?.toLocaleString()}</Text>
      </View>
    </View>
  );

  const renderRideTypeBreakdown = () => {
    if (!earningsData?.rideTypes) return null;
    
    const topRideType = getTopRideType();
    
    return (
      <View style={styles.rideTypesCard}>
        <Text style={styles.rideTypesTitle}>Ride Types Performance</Text>
        
        {topRideType && (
          <View style={styles.topPerformerBadge}>
            <Text style={styles.topPerformerText}>
              🏆 Top Performer: {rideTypeEarnings[topRideType.key]?.name}
            </Text>
          </View>
        )}
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {Object.entries(earningsData.rideTypes).map(([key, data]) => {
            const rideInfo = rideTypeEarnings[key];
            if (!rideInfo || data.earnings === 0) return null;
            
            return (
              <View key={key} style={[styles.rideTypeCard, { borderLeftColor: rideInfo.color }]}>
                <View style={styles.rideTypeHeader}>
                  <Text style={styles.rideTypeIcon}>{rideInfo.icon}</Text>
                  <Text style={styles.rideTypeName}>{rideInfo.name}</Text>
                </View>
                
                <Text style={styles.rideTypeEarnings}>₹{data.earnings?.toLocaleString()}</Text>
                
                <View style={styles.rideTypeStats}>
                  <View style={styles.rideTypeStat}>
                    <Text style={styles.rideTypeStatValue}>{data.rides}</Text>
                    <Text style={styles.rideTypeStatLabel}>Rides</Text>
                  </View>
                  <View style={styles.rideTypeStat}>
                    <Text style={styles.rideTypeStatValue}>₹{Math.round(data.earnings / data.rides)}</Text>
                    <Text style={styles.rideTypeStatLabel}>Avg</Text>
                  </View>
                </View>
                
                <View style={styles.rideTypeProgress}>
                  <View 
                    style={[
                      styles.rideTypeProgressBar, 
                      { 
                        backgroundColor: rideInfo.color,
                        width: `${(data.earnings / earningsData.totalEarnings) * 100}%`
                      }
                    ]} 
                  />
                </View>
                
                <Text style={styles.rideTypePercentage}>
                  {((data.earnings / earningsData.totalEarnings) * 100).toFixed(1)}% of total
                </Text>
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const renderInsights = () => {
    const topRideType = getTopRideType();
    const avgPerRide = earningsData ? Math.round(earningsData.totalEarnings / earningsData.totalRides) : 0;
    const avgPerHour = earningsData ? Math.round(earningsData.totalEarnings / earningsData.onlineHours) : 0;
    
    return (
      <View style={styles.insightsCard}>
        <Text style={styles.insightsTitle}>Insights & Tips</Text>
        
        <View style={styles.insightItem}>
          <Text style={styles.insightIcon}>💡</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightText}>
              Your average earning per ride is ₹{avgPerRide}
            </Text>
          </View>
        </View>
        
        <View style={styles.insightItem}>
          <Text style={styles.insightIcon}>⚡</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightText}>
              You earn ₹{avgPerHour} per hour on average
            </Text>
          </View>
        </View>
        
        {topRideType && (
          <View style={styles.insightItem}>
            <Text style={styles.insightIcon}>🎯</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightText}>
                {rideTypeEarnings[topRideType.key]?.name} rides are your most profitable
              </Text>
            </View>
          </View>
        )}
        
        <View style={styles.insightItem}>
          <Text style={styles.insightIcon}>📈</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightText}>
              Focus on airport and outstation rides for higher earnings
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Period Selector */}
      <View style={styles.periodSelector}>
        {periods.map((period) => (
          <TouchableOpacity
            key={period.id}
            style={[
              styles.periodButton,
              selectedPeriod === period.id && styles.periodButtonActive
            ]}
            onPress={() => setSelectedPeriod(period.id)}
          >
            <Text style={[
              styles.periodButtonText,
              selectedPeriod === period.id && styles.periodButtonTextActive
            ]}>
              {period.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderEarningsCard()}
        {renderBreakdown()}
        {renderRideTypeBreakdown()}
        {renderInsights()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 2,
    borderRadius: 20,
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  periodButtonActive: {
    backgroundColor: '#3B82F6',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  periodButtonTextActive: {
    color: 'white',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  earningsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  earningsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  earningsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  earningsPeriod: {
    fontSize: 14,
    color: '#6B7280',
  },
  earningsAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 20,
  },
  earningsStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  breakdownCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  breakdownTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  breakdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  breakdownLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  breakdownValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  tipsValue: {
    color: '#F59E0B',
  },
  incentivesValue: {
    color: '#8B5CF6',
  },
  breakdownDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 8,
  },
  breakdownTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  breakdownTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#059669',
  },
  rideTypesCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  rideTypesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  topPerformerBadge: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  topPerformerText: {
    fontSize: 14,
    color: '#92400E',
    fontWeight: '600',
    textAlign: 'center',
  },
  rideTypeCard: {
    width: width * 0.4,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 16,
    marginRight: 12,
    borderLeftWidth: 4,
  },
  rideTypeHeader: {
    alignItems: 'center',
    marginBottom: 12,
  },
  rideTypeIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  rideTypeName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
  },
  rideTypeEarnings: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#059669',
    textAlign: 'center',
    marginBottom: 12,
  },
  rideTypeStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  rideTypeStat: {
    alignItems: 'center',
  },
  rideTypeStatValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  rideTypeStatLabel: {
    fontSize: 10,
    color: '#6B7280',
  },
  rideTypeProgress: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    marginBottom: 8,
  },
  rideTypeProgressBar: {
    height: '100%',
    borderRadius: 2,
  },
  rideTypePercentage: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
  },
  insightsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  insightsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  insightIcon: {
    fontSize: 20,
    marginRight: 12,
    marginTop: 2,
  },
  insightContent: {
    flex: 1,
  },
  insightText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
});

export default EarningsTracker;
