import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  Linking,
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SOSButton = ({ style }) => {
  const [isPressed, setIsPressed] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showModal, setShowModal] = useState(false);

  const triggerSOS = () => {
    setShowModal(true);
    setCountdown(5);
    
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setShowModal(false);
          sendSOSAlert();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const cancelSOS = () => {
    setShowModal(false);
    setCountdown(0);
    Toast.show({
      type: 'info',
      text1: 'SOS Cancelled',
      text2: 'Emergency alert has been cancelled',
    });
  };

  const sendSOSAlert = async () => {
    try {
      // Get current location
      Geolocation.getCurrentPosition(
        async (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };

          // Get user data
          const userData = await AsyncStorage.getItem('user');
          const user = userData ? JSON.parse(userData) : {};

          const emergencyData = {
            userId: user.id || 'unknown',
            userName: user.firstName + ' ' + user.lastName || 'Unknown User',
            userPhone: user.phone || 'No phone',
            location,
            timestamp: new Date().toISOString(),
            type: 'user_emergency',
          };

          // Send to server
          const token = await AsyncStorage.getItem('token');
          const response = await fetch('http://localhost:5000/api/emergency/sos', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(emergencyData),
          });

          if (response.ok) {
            Toast.show({
              type: 'success',
              text1: '🚨 SOS Alert Sent',
              text2: 'Emergency services have been notified',
            });

            // Show emergency options
            showEmergencyOptions();
          } else {
            throw new Error('Failed to send SOS');
          }
        },
        (error) => {
          console.error('Location error:', error);
          Toast.show({
            type: 'error',
            text1: 'Location Error',
            text2: 'Unable to get location for emergency alert',
          });
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    } catch (error) {
      console.error('SOS error:', error);
      Toast.show({
        type: 'error',
        text1: 'SOS Error',
        text2: 'Failed to send emergency alert',
      });
    }
  };

  const showEmergencyOptions = () => {
    Alert.alert(
      '🚨 Emergency Alert Sent',
      'Choose an action:',
      [
        {
          text: '📞 Call Police (100)',
          onPress: () => Linking.openURL('tel:100'),
        },
        {
          text: '🚑 Call Ambulance (108)',
          onPress: () => Linking.openURL('tel:108'),
        },
        {
          text: '🆘 Emergency Helpline (112)',
          onPress: () => Linking.openURL('tel:112'),
        },
        {
          text: '📱 Share Location',
          onPress: shareLocation,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  };

  const shareLocation = async () => {
    try {
      Geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const locationUrl = `https://maps.google.com/?q=${latitude},${longitude}`;
          
          // In a real app, you would use React Native's Share API
          // For now, we'll just copy to clipboard or show the URL
          Toast.show({
            type: 'success',
            text1: 'Location Ready',
            text2: 'Share this location with emergency contacts',
          });
          
          console.log('Share location:', locationUrl);
        },
        (error) => {
          console.error('Location error:', error);
        }
      );
    } catch (error) {
      console.error('Share location error:', error);
    }
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.sosButton, style]}
        onPress={triggerSOS}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
        activeOpacity={0.8}
      >
        <Text style={styles.sosText}>SOS</Text>
        <Text style={styles.sosSubtext}>Emergency</Text>
      </TouchableOpacity>

      {/* Countdown Modal */}
      <Modal
        visible={showModal}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelSOS}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>🚨 Emergency Alert</Text>
            <Text style={styles.modalMessage}>
              SOS will be sent in {countdown} seconds
            </Text>
            
            <View style={styles.countdownContainer}>
              <Text style={styles.countdownText}>{countdown}</Text>
            </View>
            
            <Text style={styles.modalSubtext}>
              Emergency services will be notified with your location
            </Text>
            
            <TouchableOpacity style={styles.cancelButton} onPress={cancelSOS}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  sosButton: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  sosText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sosSubtext: {
    color: 'white',
    fontSize: 10,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    maxWidth: 300,
    width: '90%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#EF4444',
    marginBottom: 16,
  },
  modalMessage: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 24,
  },
  countdownContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 4,
    borderColor: '#EF4444',
  },
  countdownText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#EF4444',
  },
  modalSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  cancelButton: {
    backgroundColor: '#6B7280',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SOSButton;
