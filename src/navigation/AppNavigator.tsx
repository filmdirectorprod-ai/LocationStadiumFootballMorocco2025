import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Écrans d'authentification
import LoginScreen from '@/screens/auth/LoginScreen';
import RegisterScreen from '@/screens/auth/RegisterScreen';

// Écrans principaux
import HomeScreen from '@/screens/main/HomeScreen';
import MapScreen from '@/screens/main/MapScreen';
import MatchesScreen from '@/screens/main/MatchesScreen';
import PredictionsScreen from '@/screens/main/PredictionsScreen';
import SocialScreen from '@/screens/main/SocialScreen';
import ProfileScreen from '@/screens/main/ProfileScreen';

// Écrans secondaires
import StadiumDetailsScreen from '@/screens/stadium/StadiumDetailsScreen';
import MatchDetailsScreen from '@/screens/match/MatchDetailsScreen';
import TransportScreen from '@/screens/transport/TransportScreen';
import TourismScreen from '@/screens/tourism/TourismScreen';
import NewsScreen from '@/screens/news/NewsScreen';

// Constants
import { can2025Colors } from '@/constants/firebase';

// Types
import { MainTabParamList, RootStackParamList } from '@/types/navigation';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Navigation principale avec onglets
const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'Map':
              iconName = 'map';
              break;
            case 'Matches':
              iconName = 'sports-soccer';
              break;
            case 'Predictions':
              iconName = 'analytics';
              break;
            case 'Social':
              iconName = 'people';
              break;
            case 'Profile':
              iconName = 'person';
              break;
            default:
              iconName = 'circle';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: can2025Colors.primary,
        tabBarInactiveTintColor: can2025Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: can2025Colors.surface,
          borderTopColor: can2025Colors.primary,
          borderTopWidth: 2,
          paddingTop: 5,
          paddingBottom: 5,
          height: 60,
        },
        headerStyle: {
          backgroundColor: can2025Colors.primary,
        },
        headerTintColor: can2025Colors.surface,
        headerTitleStyle: {
          fontFamily: 'Poppins-Bold',
          fontSize: 18,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Accueil',
          tabBarLabel: 'Accueil',
        }}
      />
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{
          title: 'Stades',
          tabBarLabel: 'Stades',
        }}
      />
      <Tab.Screen
        name="Matches"
        component={MatchesScreen}
        options={{
          title: 'Matchs',
          tabBarLabel: 'Matchs',
        }}
      />
      <Tab.Screen
        name="Predictions"
        component={PredictionsScreen}
        options={{
          title: 'Pronostics',
          tabBarLabel: 'Pronos',
        }}
      />
      <Tab.Screen
        name="Social"
        component={SocialScreen}
        options={{
          title: 'Social',
          tabBarLabel: 'Social',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profil',
          tabBarLabel: 'Profil',
        }}
      />
    </Tab.Navigator>
  );
};

// Navigateur principal avec stack
export const AppNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Main"
      screenOptions={{
        headerStyle: {
          backgroundColor: can2025Colors.primary,
        },
        headerTintColor: can2025Colors.surface,
        headerTitleStyle: {
          fontFamily: 'Poppins-Bold',
          fontSize: 18,
        },
      }}
    >
      {/* Écrans d'authentification */}
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ headerShown: false }}
      />

      {/* Écran principal avec onglets */}
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />

      {/* Écrans secondaires */}
      <Stack.Screen
        name="StadiumDetails"
        component={StadiumDetailsScreen}
        options={{ title: 'Détails du Stade' }}
      />
      <Stack.Screen
        name="MatchDetails"
        component={MatchDetailsScreen}
        options={{ title: 'Détails du Match' }}
      />
      <Stack.Screen
        name="Transport"
        component={TransportScreen}
        options={{ title: 'Transport' }}
      />
      <Stack.Screen
        name="Tourism"
        component={TourismScreen}
        options={{ title: 'Tourisme' }}
      />
      <Stack.Screen
        name="News"
        component={NewsScreen}
        options={{ title: 'Actualités' }}
      />
    </Stack.Navigator>
  );
};