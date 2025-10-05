import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Firebase
import { firebaseService } from '@/services/firebase';

// Redux Store
import { store, persistor } from '@/store';

// Navigation
import { AppNavigator } from '@/navigation/AppNavigator';

// Constants
import { can2025Colors, appConfig } from '@/constants/firebase';

// Types
import { RootState } from '@/types';

// Hooks
import { useAppSelector } from '@/hooks/redux';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Composant de chargement
const LoadingScreen = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={can2025Colors.primary} />
    <Text style={styles.loadingText}>Chargement de {appConfig.name}...</Text>
  </View>
);

// Composant principal de l'application
const AppContent = () => {
  const { isLoading, isAuthenticated } = useAppSelector((state: RootState) => state.auth);

  useEffect(() => {
    // Initialiser Firebase et écouter les changements d'authentification
    const unsubscribeAuth = firebaseService.onAuthStateChanged((user) => {
      console.log('État d\'authentification changé:', user ? 'Connecté' : 'Déconnecté');
    });

    // Demander les permissions de notifications
    firebaseService.requestNotificationPermission();

    // Écouter les notifications push
    const unsubscribeMessage = firebaseService.onMessage((message) => {
      console.log('Notification reçue:', message);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeMessage();
    };
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <StatusBar
        barStyle="light-content"
        backgroundColor={can2025Colors.primary}
      />
      <AppNavigator />
    </NavigationContainer>
  );
};

// Application principale
const App = () => {
  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate loading={<LoadingScreen />} persistor={persistor}>
            <AppContent />
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: can2025Colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: can2025Colors.text,
    fontFamily: 'Poppins-Medium',
  },
});

export default App;