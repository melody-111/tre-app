import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useDispatch } from 'react-redux';
import ErrorBoundary from './ErrorBoundary';

const ReduxErrorFallback = ({ error, onRestart, onReport }) => {
  const dispatch = useDispatch();

  const handleClearState = () => {
    // Clear all Redux state and restart
    try {
      // You can dispatch actions to reset specific slices here
      // dispatch(resetAuthState());
      // dispatch(resetUserState());
      // dispatch(resetDriverState());
      onRestart();
    } catch (err) {
      console.error('Error clearing Redux state:', err);
      onRestart();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.errorContainer}>
        <Icon name="storage" size={80} color="#FF6B6B" />
        
        <Text style={styles.title}>State Management Error</Text>
        
        <Text style={styles.message}>
          There was a problem with the app's state management. This might be due to corrupted data or a Redux store issue.
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleClearState}
          >
            <Icon name="refresh" size={20} color="#FFFFFF" />
            <Text style={styles.primaryButtonText}>Reset & Restart</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={onRestart}
          >
            <Icon name="replay" size={20} color="#666666" />
            <Text style={styles.secondaryButtonText}>Try Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={onReport}
          >
            <Icon name="bug-report" size={20} color="#666666" />
            <Text style={styles.secondaryButtonText}>Report Issue</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.helpText}>
          Resetting will clear your current session but preserve your account data.
        </Text>
      </View>
    </View>
  );
};

const ReduxErrorBoundary = ({ children }) => {
  return (
    <ErrorBoundary fallback={ReduxErrorFallback}>
      {children}
    </ErrorBoundary>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    maxWidth: '100%',
    width: '100%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
    marginBottom: 20,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 8,
  },
  primaryButton: {
    backgroundColor: '#FF6B6B',
  },
  secondaryButton: {
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButtonText: {
    color: '#666666',
    fontSize: 16,
    fontWeight: '500',
  },
  helpText: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default ReduxErrorBoundary;
