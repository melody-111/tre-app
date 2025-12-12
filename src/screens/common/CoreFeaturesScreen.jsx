import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Switch,
  Linking,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';

const CoreFeaturesScreen = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [referralCode, setReferralCode] = useState('TRE2024USER');

  useEffect(() => {
    loadSettings();
    generateReferralCode();
  }, []);

  const loadSettings = async () => {
    try {
      const darkModeEnabled = await AsyncStorage.getItem('darkMode');
      if (darkModeEnabled !== null) {
        setDarkMode(JSON.parse(darkModeEnabled));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const generateReferralCode = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        const code = `TRE${user.id || 'USER'}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
        setReferralCode(code);
      }
    } catch (error) {
      console.error('Error generating referral code:', error);
    }
  };

  const toggleDarkMode = async (value) => {
    try {
      setDarkMode(value);
      await AsyncStorage.setItem('darkMode', JSON.stringify(value));
      Toast.show({
        type: 'success',
        text1: 'Theme Updated',
        text2: `${value ? 'Dark' : 'Light'} mode enabled`,
      });
    } catch (error) {
      console.error('Error saving dark mode:', error);
    }
  };

  const callEmergency = (number, service) => {
    Alert.alert(
      `Call ${service}`,
      `Do you want to call ${service} (${number})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => Linking.openURL(`tel:${number}`) },
      ]
    );
  };

  const submitFeedback = async () => {
    if (!feedback.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Empty Feedback',
        text2: 'Please enter your feedback',
      });
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          feedback,
          timestamp: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        Toast.show({
          type: 'success',
          text1: 'Feedback Submitted',
          text2: 'Thank you for your valuable feedback!',
        });
        setFeedback('');
        setShowFeedbackModal(false);
      } else {
        throw new Error('Feedback submission failed');
      }
    } catch (error) {
      console.error('Feedback error:', error);
      Toast.show({
        type: 'error',
        text1: 'Submission Failed',
        text2: 'Please try again later',
      });
    }
  };

  const submitReview = async () => {
    if (!review.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Empty Review',
        text2: 'Please enter your review',
      });
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating,
          review,
          timestamp: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        Toast.show({
          type: 'success',
          text1: 'Review Submitted',
          text2: 'Thank you for rating TRE!',
        });
        setReview('');
        setRating(5);
        setShowReviewModal(false);
      } else {
        throw new Error('Review submission failed');
      }
    } catch (error) {
      console.error('Review error:', error);
      Toast.show({
        type: 'error',
        text1: 'Submission Failed',
        text2: 'Please try again later',
      });
    }
  };

  const shareReferralCode = () => {
    const message = `Join TRE - India's best ride-sharing app! Use my referral code ${referralCode} and get ₹100 bonus on your first ride. Download now: https://tre-app.com`;
    
    // In a real app, you would use React Native's Share API
    Toast.show({
      type: 'success',
      text1: 'Referral Code Ready',
      text2: 'Share with friends to earn rewards!',
    });
    
    console.log('Share referral:', message);
  };

  const openWebsite = (url) => {
    Linking.openURL(url).catch(err => {
      Toast.show({
        type: 'error',
        text1: 'Cannot Open Link',
        text2: 'Please try again later',
      });
    });
  };

  const coreFeatures = [
    {
      id: 'sos',
      title: 'SOS Emergency',
      subtitle: 'Quick access to emergency services',
      icon: 'emergency',
      color: '#EF4444',
      action: () => {
        Alert.alert(
          '🚨 Emergency Services',
          'Choose emergency service:',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: '🚔 Police (100)', onPress: () => callEmergency('100', 'Police') },
            { text: '🚑 Ambulance (108)', onPress: () => callEmergency('108', 'Ambulance') },
            { text: '🆘 Emergency (112)', onPress: () => callEmergency('112', 'Emergency Helpline') },
          ]
        );
      },
    },
    {
      id: 'contact',
      title: 'Contact Support',
      subtitle: '24/7 customer support',
      icon: 'support-agent',
      color: '#10B981',
      action: () => {
        Alert.alert(
          '📞 Contact TRE Support',
          'Choose contact method:',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: '📞 Call Support', onPress: () => Linking.openURL('tel:+911800123456') },
            { text: '💬 WhatsApp', onPress: () => Linking.openURL('https://wa.me/911800123456') },
            { text: '📧 Email', onPress: () => Linking.openURL('mailto:support@tre-rides.com') },
          ]
        );
      },
    },
    {
      id: 'referral',
      title: 'Refer & Earn',
      subtitle: 'Earn ₹100 for each referral',
      icon: 'card-giftcard',
      color: '#8B5CF6',
      action: () => setShowReferralModal(true),
    },
    {
      id: 'darkmode',
      title: 'Dark Mode',
      subtitle: 'Switch between light and dark theme',
      icon: 'dark-mode',
      color: '#6B7280',
      action: () => toggleDarkMode(!darkMode),
      toggle: true,
    },
    {
      id: 'feedback',
      title: 'Send Feedback',
      subtitle: 'Help us improve TRE',
      icon: 'feedback',
      color: '#F59E0B',
      action: () => setShowFeedbackModal(true),
    },
    {
      id: 'review',
      title: 'Rate TRE',
      subtitle: 'Share your experience',
      icon: 'star-rate',
      color: '#3B82F6',
      action: () => setShowReviewModal(true),
    },
  ];

  const companyInfo = {
    name: 'TRE - Transport Revolution Enterprise',
    tagline: 'Revolutionizing Transportation in India',
    founded: '2024',
    headquarters: 'New Delhi, India',
    website: 'https://tre-rides.com',
    email: 'info@tre-rides.com',
    phone: '+91 1800 123 456',
    description: 'TRE is India\'s leading ride-sharing platform, committed to providing safe, affordable, and convenient transportation solutions. We connect millions of riders with drivers across the country.',
    mission: 'To make transportation accessible, affordable, and sustainable for everyone.',
    vision: 'To become India\'s most trusted mobility platform.',
    values: ['Safety First', 'Customer Satisfaction', 'Innovation', 'Sustainability', 'Transparency'],
  };

  const renderFeatureCard = (feature) => (
    <TouchableOpacity
      key={feature.id}
      style={[styles.featureCard, { borderLeftColor: feature.color }]}
      onPress={feature.action}
    >
      <View style={styles.featureContent}>
        <View style={[styles.featureIcon, { backgroundColor: feature.color }]}>
          <Icon name={feature.icon} size={24} color="white" />
        </View>
        <View style={styles.featureText}>
          <Text style={styles.featureTitle}>{feature.title}</Text>
          <Text style={styles.featureSubtitle}>{feature.subtitle}</Text>
        </View>
        {feature.toggle ? (
          <Switch
            value={darkMode}
            onValueChange={toggleDarkMode}
            trackColor={{ false: '#D1D5DB', true: feature.color }}
            thumbColor={darkMode ? 'white' : '#F3F4F6'}
          />
        ) : (
          <Icon name="chevron-right" size={24} color="#9CA3AF" />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, darkMode && styles.darkContainer]}>
      <View style={[styles.header, darkMode && styles.darkHeader]}>
        <Text style={[styles.headerTitle, darkMode && styles.darkText]}>Core Features</Text>
        <Text style={[styles.headerSubtitle, darkMode && styles.darkSubtext]}>
          Essential tools and settings
        </Text>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.featuresContainer}>
          <Text style={[styles.sectionTitle, darkMode && styles.darkText]}>Quick Actions</Text>
          {coreFeatures.map(renderFeatureCard)}
        </View>

        <View style={[styles.companyContainer, darkMode && styles.darkCard]}>
          <Text style={[styles.sectionTitle, darkMode && styles.darkText]}>About TRE</Text>
          
          <View style={styles.companyHeader}>
            <Text style={[styles.companyName, darkMode && styles.darkText]}>
              {companyInfo.name}
            </Text>
            <Text style={[styles.companyTagline, darkMode && styles.darkSubtext]}>
              {companyInfo.tagline}
            </Text>
          </View>

          <Text style={[styles.companyDescription, darkMode && styles.darkText]}>
            {companyInfo.description}
          </Text>

          <View style={styles.companyDetails}>
            <View style={styles.detailRow}>
              <Icon name="business" size={20} color="#6B7280" />
              <Text style={[styles.detailText, darkMode && styles.darkText]}>
                Founded: {companyInfo.founded}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Icon name="location-on" size={20} color="#6B7280" />
              <Text style={[styles.detailText, darkMode && styles.darkText]}>
                {companyInfo.headquarters}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.detailRow}
              onPress={() => openWebsite(companyInfo.website)}
            >
              <Icon name="language" size={20} color="#3B82F6" />
              <Text style={[styles.detailText, { color: '#3B82F6' }]}>
                {companyInfo.website}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.valuesContainer}>
            <Text style={[styles.valuesTitle, darkMode && styles.darkText]}>Our Values</Text>
            <View style={styles.valuesList}>
              {companyInfo.values.map((value, index) => (
                <View key={index} style={styles.valueItem}>
                  <Icon name="check-circle" size={16} color="#10B981" />
                  <Text style={[styles.valueText, darkMode && styles.darkText]}>{value}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Feedback Modal */}
      <Modal
        visible={showFeedbackModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowFeedbackModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, darkMode && styles.darkCard]}>
            <Text style={[styles.modalTitle, darkMode && styles.darkText]}>Send Feedback</Text>
            
            <TextInput
              style={[styles.feedbackInput, darkMode && styles.darkInput]}
              placeholder="Share your thoughts about TRE..."
              placeholderTextColor={darkMode ? '#9CA3AF' : '#6B7280'}
              value={feedback}
              onChangeText={setFeedback}
              multiline={true}
              numberOfLines={4}
              textAlignVertical="top"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowFeedbackModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.modalSubmitButton}
                onPress={submitFeedback}
              >
                <Text style={styles.modalSubmitText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Review Modal */}
      <Modal
        visible={showReviewModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowReviewModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, darkMode && styles.darkCard]}>
            <Text style={[styles.modalTitle, darkMode && styles.darkText]}>Rate TRE</Text>
            
            <View style={styles.ratingContainer}>
              <Text style={[styles.ratingLabel, darkMode && styles.darkText]}>Your Rating:</Text>
              <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setRating(star)}
                  >
                    <Icon
                      name="star"
                      size={32}
                      color={star <= rating ? '#F59E0B' : '#D1D5DB'}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TextInput
              style={[styles.feedbackInput, darkMode && styles.darkInput]}
              placeholder="Write your review..."
              placeholderTextColor={darkMode ? '#9CA3AF' : '#6B7280'}
              value={review}
              onChangeText={setReview}
              multiline={true}
              numberOfLines={3}
              textAlignVertical="top"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setShowReviewModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.modalSubmitButton}
                onPress={submitReview}
              >
                <Text style={styles.modalSubmitText}>Submit Review</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Referral Modal */}
      <Modal
        visible={showReferralModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowReferralModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, darkMode && styles.darkCard]}>
            <Text style={[styles.modalTitle, darkMode && styles.darkText]}>Refer & Earn</Text>
            
            <View style={styles.referralContainer}>
              <Text style={[styles.referralText, darkMode && styles.darkText]}>
                Share your referral code and earn ₹100 for each successful referral!
              </Text>
              
              <View style={styles.referralCodeContainer}>
                <Text style={[styles.referralCodeLabel, darkMode && styles.darkText]}>
                  Your Referral Code:
                </Text>
                <View style={styles.referralCodeBox}>
                  <Text style={styles.referralCode}>{referralCode}</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.shareButton}
                onPress={shareReferralCode}
              >
                <Icon name="share" size={20} color="white" />
                <Text style={styles.shareButtonText}>Share Code</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowReferralModal(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  darkContainer: {
    backgroundColor: '#111827',
  },
  header: {
    backgroundColor: '#1F2937',
    padding: 20,
    paddingTop: 40,
  },
  darkHeader: {
    backgroundColor: '#000000',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#D1D5DB',
  },
  darkText: {
    color: '#F9FAFB',
  },
  darkSubtext: {
    color: '#9CA3AF',
  },
  scrollView: {
    flex: 1,
  },
  featuresContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  featureCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  darkCard: {
    backgroundColor: '#1F2937',
  },
  featureContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  featureSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  companyContainer: {
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
  },
  companyHeader: {
    marginBottom: 16,
  },
  companyName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  companyTagline: {
    fontSize: 16,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  companyDescription: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 20,
  },
  companyDetails: {
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#374151',
  },
  valuesContainer: {
    marginTop: 16,
  },
  valuesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  valuesList: {
    gap: 8,
  },
  valueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  valueText: {
    fontSize: 14,
    color: '#374151',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 20,
  },
  feedbackInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    marginBottom: 20,
    minHeight: 80,
  },
  darkInput: {
    backgroundColor: '#374151',
    borderColor: '#4B5563',
    color: '#F9FAFB',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  modalSubmitButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
  },
  modalSubmitText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  ratingContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  ratingLabel: {
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  referralContainer: {
    alignItems: 'center',
  },
  referralText: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 20,
  },
  referralCodeContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  referralCodeLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  referralCodeBox: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#3B82F6',
    borderStyle: 'dashed',
  },
  referralCode: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3B82F6',
    letterSpacing: 2,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
    marginBottom: 20,
  },
  shareButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalCloseButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#6B7280',
    fontSize: 16,
  },
});

export default CoreFeaturesScreen;
