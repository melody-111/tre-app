import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';

const ParcelOrdersCard = () => {
  const [availableParcels, setAvailableParcels] = useState([]);
  const [myParcels, setMyParcels] = useState([]);
  const [showBidModal, setShowBidModal] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [bidMessage, setBidMessage] = useState('');

  useEffect(() => {
    fetchAvailableParcels();
    fetchMyParcels();
    
    // Set up polling for new orders
    const interval = setInterval(() => {
      fetchAvailableParcels();
      fetchMyParcels();
    }, 30000); // Poll every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const fetchAvailableParcels = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/parcels/available', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAvailableParcels(data.parcels || []);
      }
    } catch (error) {
      console.error('Error fetching available parcels:', error);
    }
  };

  const fetchMyParcels = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/parcels/driver/orders', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setMyParcels(data.parcels || []);
      }
    } catch (error) {
      console.error('Error fetching my parcels:', error);
    }
  };

  const openBidModal = (parcel) => {
    setSelectedParcel(parcel);
    setBidAmount(parcel.estimatedFare?.toString() || '');
    setEstimatedTime('15 min');
    setBidMessage('');
    setShowBidModal(true);
  };

  const submitBid = async () => {
    if (!bidAmount || !estimatedTime) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/parcels/${selectedParcel._id}/bid`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          bidAmount: parseFloat(bidAmount),
          estimatedTime,
          message: bidMessage,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Toast.show({
          type: 'success',
          text1: 'Bid Submitted!',
          text2: 'Your bid has been submitted successfully',
        });
        setShowBidModal(false);
        fetchAvailableParcels(); // Refresh the list
      } else {
        Alert.alert('Error', data.message || 'Failed to submit bid');
      }
    } catch (error) {
      console.error('Error submitting bid:', error);
      Alert.alert('Error', 'Failed to submit bid');
    }
  };

  const updateParcelStatus = async (parcelId, status) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/parcels/${parcelId}/update-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        Toast.show({
          type: 'success',
          text1: 'Status Updated',
          text2: `Parcel status updated to ${status}`,
        });
        fetchMyParcels(); // Refresh the list
      }
    } catch (error) {
      console.error('Error updating parcel status:', error);
    }
  };

  const getPackageSizeInfo = (size) => {
    const sizeInfo = {
      small: { icon: '📱', name: 'Small', color: '#10B981' },
      medium: { icon: '📄', name: 'Medium', color: '#3B82F6' },
      large: { icon: '📦', name: 'Large', color: '#F59E0B' },
      xl: { icon: '🚚', name: 'XL', color: '#EF4444' }
    };
    return sizeInfo[size] || sizeInfo.small;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending_bids: '#F59E0B',
      assigned: '#3B82F6',
      picked_up: '#8B5CF6',
      in_transit: '#06B6D4',
      delivered: '#10B981',
      cancelled: '#EF4444'
    };
    return colors[status] || '#6B7280';
  };

  const renderAvailableParcel = (parcel) => {
    const sizeInfo = getPackageSizeInfo(parcel.packageDetails?.size);
    
    return (
      <View key={parcel._id} style={styles.parcelCard}>
        <View style={styles.parcelHeader}>
          <View style={styles.packageInfo}>
            <Text style={styles.packageIcon}>{sizeInfo.icon}</Text>
            <View>
              <Text style={styles.packageSize}>{sizeInfo.name} Package</Text>
              <Text style={styles.estimatedFare}>₹{parcel.estimatedFare}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.bidButton, { backgroundColor: sizeInfo.color }]}
            onPress={() => openBidModal(parcel)}
          >
            <Text style={styles.bidButtonText}>Bid Now</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.locationInfo}>
          <Text style={styles.locationLabel}>📍 Pickup:</Text>
          <Text style={styles.locationText}>{parcel.pickupLocation?.address || parcel.pickupLocation}</Text>
        </View>

        <View style={styles.locationInfo}>
          <Text style={styles.locationLabel}>🎯 Delivery:</Text>
          <Text style={styles.locationText}>{parcel.deliveryLocation?.address || parcel.deliveryLocation}</Text>
        </View>

        {parcel.packageDetails?.description && (
          <View style={styles.descriptionInfo}>
            <Text style={styles.descriptionLabel}>Description:</Text>
            <Text style={styles.descriptionText}>{parcel.packageDetails.description}</Text>
          </View>
        )}

        <View style={styles.parcelFooter}>
          <Text style={styles.timeText}>⏰ {new Date(parcel.createdAt).toLocaleTimeString()}</Text>
          <Text style={styles.bidsText}>🏆 {parcel.totalBids || 0} bids</Text>
        </View>
      </View>
    );
  };

  const renderMyParcel = (parcel) => {
    const sizeInfo = getPackageSizeInfo(parcel.packageDetails?.size);
    const statusColor = getStatusColor(parcel.status);
    
    return (
      <View key={parcel._id} style={styles.myParcelCard}>
        <View style={styles.parcelHeader}>
          <View style={styles.packageInfo}>
            <Text style={styles.packageIcon}>{sizeInfo.icon}</Text>
            <View>
              <Text style={styles.packageSize}>{sizeInfo.name} Package</Text>
              <Text style={styles.finalFare}>₹{parcel.finalFare}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>{parcel.status.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.locationInfo}>
          <Text style={styles.locationLabel}>📍 Pickup:</Text>
          <Text style={styles.locationText}>{parcel.pickupLocation?.address || parcel.pickupLocation}</Text>
        </View>

        <View style={styles.locationInfo}>
          <Text style={styles.locationLabel}>🎯 Delivery:</Text>
          <Text style={styles.locationText}>{parcel.deliveryLocation?.address || parcel.deliveryLocation}</Text>
        </View>

        <View style={styles.contactInfo}>
          <Text style={styles.contactLabel}>📞 Sender:</Text>
          <Text style={styles.contactText}>{parcel.senderDetails?.name} - {parcel.senderDetails?.phone}</Text>
        </View>

        <View style={styles.contactInfo}>
          <Text style={styles.contactLabel}>📞 Receiver:</Text>
          <Text style={styles.contactText}>{parcel.receiverDetails?.name} - {parcel.receiverDetails?.phone}</Text>
        </View>

        {parcel.status === 'assigned' && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => updateParcelStatus(parcel._id, 'picked_up')}
          >
            <Text style={styles.actionButtonText}>Mark as Picked Up</Text>
          </TouchableOpacity>
        )}

        {parcel.status === 'picked_up' && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => updateParcelStatus(parcel._id, 'in_transit')}
          >
            <Text style={styles.actionButtonText}>Start Delivery</Text>
          </TouchableOpacity>
        )}

        {parcel.status === 'in_transit' && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#10B981' }]}
            onPress={() => updateParcelStatus(parcel._id, 'delivered')}
          >
            <Text style={styles.actionButtonText}>Mark as Delivered</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderBidModal = () => (
    <Modal
      visible={showBidModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowBidModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Submit Your Bid</Text>
          
          {selectedParcel && (
            <View style={styles.parcelSummary}>
              <Text style={styles.summaryText}>
                {getPackageSizeInfo(selectedParcel.packageDetails?.size).name} Package
              </Text>
              <Text style={styles.summaryText}>
                Estimated: ₹{selectedParcel.estimatedFare}
              </Text>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Your Bid Amount (₹) *</Text>
            <TextInput
              style={styles.input}
              value={bidAmount}
              onChangeText={setBidAmount}
              placeholder="Enter your bid amount"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Estimated Time *</Text>
            <TextInput
              style={styles.input}
              value={estimatedTime}
              onChangeText={setEstimatedTime}
              placeholder="e.g., 15 min, 30 min"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Message (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={bidMessage}
              onChangeText={setBidMessage}
              placeholder="Any special message for the customer"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowBidModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.submitButton}
              onPress={submitBid}
            >
              <Text style={styles.submitButtonText}>Submit Bid</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>📦 Parcel Delivery Orders</Text>
      
      {/* Available Orders */}
      <View style={styles.section}>
        <Text style={styles.subTitle}>Available Orders ({availableParcels.length})</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {availableParcels.length > 0 ? (
            availableParcels.map(renderAvailableParcel)
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No available parcel orders</Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* My Orders */}
      {myParcels.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.subTitle}>My Orders ({myParcels.length})</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {myParcels.map(renderMyParcel)}
          </ScrollView>
        </View>
      )}

      {renderBidModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  section: {
    marginBottom: 20,
  },
  subTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  parcelCard: {
    width: 280,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#EC4899',
  },
  myParcelCard: {
    width: 300,
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  parcelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  packageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  packageIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  packageSize: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  estimatedFare: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#059669',
  },
  finalFare: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  bidButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  bidButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  locationInfo: {
    marginBottom: 8,
  },
  locationLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 2,
  },
  locationText: {
    fontSize: 14,
    color: '#374151',
  },
  descriptionInfo: {
    marginBottom: 8,
  },
  descriptionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 2,
  },
  descriptionText: {
    fontSize: 14,
    color: '#374151',
    fontStyle: 'italic',
  },
  contactInfo: {
    marginBottom: 8,
  },
  contactLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 2,
  },
  contactText: {
    fontSize: 14,
    color: '#374151',
  },
  parcelFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  timeText: {
    fontSize: 12,
    color: '#6B7280',
  },
  bidsText: {
    fontSize: 12,
    color: '#6B7280',
  },
  actionButton: {
    backgroundColor: '#EC4899',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    color: '#6B7280',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 16,
  },
  parcelSummary: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  summaryText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#6B7280',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#EC4899',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  submitButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default ParcelOrdersCard;
