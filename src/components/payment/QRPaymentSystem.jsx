import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Clipboard,
  Share,
  Dimensions,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import QRCode from 'react-native-qrcode-svg';

const { width } = Dimensions.get('window');

const QRPaymentSystem = ({ 
  rideDetails, 
  onPaymentComplete, 
  onPaymentCancel,
  companyQRCode = null 
}) => {
  const [selectedQRType, setSelectedQRType] = useState('company');
  const [qrCodeData, setQrCodeData] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [countdown, setCountdown] = useState(300); // 5 minutes
  const [qrRef, setQrRef] = useState(null);

  // Company QR Code details
  const companyPaymentDetails = {
    upiId: 'rideshare.company@paytm',
    name: 'RideShare Pro',
    amount: rideDetails.totalAmount,
    transactionNote: `Ride Payment - ${rideDetails.rideId}`,
    merchantCode: 'RIDESHARE001'
  };

  // Driver QR Code details (will be provided by driver)
  const [driverPaymentDetails, setDriverPaymentDetails] = useState({
    upiId: 'driver.example@paytm',
    name: 'Driver Name',
    amount: rideDetails.totalAmount,
    transactionNote: `Ride Payment - ${rideDetails.rideId}`,
    merchantCode: ''
  });

  useEffect(() => {
    generateQRCode();
    startCountdown();
  }, [selectedQRType, rideDetails]);

  const startCountdown = () => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setPaymentStatus('expired');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  };

  const generateQRCode = () => {
    try {
      let paymentData;
      
      if (selectedQRType === 'company') {
        // Company UPI QR Code
        paymentData = `upi://pay?pa=${companyPaymentDetails.upiId}&pn=${encodeURIComponent(companyPaymentDetails.name)}&am=${companyPaymentDetails.amount}&cu=INR&tn=${encodeURIComponent(companyPaymentDetails.transactionNote)}&mc=${companyPaymentDetails.merchantCode}`;
      } else {
        // Driver UPI QR Code
        paymentData = `upi://pay?pa=${driverPaymentDetails.upiId}&pn=${encodeURIComponent(driverPaymentDetails.name)}&am=${driverPaymentDetails.amount}&cu=INR&tn=${encodeURIComponent(driverPaymentDetails.transactionNote)}`;
      }

      setQrCodeData(paymentData);
    } catch (error) {
      console.error('QR Code generation error:', error);
    }
  };

  const copyQRData = () => {
    Clipboard.setString(qrCodeData);
    Alert.alert('Copied!', 'QR code data copied to clipboard');
  };

  const shareQR = async () => {
    try {
      await Share.share({
        message: `Pay for your RideShare Pro ride: ${qrCodeData}`,
        title: 'RideShare Pro Payment'
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const simulatePaymentVerification = () => {
    Alert.alert(
      'Payment Confirmation',
      'Have you completed the payment?',
      [
        { text: 'No', style: 'cancel' },
        { 
          text: 'Yes', 
          onPress: () => {
            setPaymentStatus('completed');
            onPaymentComplete({
              paymentId: `PAY_${Date.now()}`,
              amount: rideDetails.totalAmount,
              method: selectedQRType === 'company' ? 'Company QR' : 'Driver QR',
              timestamp: new Date().toISOString()
            });
          }
        }
      ]
    );
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateCommission = () => {
    const commissionRate = 0.15; // 15% commission
    const commission = rideDetails.totalAmount * commissionRate;
    const driverAmount = rideDetails.totalAmount - commission;
    
    return {
      commission: commission.toFixed(2),
      driverAmount: driverAmount.toFixed(2),
      commissionRate: (commissionRate * 100).toFixed(0)
    };
  };

  const commissionDetails = calculateCommission();

  if (paymentStatus === 'completed') {
    return (
      <View style={styles.container}>
        <View style={styles.successContainer}>
          <Icon name="check-circle" size={80} color="#10b981" />
          <Text style={styles.successTitle}>Payment Successful!</Text>
          <Text style={styles.successSubtitle}>Your ride payment has been processed</Text>
          
          <View style={styles.paymentSummary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Amount Paid:</Text>
              <Text style={[styles.summaryValue, { color: '#10b981' }]}>₹{rideDetails.totalAmount}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Commission ({commissionDetails.commissionRate}%):</Text>
              <Text style={[styles.summaryValue, { color: '#ef4444' }]}>₹{commissionDetails.commission}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Driver Receives:</Text>
              <Text style={[styles.summaryValue, { color: '#3b82f6' }]}>₹{commissionDetails.driverAmount}</Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  if (paymentStatus === 'expired') {
    return (
      <View style={styles.container}>
        <View style={styles.expiredContainer}>
          <Icon name="error" size={80} color="#ef4444" />
          <Text style={styles.expiredTitle}>Payment Expired</Text>
          <Text style={styles.expiredSubtitle}>The payment session has expired</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => setPaymentStatus('pending')}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Icon name="qr-code" size={24} color="#ffffff" />
          <Text style={styles.headerTitle}>QR Payment</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.timerLabel}>Time Left</Text>
          <Text style={styles.timerValue}>{formatTime(countdown)}</Text>
        </View>
      </View>

      {/* QR Type Selection */}
      <View style={styles.qrTypeContainer}>
        <TouchableOpacity
          style={[
            styles.qrTypeButton,
            selectedQRType === 'company' && styles.qrTypeButtonActive
          ]}
          onPress={() => setSelectedQRType('company')}
        >
          <Icon 
            name="business" 
            size={20} 
            color={selectedQRType === 'company' ? '#3b82f6' : '#6b7280'} 
          />
          <Text style={[
            styles.qrTypeText,
            selectedQRType === 'company' && styles.qrTypeTextActive
          ]}>
            Company QR
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.qrTypeButton,
            selectedQRType === 'driver' && styles.qrTypeButtonActive
          ]}
          onPress={() => setSelectedQRType('driver')}
        >
          <Icon 
            name="person" 
            size={20} 
            color={selectedQRType === 'driver' ? '#10b981' : '#6b7280'} 
          />
          <Text style={[
            styles.qrTypeText,
            selectedQRType === 'driver' && styles.qrTypeTextActive
          ]}>
            Driver QR
          </Text>
        </TouchableOpacity>
      </View>

      {/* QR Code Display */}
      <View style={styles.qrContainer}>
        <View style={styles.qrCodeWrapper}>
          {qrCodeData ? (
            <QRCode
              value={qrCodeData}
              size={200}
              color="#000000"
              backgroundColor="#ffffff"
              getRef={(c) => setQrRef(c)}
            />
          ) : (
            <View style={styles.qrPlaceholder}>
              <Icon name="qr-code" size={60} color="#9ca3af" />
              <Text style={styles.qrPlaceholderText}>Generating QR Code...</Text>
            </View>
          )}
          
          <View style={styles.qrActions}>
            <TouchableOpacity style={styles.qrActionButton} onPress={copyQRData}>
              <Icon name="content-copy" size={20} color="#6b7280" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.qrActionButton} onPress={shareQR}>
              <Icon name="share" size={20} color="#6b7280" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Payment Details */}
        <View style={styles.paymentDetails}>
          <Text style={styles.detailsTitle}>Payment Details</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Ride ID:</Text>
            <Text style={styles.detailValue}>{rideDetails.rideId}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Amount:</Text>
            <Text style={[styles.detailValue, { color: '#10b981', fontWeight: 'bold' }]}>
              ₹{rideDetails.totalAmount}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment To:</Text>
            <Text style={styles.detailValue}>
              {selectedQRType === 'company' ? 'RideShare Pro' : 'Driver'}
            </Text>
          </View>
        </View>

        {/* Commission Breakdown */}
        {selectedQRType === 'driver' && (
          <View style={styles.commissionDetails}>
            <Text style={styles.commissionTitle}>Commission Breakdown</Text>
            <View style={styles.commissionRow}>
              <Text style={styles.commissionLabel}>Total Amount:</Text>
              <Text style={styles.commissionValue}>₹{rideDetails.totalAmount}</Text>
            </View>
            <View style={styles.commissionRow}>
              <Text style={styles.commissionLabel}>Company Commission ({commissionDetails.commissionRate}%):</Text>
              <Text style={[styles.commissionValue, { color: '#ef4444' }]}>
                -₹{commissionDetails.commission}
              </Text>
            </View>
            <View style={[styles.commissionRow, styles.commissionTotal]}>
              <Text style={[styles.commissionLabel, { fontWeight: 'bold' }]}>Driver Receives:</Text>
              <Text style={[styles.commissionValue, { color: '#10b981', fontWeight: 'bold' }]}>
                ₹{commissionDetails.driverAmount}
              </Text>
            </View>
          </View>
        )}

        {/* Instructions */}
        <View style={styles.instructions}>
          <View style={styles.instructionHeader}>
            <Icon name="smartphone" size={20} color="#3b82f6" />
            <Text style={styles.instructionTitle}>Scan with any UPI app</Text>
          </View>
          <Text style={styles.instructionText}>
            Open your UPI app (PhonePe, Google Pay, Paytm, etc.) and scan the QR code to pay
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.cancelButton} onPress={onPaymentCancel}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.paidButton} onPress={simulatePaymentVerification}>
            <Text style={styles.paidButtonText}>I've Paid</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#3b82f6',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  timerLabel: {
    color: '#bfdbfe',
    fontSize: 12,
  },
  timerValue: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  qrTypeContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  qrTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  qrTypeButtonActive: {
    borderColor: '#3b82f6',
    backgroundColor: '#eff6ff',
  },
  qrTypeText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  qrTypeTextActive: {
    color: '#3b82f6',
  },
  qrContainer: {
    padding: 16,
  },
  qrCodeWrapper: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  qrPlaceholder: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  qrPlaceholderText: {
    marginTop: 8,
    color: '#6b7280',
    fontSize: 14,
  },
  qrActions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  qrActionButton: {
    padding: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
  },
  paymentDetails: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  detailsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    color: '#6b7280',
    fontSize: 14,
  },
  detailValue: {
    color: '#1f2937',
    fontSize: 14,
    fontWeight: '500',
  },
  commissionDetails: {
    backgroundColor: '#eff6ff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  commissionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 12,
  },
  commissionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  commissionTotal: {
    borderTopWidth: 1,
    borderTopColor: '#bfdbfe',
    paddingTop: 8,
    marginTop: 4,
  },
  commissionLabel: {
    color: '#3b82f6',
    fontSize: 13,
    flex: 1,
  },
  commissionValue: {
    color: '#1f2937',
    fontSize: 13,
    fontWeight: '500',
  },
  instructions: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  instructionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  instructionTitle: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  instructionText: {
    color: '#6b7280',
    fontSize: 14,
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#e5e7eb',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '500',
  },
  paidButton: {
    flex: 1,
    backgroundColor: '#3b82f6',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  paidButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 24,
    textAlign: 'center',
  },
  paymentSummary: {
    backgroundColor: '#f0fdf4',
    padding: 16,
    borderRadius: 12,
    width: '100%',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    color: '#374151',
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  expiredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  expiredTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  expiredSubtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 24,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default QRPaymentSystem;
