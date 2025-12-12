import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import axios from 'axios';

const RideCancellation = ({ 
  rideId, 
  visible, 
  onCancel, 
  onClose 
}) => {
  const [step, setStep] = useState('check'); // check, confirm, otp, processing
  const [cancellationData, setCancellationData] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(0);

  const API_BASE_URL = 'http://localhost:3001'; // Update with your API URL

  useEffect(() => {
    if (visible && rideId) {
      checkCancellationEligibility();
    }
  }, [visible, rideId]);

  useEffect(() => {
    let timer;
    if (timeRemaining > 0) {
      timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1000) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1000;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [timeRemaining]);

  const checkCancellationEligibility = async () => {
    try {
      setLoading(true);
      // Get token from AsyncStorage in real implementation
      const token = 'your-auth-token';
      
      const response = await axios.get(
        `${API_BASE_URL}/api/ride-cancellation/can-cancel/${rideId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        setCancellationData(response.data.details);
        setTimeRemaining(response.data.details.timeRemaining || 0);
        
        if (!response.data.canCancel) {
          setError(response.data.details.reason);
        }
      } else {
        setError('Unable to check cancellation eligibility');
      }
    } catch (error) {
      console.error('Check cancellation error:', error);
      setError('Failed to check cancellation eligibility');
    } finally {
      setLoading(false);
    }
  };

  const sendCancellationOTP = async () => {
    try {
      setLoading(true);
      setError('');
      const token = 'your-auth-token';
      
      const response = await axios.post(
        `${API_BASE_URL}/api/ride-cancellation/send-otp`,
        { rideId },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        setStep('otp');
        setCancellationData(prev => ({
          ...prev,
          ...response.data
        }));
      } else {
        setError(response.data.message);
      }
    } catch (error) {
      console.error('Send OTP error:', error);
      setError('Failed to send cancellation OTP');
    } finally {
      setLoading(false);
    }
  };

  const confirmCancellation = async () => {
    try {
      setLoading(true);
      setError('');
      const token = 'your-auth-token';
      
      const response = await axios.post(
        `${API_BASE_URL}/api/ride-cancellation/cancel`,
        { 
          rideId, 
          otpCode, 
          reason: reason || 'User cancelled' 
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        setStep('processing');
        setTimeout(() => {
          onCancel(response.data);
          onClose();
        }, 2000);
      } else {
        setError(response.data.message);
      }
    } catch (error) {
      console.error('Cancel ride error:', error);
      setError('Failed to cancel ride');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (milliseconds) => {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const cancellationReasons = [
    'Change of plans',
    'Found alternative transport',
    'Emergency came up',
    'Driver taking too long',
    'Wrong pickup location',
    'Other'
  ];

  const showReasonPicker = () => {
    Alert.alert(
      'Select Reason',
      'Choose a reason for cancellation',
      [
        ...cancellationReasons.map(r => ({
          text: r,
          onPress: () => setReason(r)
        })),
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const renderCheckStep = () => (
    <ScrollView style={styles.content}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Checking cancellation eligibility...</Text>
        </View>
      ) : (
        <>
          {error && !cancellationData?.canCancel ? (
            <View style={styles.errorContainer}>
              <Icon name="error" size={24} color="#ef4444" />
              <Text style={styles.errorTitle}>Cannot Cancel Ride</Text>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : cancellationData?.canCancel ? (
            <>
              {/* Time Remaining */}
              {timeRemaining > 0 && (
                <View style={styles.freeTimeContainer}>
                  <Icon name="schedule" size={24} color="#10b981" />
                  <View style={styles.freeTimeContent}>
                    <Text style={styles.freeTimeTitle}>Free Cancellation</Text>
                    <Text style={styles.freeTimeText}>
                      Time remaining: {formatTime(timeRemaining)}
                    </Text>
                  </View>
                </View>
              )}

              {/* Cancellation Fee Warning */}
              {cancellationData.cancellationFee > 0 && (
                <View style={styles.feeContainer}>
                  <Icon name="warning" size={24} color="#f59e0b" />
                  <View style={styles.feeContent}>
                    <Text style={styles.feeTitle}>Cancellation Fee</Text>
                    <Text style={styles.feeText}>
                      ₹{cancellationData.cancellationFee} will be charged for cancelling this ride
                    </Text>
                  </View>
                </View>
              )}

              {/* Reason Selection */}
              <View style={styles.reasonContainer}>
                <Text style={styles.reasonLabel}>Reason for cancellation (optional)</Text>
                <TouchableOpacity style={styles.reasonButton} onPress={showReasonPicker}>
                  <Text style={styles.reasonButtonText}>
                    {reason || 'Select a reason'}
                  </Text>
                  <Icon name="keyboard-arrow-down" size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>

              {/* Action Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.keepButton} onPress={onClose}>
                  <Text style={styles.keepButtonText}>Keep Ride</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.cancelButton} 
                  onPress={() => setStep('confirm')}
                >
                  <Text style={styles.cancelButtonText}>Cancel Ride</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </>
      )}
    </ScrollView>
  );

  const renderConfirmStep = () => (
    <View style={styles.content}>
      <View style={styles.confirmContainer}>
        <Icon name="warning" size={48} color="#ef4444" />
        <Text style={styles.confirmTitle}>Confirm Cancellation</Text>
        <Text style={styles.confirmText}>
          Are you sure you want to cancel this ride?
        </Text>
        {cancellationData.cancellationFee > 0 && (
          <Text style={styles.confirmFee}>
            Cancellation fee: ₹{cancellationData.cancellationFee}
          </Text>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => setStep('check')}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.cancelButton, loading && styles.disabledButton]} 
          onPress={sendCancellationOTP}
          disabled={loading}
        >
          <Text style={styles.cancelButtonText}>
            {loading ? 'Sending OTP...' : 'Send OTP'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderOTPStep = () => (
    <View style={styles.content}>
      <View style={styles.otpContainer}>
        <Icon name="phone" size={48} color="#3b82f6" />
        <Text style={styles.otpTitle}>Enter OTP</Text>
        <Text style={styles.otpText}>
          We've sent a verification code to your registered mobile number
        </Text>
      </View>

      <View style={styles.otpInputContainer}>
        <Text style={styles.otpInputLabel}>Enter 4-digit OTP</Text>
        <TextInput
          style={styles.otpInput}
          value={otpCode}
          onChangeText={(text) => setOtpCode(text.replace(/\D/g, '').slice(0, 4))}
          placeholder="0000"
          keyboardType="numeric"
          maxLength={4}
          textAlign="center"
        />
      </View>

      {error && (
        <View style={styles.errorMessage}>
          <Text style={styles.errorMessageText}>{error}</Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => setStep('confirm')}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.cancelButton, 
            (loading || otpCode.length !== 4) && styles.disabledButton
          ]} 
          onPress={confirmCancellation}
          disabled={loading || otpCode.length !== 4}
        >
          <Text style={styles.cancelButtonText}>
            {loading ? 'Cancelling...' : 'Confirm Cancel'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderProcessingStep = () => (
    <View style={styles.content}>
      <View style={styles.processingContainer}>
        <ActivityIndicator size="large" color="#10b981" />
        <Text style={styles.processingTitle}>Ride Cancelled</Text>
        <Text style={styles.processingText}>Your ride has been cancelled successfully</Text>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Cancel Ride</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Icon name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Content based on step */}
          {step === 'check' && renderCheckStep()}
          {step === 'confirm' && renderConfirmStep()}
          {step === 'otp' && renderOTPStep()}
          {step === 'processing' && renderProcessingStep()}

          {/* Footer */}
          <View style={styles.footer}>
            <Icon name="security" size={16} color="#6b7280" />
            <Text style={styles.footerText}>Secure cancellation with OTP verification</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 16,
    minHeight: 200,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 16,
    color: '#6b7280',
    fontSize: 16,
  },
  errorContainer: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#dc2626',
    marginTop: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#dc2626',
    textAlign: 'center',
    marginTop: 4,
  },
  freeTimeContainer: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  freeTimeContent: {
    marginLeft: 12,
    flex: 1,
  },
  freeTimeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#166534',
  },
  freeTimeText: {
    fontSize: 14,
    color: '#166534',
    marginTop: 2,
  },
  feeContainer: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fed7aa',
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  feeContent: {
    marginLeft: 12,
    flex: 1,
  },
  feeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400e',
  },
  feeText: {
    fontSize: 14,
    color: '#92400e',
    marginTop: 2,
  },
  reasonContainer: {
    marginBottom: 24,
  },
  reasonLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  reasonButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#ffffff',
  },
  reasonButtonText: {
    fontSize: 16,
    color: '#374151',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  keepButton: {
    flex: 1,
    backgroundColor: '#e5e7eb',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  keepButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#dc2626',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#ffffff',
  },
  backButton: {
    flex: 1,
    backgroundColor: '#e5e7eb',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
  },
  disabledButton: {
    opacity: 0.5,
  },
  confirmContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    marginBottom: 24,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  confirmText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  confirmFee: {
    fontSize: 16,
    fontWeight: '600',
    color: '#dc2626',
    marginTop: 8,
  },
  otpContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    marginBottom: 24,
  },
  otpTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  otpText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  otpInputContainer: {
    marginBottom: 16,
  },
  otpInputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  otpInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 16,
    fontSize: 18,
    textAlign: 'center',
  },
  errorMessage: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorMessageText: {
    fontSize: 14,
    color: '#dc2626',
    textAlign: 'center',
  },
  processingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  processingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  processingText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#f9fafb',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  footerText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 8,
  },
});

export default RideCancellation;
