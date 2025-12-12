import React from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import AppNavigator from './src/navigation/AppNavigator';
import Toast from 'react-native-toast-message';
import { store, persistor } from './src/store/store';
import { ErrorBoundary, NavigationErrorBoundary, ReduxErrorBoundary } from './src/components/errorBoundary';

const App = () => {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <ReduxErrorBoundary>
          <PersistGate loading={null} persistor={persistor}>
            <NavigationErrorBoundary>
              <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
              <AppNavigator />
              <Toast />
            </NavigationErrorBoundary>
          </PersistGate>
        </ReduxErrorBoundary>
      </Provider>
    </ErrorBoundary>
  );
};

export default App;
