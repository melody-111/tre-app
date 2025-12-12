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
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ImageUpload from '../../components/common/ImageUpload';

const DriverProfileScreen = () => {
  const [driver, setDriver] = useState({});
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [notifications, setNotifications] = useState(true);
  const [autoAccept, setAutoAccept] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    loadDriverData();
  }, []);

  const loadDriverData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const userObj = JSON.parse(userData);
        setDriver(userObj);
        setFormData(userObj);
      }
    } catch (error) {
      console.error('Error loading driver data:', error);
    }
  };

  const saveProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/driver/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const updatedDriver = await response.json();
        setDriver(updatedDriver);
        await AsyncStorage.setItem('user', JSON.stringify(updatedDriver));
        setEditing(false);
        
        Toast.show({
          type: 'success',
          text1: 'Profile Updated',
          text2: 'Your profile has been updated successfully',
        });
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: 'Failed to update profile',
      });
    }
  };

  const logout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.multiRemove(['token', 'user']);
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          }
        },
      ]
    );
  };

  const handleDocumentUpload = (images) => {
    if (images.length > 0) {
      Toast.show({
        type: 'success',
        text1: 'Document Uploaded',
        text2: 'Document uploaded successfully for verification',
      });
    }
  };

  const goOffline = () => {
    Alert.alert(
      'Go Offline',
      'You will stop receiving ride requests. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Go Offline', 
          onPress: () => {
            Toast.show({
              type: 'info',
              text1: 'Now Offline',
              text2: 'You are now offline and will not receive ride requests',
            });
          }
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Driver Profile</Text>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => editing ? saveProfile() : setEditing(true)}
          >
            <Text style={styles.editButtonText}>
              {editing ? 'Save' : 'Edit'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Profile Picture & Status */}
        <View style={styles.profileSection}>
          <View style={styles.profilePicture}>
            <Text style={styles.profileInitial}>
              {driver.firstName?.charAt(0) || 'D'}
            </Text>
          </View>
          <Text style={styles.profileName}>
            {driver.firstName} {driver.lastName}
          </Text>
          <Text style={styles.profileEmail}>{driver.email}</Text>
          
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>✅ Verified Driver</Text>
          </View>
          
          <View style={styles.ratingSection}>
            <Text style={styles.rating}>⭐ 4.8</Text>
            <Text style={styles.ratingText}>Driver Rating</Text>
          </View>
        </View>

        {/* Driver Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Driver Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>247</Text>
              <Text style={styles.statLabel}>Total Rides</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>₹125,000</Text>
              <Text style={styles.statLabel}>Total Earnings</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>2,840 km</Text>
              <Text style={styles.statLabel}>Distance Driven</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>6 months</Text>
              <Text style={styles.statLabel}>Experience</Text>
            </View>
          </View>
        </View>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>First Name</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.firstName || ''}
                onChangeText={(text) => setFormData({...formData, firstName: text})}
                placeholder="Enter first name"
              />
            ) : (
              <Text style={styles.value}>{driver.firstName || 'Not set'}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Last Name</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.lastName || ''}
                onChangeText={(text) => setFormData({...formData, lastName: text})}
                placeholder="Enter last name"
              />
            ) : (
              <Text style={styles.value}>{driver.lastName || 'Not set'}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.phone || ''}
                onChangeText={(text) => setFormData({...formData, phone: text})}
                placeholder="Enter phone number"
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.value}>{driver.phone || 'Not set'}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>License Number</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.licenseNumber || ''}
                onChangeText={(text) => setFormData({...formData, licenseNumber: text})}
                placeholder="Enter license number"
              />
            ) : (
              <Text style={styles.value}>{driver.licenseNumber || 'Not set'}</Text>
            )}
          </View>
        </View>

        {/* Vehicle Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vehicle Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Vehicle Type</Text>
            <Text style={styles.value}>Auto Rickshaw</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Vehicle Number</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.vehicleNumber || 'MH 12 AB 1234'}
                onChangeText={(text) => setFormData({...formData, vehicleNumber: text})}
                placeholder="Enter vehicle number"
              />
            ) : (
              <Text style={styles.value}>MH 12 AB 1234</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Vehicle Model</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.vehicleModel || 'Bajaj RE Auto'}
                onChangeText={(text) => setFormData({...formData, vehicleModel: text})}
                placeholder="Enter vehicle model"
              />
            ) : (
              <Text style={styles.value}>Bajaj RE Auto</Text>
            )}
          </View>
        </View>

        {/* Driver Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Driver Settings</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Push Notifications</Text>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: '#D1D5DB', true: '#10B981' }}
              thumbColor={notifications ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Auto Accept Rides</Text>
            <Switch
              value={autoAccept}
              onValueChange={setAutoAccept}
              trackColor={{ false: '#D1D5DB', true: '#10B981' }}
              thumbColor={autoAccept ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>
        </View>

        {/* Document Upload */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Document Management</Text>
          <Text style={styles.sectionSubtitle}>Upload or update your documents</Text>
          
          <ImageUpload
            onImageSelect={handleDocumentUpload}
            maxImages={3}
            mediaType="photo"
            label="Upload Documents"
          />
          
          <View style={styles.documentList}>
            <View style={styles.documentItem}>
              <Text style={styles.documentName}>📄 Driving License</Text>
              <Text style={styles.documentStatus}>✅ Verified</Text>
            </View>
            <View style={styles.documentItem}>
              <Text style={styles.documentName}>📄 Vehicle Registration</Text>
              <Text style={styles.documentStatus}>✅ Verified</Text>
            </View>
            <View style={styles.documentItem}>
              <Text style={styles.documentName}>📄 Insurance Certificate</Text>
              <Text style={styles.documentStatus}>⏳ Pending</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionText}>View Earnings Report</Text>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>🎯</Text>
            <Text style={styles.actionText}>Set Daily Goals</Text>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>📞</Text>
            <Text style={styles.actionText}>Emergency Contacts</Text>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>❓</Text>
            <Text style={styles.actionText}>Help & Support</Text>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>⚙️</Text>
            <Text style={styles.actionText}>Driver Settings</Text>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Account Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Actions</Text>
          
          <TouchableOpacity style={styles.offlineButton} onPress={goOffline}>
            <Text style={styles.offlineButtonText}>⏸️ Go Offline</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutButtonText}>🚪 Logout</Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>RideShare Pro Driver v1.0.0</Text>
          <Text style={styles.appInfoText}>© 2024 RideShare Pro. All rights reserved.</Text>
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
  editButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  editButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  profileSection: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  profilePicture: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileInitial: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 12,
  },
  statusBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  statusText: {
    color: '#065F46',
    fontSize: 12,
    fontWeight: '600',
  },
  ratingSection: {
    alignItems: 'center',
  },
  rating: {
    fontSize: 20,
    marginBottom: 4,
  },
  ratingText: {
    fontSize: 12,
    color: '#6B7280',
  },
  statsSection: {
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
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  section: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  value: {
    fontSize: 16,
    color: '#1F2937',
    paddingVertical: 8,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingLabel: {
    fontSize: 16,
    color: '#374151',
  },
  documentList: {
    marginTop: 16,
  },
  documentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  documentName: {
    fontSize: 14,
    color: '#374151',
  },
  documentStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
  },
  actionArrow: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  offlineButton: {
    backgroundColor: '#F59E0B',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  offlineButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#EF4444',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  appInfo: {
    alignItems: 'center',
    padding: 24,
  },
  appInfoText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
});

export default DriverProfileScreen;
