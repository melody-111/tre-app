import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
  Modal,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import LocationAutocomplete from '../../components/LocationAutocomplete';

const ParcelBookingScreen = () => {
  const navigation = useNavigation();
  const [pickupLocation, setPickupLocation] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [packageDetails, setPackageDetails] = useState({
    size: 'small',
    weight: '',
    description: '',
    value: '',
    fragile: false,
  });
  const [senderDetails, setSenderDetails] = useState({
    name: '',
    phone: '',
    address: '',
  });
  const [receiverDetails, setReceiverDetails] = useState({
    name: '',
    phone: '',
    address: '',
  });
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [showBids, setShowBids] = useState(false);
  const [driverBids, setDriverBids] = useState([]);
  const [selectedBid, setSelectedBid] = useState(null);

  const packageSizes = [
    {
      id: 'small',
      name: 'Small',
      icon: '📱',
      description: 'Documents, phones, small items',
      dimensions: 'Up to 30cm x 20cm x 10cm',
      maxWeight: '2kg',
      basePrice: 30,
      color: '#10B981'
    },
    {
      id: 'medium',
      name: 'Medium',
      icon: '📄',
      description: 'Clothes, books, medium items',
      dimensions: 'Up to 50cm x 40cm x 30cm',
      maxWeight: '10kg',
      basePrice: 80,
      color: '#3B82F6'
    },
    {
      id: 'large',
      name: 'Large',
      icon: '📦',
      description: 'Electronics, appliances',
      dimensions: 'Up to 80cm x 60cm x 50cm',
      maxWeight: '25kg',
      basePrice: 150,
      color: '#F59E0B'
    },
    {
      id: 'xl',
      name: 'XL',
      icon: '🚚',
      description: 'Furniture, bulk items',
      dimensions: 'Up to 120cm x 100cm x 80cm',
      maxWeight: '50kg',
      basePrice: 300,
      color: '#EF4444'
    }
  ];

  useEffect(() => {
    calculateEstimatedFare();
  }, [packageDetails.size, pickupLocation, deliveryLocation]);

  const calculateEstimatedFare = () => {
    if (pickupLocation && deliveryLocation && packageDetails.size) {
      const selectedSize = packageSizes.find(size => size.id === packageDetails.size);
      const distance = Math.random() * 20 + 5; // Mock distance calculation
      const fare = selectedSize.basePrice + (distance * 8);
      setEstimatedFare(Math.round(fare));
    }
  };

  const handleBookParcel = () => {
    if (!pickupLocation || !deliveryLocation || !senderDetails.name || !receiverDetails.name) {
      Alert.alert('Missing Information', 'Please fill all required fields');
      return;
    }

    // Simulate driver bidding
    const mockBids = [
      {
        id: 1,
        driverName: 'Rajesh Kumar',
        rating: 4.8,
        vehicleType: 'Bike',
        bidAmount: estimatedFare - 20,
        eta: '15 min',
        completedDeliveries: 245,
        photo: null
      },
      {
        id: 2,
        driverName: 'Amit Singh',
        rating: 4.6,
        vehicleType: 'Auto',
        bidAmount: estimatedFare - 10,
        eta: '12 min',
        completedDeliveries: 189,
        photo: null
      },
      {
        id: 3,
        driverName: 'Suresh Yadav',
        rating: 4.9,
        vehicleType: 'Cab',
        bidAmount: estimatedFare + 15,
        eta: '8 min',
        completedDeliveries: 312,
        photo: null
      }
    ];

    setDriverBids(mockBids);
    setShowBids(true);

    Toast.show({
      type: 'success',
      text1: 'Parcel Order Created!',
      text2: 'Drivers are bidding for your delivery',
    });
  };

  const selectBid = (bid) => {
    setSelectedBid(bid);
    setShowBids(false);
    
    Alert.alert(
      'Bid Selected',
      `You selected ${bid.driverName} for ₹${bid.bidAmount}. Proceed to payment?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Proceed', 
          onPress: () => {
            Toast.show({
              type: 'success',
              text1: 'Order Confirmed!',
              text2: `${bid.driverName} will pickup your parcel in ${bid.eta}`,
            });
            navigation.navigate('ActiveTrips');
          }
        }
      ]
    );
  };

  const renderPackageSizeSelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Package Size</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {packageSizes.map((size) => (
          <TouchableOpacity
            key={size.id}
            style={[
              styles.sizeCard,
              packageDetails.size === size.id && styles.selectedSizeCard,
              { borderLeftColor: size.color }
            ]}
            onPress={() => setPackageDetails({...packageDetails, size: size.id})}
          >
            <Text style={styles.sizeIcon}>{size.icon}</Text>
            <Text style={styles.sizeName}>{size.name}</Text>
            <Text style={styles.sizeDescription}>{size.description}</Text>
            <Text style={styles.sizeDimensions}>{size.dimensions}</Text>
            <Text style={styles.sizeWeight}>Max: {size.maxWeight}</Text>
            <Text style={styles.sizePrice}>From ₹{size.basePrice}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderBidsModal = () => (
    <Modal
      visible={showBids}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowBids(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Driver Bids</Text>
          <Text style={styles.modalSubtitle}>Choose the best bid for your delivery</Text>
          
          <ScrollView style={styles.bidsContainer}>
            {driverBids.map((bid) => (
              <TouchableOpacity
                key={bid.id}
                style={styles.bidCard}
                onPress={() => selectBid(bid)}
              >
                <View style={styles.bidHeader}>
                  <View style={styles.driverInfo}>
                    <Text style={styles.driverName}>{bid.driverName}</Text>
                    <Text style={styles.driverRating}>⭐ {bid.rating} ({bid.completedDeliveries} deliveries)</Text>
                    <Text style={styles.vehicleType}>{bid.vehicleType}</Text>
                  </View>
                  <View style={styles.bidAmount}>
                    <Text style={styles.bidPrice}>₹{bid.bidAmount}</Text>
                    <Text style={styles.bidEta}>ETA: {bid.eta}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setShowBids(false)}
          >
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>📦 Parcel Delivery</Text>
        </View>

        {/* Locations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pickup & Delivery Locations</Text>
          
          <View style={styles.locationContainer}>
            <Text style={styles.locationLabel}>📍 Pickup Location</Text>
            <LocationAutocomplete
              placeholder="Enter pickup address"
              value={pickupLocation}
              onLocationSelect={(location) => setPickupLocation(location)}
            />
          </View>

          <View style={styles.locationContainer}>
            <Text style={styles.locationLabel}>🎯 Delivery Location</Text>
            <LocationAutocomplete
              placeholder="Enter delivery address"
              value={deliveryLocation}
              onLocationSelect={(location) => setDeliveryLocation(location)}
            />
          </View>
        </View>

        {/* Package Size Selector */}
        {renderPackageSizeSelector()}

        {/* Package Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Package Details</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Package description (e.g., Electronics, Documents)"
            value={packageDetails.description}
            onChangeText={(text) => setPackageDetails({...packageDetails, description: text})}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Approximate weight (kg)"
            value={packageDetails.weight}
            onChangeText={(text) => setPackageDetails({...packageDetails, weight: text})}
            keyboardType="numeric"
          />
          
          <TextInput
            style={styles.input}
            placeholder="Package value (₹) - for insurance"
            value={packageDetails.value}
            onChangeText={(text) => setPackageDetails({...packageDetails, value: text})}
            keyboardType="numeric"
          />

          <TouchableOpacity
            style={[styles.fragileButton, packageDetails.fragile && styles.fragileSelected]}
            onPress={() => setPackageDetails({...packageDetails, fragile: !packageDetails.fragile})}
          >
            <Text style={[styles.fragileText, packageDetails.fragile && styles.fragileTextSelected]}>
              {packageDetails.fragile ? '✅' : '☐'} Fragile Item
            </Text>
          </TouchableOpacity>
        </View>

        {/* Sender Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sender Details</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Sender name *"
            value={senderDetails.name}
            onChangeText={(text) => setSenderDetails({...senderDetails, name: text})}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Sender phone *"
            value={senderDetails.phone}
            onChangeText={(text) => setSenderDetails({...senderDetails, phone: text})}
            keyboardType="phone-pad"
          />
        </View>

        {/* Receiver Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Receiver Details</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Receiver name *"
            value={receiverDetails.name}
            onChangeText={(text) => setReceiverDetails({...receiverDetails, name: text})}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Receiver phone *"
            value={receiverDetails.phone}
            onChangeText={(text) => setReceiverDetails({...receiverDetails, phone: text})}
            keyboardType="phone-pad"
          />
        </View>

        {/* Estimated Fare */}
        {estimatedFare && (
          <View style={styles.fareContainer}>
            <Text style={styles.fareLabel}>Estimated Fare</Text>
            <Text style={styles.fareAmount}>₹{estimatedFare}</Text>
            <Text style={styles.fareNote}>*Final price will be based on driver bids</Text>
          </View>
        )}

        {/* Book Button */}
        <TouchableOpacity style={styles.bookButton} onPress={handleBookParcel}>
          <Text style={styles.bookButtonText}>📦 Create Parcel Order</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Bids Modal */}
      {renderBidsModal()}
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
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    fontSize: 16,
    color: '#3B82F6',
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  section: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  locationContainer: {
    marginBottom: 16,
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  sizeCard: {
    width: 140,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    borderLeftWidth: 4,
    alignItems: 'center',
  },
  selectedSizeCard: {
    backgroundColor: '#EBF8FF',
    borderColor: '#3B82F6',
  },
  sizeIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  sizeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  sizeDescription: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 6,
  },
  sizeDimensions: {
    fontSize: 10,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 4,
  },
  sizeWeight: {
    fontSize: 10,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 6,
  },
  sizePrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#059669',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: 'white',
  },
  fragileButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
  },
  fragileSelected: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
  },
  fragileText: {
    fontSize: 16,
    color: '#6B7280',
  },
  fragileTextSelected: {
    color: '#92400E',
    fontWeight: '500',
  },
  fareContainer: {
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  fareLabel: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  fareAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 4,
  },
  fareNote: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  bookButton: {
    backgroundColor: '#EC4899',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  bookButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  bidsContainer: {
    maxHeight: 400,
  },
  bidCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#EC4899',
  },
  bidHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  driverRating: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  vehicleType: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  bidAmount: {
    alignItems: 'flex-end',
  },
  bidPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 4,
  },
  bidEta: {
    fontSize: 14,
    color: '#6B7280',
  },
  closeButton: {
    backgroundColor: '#6B7280',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ParcelBookingScreen;
