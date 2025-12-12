import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  StatusBar,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Tts from 'react-native-tts';

const { width, height } = Dimensions.get('window');

const WelcomeScreen = ({ onComplete }) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const navigation = useNavigation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    // Initialize TTS
    if (Platform.OS === 'android') {
      Tts.getInitStatus().then(() => {
        Tts.setDefaultLanguage('en-IN');
        Tts.setDefaultRate(0.5);
        Tts.setDefaultPitch(1.0);
      });
    }

    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Voice greeting after 1 second
    const voiceTimer = setTimeout(() => {
      playVoiceGreeting();
    }, 1000);

    // Auto navigation after 4 seconds
    const navigationTimer = setTimeout(() => {
      handleNavigation();
    }, 4000);

    return () => {
      clearTimeout(voiceTimer);
      clearTimeout(navigationTimer);
      Tts.stop();
    };
  }, []);

  const playVoiceGreeting = () => {
    try {
      const greeting = 'Welcome to RideShare Pro! Aapki ride sirf ek tap ki doori par hai. Your ride is just a tap away.';
      Tts.speak(greeting);
      setVoiceEnabled(true);
    } catch (error) {
      console.log('TTS Error:', error);
    }
  };

  const handleNavigation = () => {
    if (onComplete) {
      onComplete();
    }
  };

  const handleSkip = () => {
    Tts.stop();
    handleNavigation();
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#1e40af" barStyle="light-content" />
      
      {/* Background Gradient Effect */}
      <View style={styles.gradientBackground} />
      
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        {/* Logo Container */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Icon name="directions-car" size={60} color="#1e40af" />
          </View>
          
          {/* Voice Indicator */}
          {voiceEnabled && (
            <Animated.View style={styles.voiceIndicator}>
              <Icon name="volume-up" size={20} color="#fbbf24" />
            </Animated.View>
          )}
        </View>

        {/* App Name */}
        <Text style={styles.appName}>RideShare Pro</Text>
        
        {/* Tagline in English */}
        <Text style={styles.taglineEn}>Your ride is just a tap away</Text>
        
        {/* Tagline in Hindi */}
        <Text style={styles.taglineHi}>आपकी सवारी बस एक टैप की दूरी पर है</Text>

        {/* Features */}
        <View style={styles.featuresContainer}>
          <View style={styles.feature}>
            <Icon name="security" size={24} color="#10b981" />
            <Text style={styles.featureText}>Secure OTP</Text>
          </View>
          <View style={styles.feature}>
            <Icon name="qr-code" size={24} color="#10b981" />
            <Text style={styles.featureText}>QR Payment</Text>
          </View>
          <View style={styles.feature}>
            <Icon name="voice-chat" size={24} color="#10b981" />
            <Text style={styles.featureText}>Voice Booking</Text>
          </View>
        </View>

        {/* Loading Animation */}
        <View style={styles.loadingContainer}>
          <View style={[styles.dot, styles.dot1]} />
          <View style={[styles.dot, styles.dot2]} />
          <View style={[styles.dot, styles.dot3]} />
        </View>

        {/* Voice Status */}
        {voiceEnabled && (
          <View style={styles.voiceStatus}>
            <Icon name="volume-up" size={16} color="#60a5fa" />
            <Text style={styles.voiceStatusText}>Voice greeting enabled</Text>
          </View>
        )}
      </Animated.View>

      {/* Skip Button */}
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={styles.skipText}>Skip</Text>
        <Icon name="arrow-forward" size={20} color="#ffffff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e40af',
  },
  gradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#1e40af',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    position: 'relative',
    marginBottom: 30,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  voiceIndicator: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 35,
    height: 35,
    borderRadius: 17.5,
    backgroundColor: '#fbbf24',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 10,
    textAlign: 'center',
  },
  taglineEn: {
    fontSize: 18,
    color: '#bfdbfe',
    marginBottom: 5,
    textAlign: 'center',
  },
  taglineHi: {
    fontSize: 16,
    color: '#bfdbfe',
    marginBottom: 40,
    textAlign: 'center',
    fontFamily: Platform.OS === 'android' ? 'sans-serif' : 'System',
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 40,
  },
  feature: {
    alignItems: 'center',
  },
  featureText: {
    color: '#ffffff',
    fontSize: 12,
    marginTop: 5,
    textAlign: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ffffff',
    marginHorizontal: 4,
  },
  dot1: {
    opacity: 1,
  },
  dot2: {
    opacity: 0.7,
  },
  dot3: {
    opacity: 0.4,
  },
  voiceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  voiceStatusText: {
    color: '#60a5fa',
    fontSize: 14,
    marginLeft: 5,
  },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  skipText: {
    color: '#ffffff',
    fontSize: 16,
    marginRight: 5,
  },
});

export default WelcomeScreen;
