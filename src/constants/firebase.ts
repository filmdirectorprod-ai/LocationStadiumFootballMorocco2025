// Configuration Firebase pour The Location Stadium Football Morocco 2025
export const firebaseConfig = {
  apiKey: "AIzaSyBINnix6aZ1kWYmczft7YcBuJ9bZSoObZ8",
  authDomain: "locationstadiumfootballmorocco.firebaseapp.com",
  projectId: "locationstadiumfootballmorocco",
  storageBucket: "locationstadiumfootballmorocco.firebasestorage.app",
  messagingSenderId: "587073946495",
  appId: "1:587073946495:web:168c668d74ceaee414104a",
  measurementId: "G-VCM4GD4D9E"
};

// Configuration Google Sign-In
export const googleSignInConfig = {
  webClientId: "986197551781-ui2iedras8b7sbvkgnt7ikndm0q07bca.apps.googleusercontent.com",
  iosClientId: "YOUR_GOOGLE_IOS_CLIENT_ID",
  androidClientId: "YOUR_GOOGLE_ANDROID_CLIENT_ID",
};

// Configuration Google Maps
export const googleMapsConfig = {
  apiKey: "AIzaSyBINnix6aZ1kWYmczft7YcBuJ9bZSoObZ8",
};

// Configuration des notifications push
export const pushNotificationConfig = {
  channelId: "location-stadium-channel",
  channelName: "Location Stadium Notifications",
  channelDescription: "Notifications pour les matchs et actualités CAN 2025",
};

// Configuration des services externes
export const externalServicesConfig = {
  footballDataApi: {
    baseUrl: "https://api.football-data.org/v4",
    apiKey: "857f4fef085f4208be2b15ca344ec4be",
  },
  transportApi: {
    baseUrl: "https://api.transport.maroc.ma/v1",
    apiKey: "YOUR_TRANSPORT_API_KEY",
  },
  tourismApi: {
    baseUrl: "https://api.tourism.maroc.ma/v1",
    apiKey: "YOUR_TOURISM_API_KEY",
  },
};

// Configuration des WebSockets
export const websocketConfig = {
  baseUrl: "wss://api.locationstadium.ma",
  endpoints: {
    liveMatches: "/ws/live-matches",
    liveTransport: "/ws/live-transport",
    socialFeed: "/ws/social-feed",
  },
};

// Configuration des couleurs CAN 2025
export const can2025Colors = {
  primary: "#D4AF37",      // Or
  secondary: "#228B22",    // Vert
  accent: "#DC143C",       // Rouge
  background: "#F5F5F5",   // Blanc cassé
  surface: "#FFFFFF",      // Blanc
  text: "#1C1C1C",         // Noir
  textSecondary: "#666666", // Gris
  success: "#28A745",      // Vert succès
  warning: "#FFC107",      // Jaune d'alerte
  error: "#DC3545",        // Rouge erreur
  info: "#17A2B8",         // Bleu info
};

// Configuration des animations
export const animationConfig = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  easing: {
    easeInOut: "ease-in-out",
    easeOut: "ease-out",
    easeIn: "ease-in",
  },
};

// Configuration des polices
export const fontConfig = {
  primary: {
    regular: "Poppins-Regular",
    medium: "Poppins-Medium",
    semiBold: "Poppins-SemiBold",
    bold: "Poppins-Bold",
  },
  secondary: {
    regular: "Inter-Regular",
    medium: "Inter-Medium",
    semiBold: "Inter-SemiBold",
    bold: "Inter-Bold",
  },
};

// Configuration des dimensions
export const dimensionConfig = {
  borderRadius: {
    small: 4,
    medium: 8,
    large: 12,
    extraLarge: 16,
    round: 50,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  iconSize: {
    small: 16,
    medium: 24,
    large: 32,
    extraLarge: 48,
  },
};

// Configuration des breakpoints pour responsive design
export const breakpointConfig = {
  mobile: 375,
  tablet: 768,
  desktop: 1024,
};

// Configuration des langues supportées
export const languageConfig = {
  supportedLanguages: [
    { code: 'fr', name: 'Français', flag: '🇲🇦' },
    { code: 'ar', name: 'العربية', flag: '🇲🇦' },
    { code: 'en', name: 'English', flag: '🇬🇧' },
  ],
  defaultLanguage: 'fr',
};

// Configuration des fonctionnalités sociales
export const socialConfig = {
  maxFriends: 1000,
  maxChatMessages: 100,
  maxPostLength: 500,
  maxCommentLength: 200,
  maxImageSize: 5 * 1024 * 1024, // 5MB
};

// Configuration du système de pronostics
export const predictionConfig = {
  maxPredictionsPerDay: 10,
  pointsPerCorrectScore: 3,
  pointsPerCorrectResult: 1,
  bonusPointsForPerfectDay: 5,
  maxStreakBonus: 10,
};

// Configuration du cache
export const cacheConfig = {
  maxCacheSize: 100 * 1024 * 1024, // 100MB
  defaultTTL: 24 * 60 * 60 * 1000, // 24 heures
  categories: {
    matches: 60 * 60 * 1000,        // 1 heure
    transport: 15 * 60 * 1000,      // 15 minutes
    tourism: 24 * 60 * 60 * 1000,   // 24 heures
    user: 60 * 60 * 1000,          // 1 heure
  },
};

// Configuration des analytics
export const analyticsConfig = {
  trackScreenViews: true,
  trackUserInteractions: true,
  trackPerformance: true,
  trackErrors: true,
  sampleRate: 1.0, // 100% des utilisateurs
};

// Configuration des permissions
export const permissionsConfig = {
  required: [
    'location',
    'notifications',
    'camera',
    'microphone',
    'storage',
  ],
  optional: [
    'contacts',
    'calendar',
  ],
};

// Configuration des données offline
export const offlineConfig = {
  maxOfflineDays: 7,
  syncInterval: 60 * 60 * 1000, // 1 heure
  criticalData: [
    'user_profile',
    'favorite_teams',
    'match_schedule',
    'stadium_locations',
  ],
};

// Configuration des performances
export const performanceConfig = {
  maxConcurrentRequests: 5,
  requestTimeout: 30000, // 30 secondes
  retryAttempts: 3,
  enableImageOptimization: true,
  enableBundleSplitting: true,
  enableCodeSplitting: true,
};

// Configuration des logs
export const loggingConfig = {
  enableConsoleLogs: __DEV__,
  enableRemoteLogging: !__DEV__,
  logLevel: __DEV__ ? 'debug' : 'error',
  maxLogSize: 10 * 1024 * 1024, // 10MB
};

// Configuration des tests
export const testingConfig = {
  enableTesting: __DEV__,
  mockApis: __DEV__,
  enablePerformanceMonitoring: !__DEV__,
  enableErrorReporting: !__DEV__,
};

// Configuration générale de l'application
export const appConfig = {
  name: "The Location Stadium Football Morocco 2025",
  version: "1.0.0",
  buildNumber: "1",
  bundleId: "ma.locationstadium.football2025",
  packageName: "ma.locationstadium.football2025",
  minOsVersion: {
    ios: "12.0",
    android: "21",
  },
  targetOsVersion: {
    ios: "17.0",
    android: "34",
  },
  supportedOrientations: [
    'portrait',
    'landscape',
  ],
  enableRTL: true,
  enableDarkMode: true,
  enableHaptics: true,
  enableAccessibility: true,
};