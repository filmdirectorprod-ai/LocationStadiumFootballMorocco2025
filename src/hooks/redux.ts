
import React from 'react';
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from '@/store';
import { Location } from '@/types';

// Hooks Redux typés
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Hook personnalisé pour les actions asynchrones
export const useAppAction = () => {
  const dispatch = useAppDispatch();

  return {
    dispatch,
    // Méthode helper pour les actions avec loading states
    withLoading: async <T>(
      action: () => Promise<T>,
      setLoading?: (loading: boolean) => void
    ): Promise<T> => {
      try {
        setLoading?.(true);
        const result = await action();
        return result;
      } catch (error) {
        console.error('Erreur dans l\'action:', error);
        throw error;
      } finally {
        setLoading?.(false);
      }
    },
  };
};

// Hook pour la gestion des erreurs
export const useErrorHandler = () => {
  const handleError = (error: any, context?: string) => {
    console.error(`Erreur ${context ? `dans ${context}` : ''}:`, error);

    // Ici vous pouvez intégrer votre système de logging d'erreurs
    // Par exemple, envoyer l'erreur à Sentry, Firebase Crashlytics, etc.

    return {
      message: error.message || 'Une erreur inattendue s\'est produite',
      code: error.code || 'UNKNOWN_ERROR',
      context,
    };
  };

  return { handleError };
};

// Hook pour la gestion du cache
export const useCache = () => {
  const getCachedData = <T>(key: string): T | null => {
    try {
      // Utiliser MMKV pour le cache rapide
      const storage = require('react-native-mmkv');
      const cached = storage.getString(`cache_${key}`);
      if (cached) {
        const { data, timestamp, ttl } = JSON.parse(cached);
        if (Date.now() - timestamp < ttl) {
          return data;
        } else {
          // Données expirées, supprimer du cache
          storage.delete(`cache_${key}`);
        }
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du cache:', error);
    }
    return null;
  };

  const setCachedData = <T>(key: string, data: T, ttl: number = 5 * 60 * 1000): void => {
    try {
      const storage = require('react-native-mmkv');
      const cacheData = {
        data,
        timestamp: Date.now(),
        ttl,
      };
      storage.set(`cache_${key}`, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du cache:', error);
    }
  };

  const clearCache = (key?: string): void => {
    try {
      const storage = require('react-native-mmkv');
      if (key) {
        storage.delete(`cache_${key}`);
      } else {
        // Effacer tout le cache
        const keys = storage.getAllKeys();
        keys.forEach(k => {
          if (k.startsWith('cache_')) {
            storage.delete(k);
          }
        });
      }
    } catch (error) {
      console.error('Erreur lors de l\'effacement du cache:', error);
    }
  };

  return {
    getCachedData,
    setCachedData,
    clearCache,
  };
};

// Hook pour la gestion des permissions
export const usePermissions = () => {
  const [permissions, setPermissions] = React.useState<Record<string, boolean>>({});

  const requestPermission = async (permission: string): Promise<boolean> => {
    try {
      // Ici vous intégrerez react-native-permissions
      // const result = await request(PERMISSIONS.ANDROID[permission]);
      // return result === RESULTS.GRANTED;

      // Pour l'instant, retourner true (à implémenter)
      return true;
    } catch (error) {
      console.error(`Erreur lors de la demande de permission ${permission}:`, error);
      return false;
    }
  };

  const checkPermission = async (permission: string): Promise<boolean> => {
    try {
      // Ici vous intégrerez react-native-permissions
      // const result = await check(PERMISSIONS.ANDROID[permission]);
      // return result === RESULTS.GRANTED;

      // Pour l'instant, retourner true (à implémenter)
      return true;
    } catch (error) {
      console.error(`Erreur lors de la vérification de permission ${permission}:`, error);
      return false;
    }
  };

  return {
    permissions,
    requestPermission,
    checkPermission,
  };
};

// Hook pour la gestion de la connectivité réseau
export const useNetwork = () => {
  const [isConnected, setIsConnected] = React.useState(true);
  const [connectionType, setConnectionType] = React.useState<string>('unknown');

  React.useEffect(() => {
    // Ici vous intégrerez NetInfo pour surveiller la connectivité
    // const unsubscribe = NetInfo.addEventListener(state => {
    //   setIsConnected(state.isConnected);
    //   setConnectionType(state.type);
    // });
    // return () => unsubscribe();

    // Pour l'instant, simuler une connexion
    setIsConnected(true);
    setConnectionType('wifi');
  }, []);

  return {
    isConnected,
    connectionType,
  };
};

// Hook pour la gestion du stockage local
export const useStorage = () => {
  const setItem = async (key: string, value: any): Promise<void> => {
    try {
      const storage = require('react-native-mmkv');
      storage.set(key, JSON.stringify(value));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      throw error;
    }
  };

  const getItem = async <T>(key: string): Promise<T | null> => {
    try {
      const storage = require('react-native-mmkv');
      const value = storage.getString(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Erreur lors de la récupération:', error);
      return null;
    }
  };

  const removeItem = async (key: string): Promise<void> => {
    try {
      const storage = require('react-native-mmkv');
      storage.delete(key);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      throw error;
    }
  };

  const clear = async (): Promise<void> => {
    try {
      const storage = require('react-native-mmkv');
      storage.clearAll();
    } catch (error) {
      console.error('Erreur lors de l\'effacement:', error);
      throw error;
    }
  };

  return {
    setItem,
    getItem,
    removeItem,
    clear,
  };
};

// Hook pour la gestion des analytics
export const useAnalytics = () => {
  const trackEvent = (eventName: string, parameters?: Record<string, any>) => {
    try {
      // Ici vous intégrerez votre système d'analytics (Firebase Analytics, etc.)
      console.log('Analytics Event:', eventName, parameters);

      // Exemple d'intégration Firebase Analytics
      // analytics().logEvent(eventName, parameters);
    } catch (error) {
      console.error('Erreur lors du tracking:', error);
    }
  };

  const trackScreen = (screenName: string, screenClass?: string) => {
    try {
      // Ici vous intégrerez votre système d'analytics
      console.log('Analytics Screen:', screenName, screenClass);

      // Exemple d'intégration Firebase Analytics
      // analytics().logScreenView({
      //   screen_name: screenName,
      //   screen_class: screenClass,
      // });
    } catch (error) {
      console.error('Erreur lors du tracking d\'écran:', error);
    }
  };

  return {
    trackEvent,
    trackScreen,
  };
};

// Hook pour la gestion des notifications locales
export const useLocalNotifications = () => {
  const scheduleNotification = async (
    title: string,
    message: string,
    scheduledTime: Date,
    data?: any
  ) => {
    try {
      // Ici vous intégrerez react-native-push-notification
      console.log('Notification programmée:', title, message, scheduledTime);

      // Exemple d'intégration
      // PushNotification.localNotificationSchedule({
      //   title,
      //   message,
      //   date: scheduledTime,
      //   userInfo: data,
      // });
    } catch (error) {
      console.error('Erreur lors de la programmation de notification:', error);
    }
  };

  const cancelNotification = async (notificationId: string) => {
    try {
      // Ici vous intégrerez react-native-push-notification
      console.log('Notification annulée:', notificationId);

      // Exemple d'intégration
      // PushNotification.cancelLocalNotification(notificationId);
    } catch (error) {
      console.error('Erreur lors de l\'annulation de notification:', error);
    }
  };

  return {
    scheduleNotification,
    cancelNotification,
  };
};

// Hook pour la gestion de la géolocalisation
export const useLocation = () => {
  const [location, setLocation] = React.useState<Location | null>(null);
  const [isTracking, setIsTracking] = React.useState(false);

  const getCurrentLocation = async (): Promise<Location | null> => {
    try {
      // Ici vous intégrerez react-native-geolocation-service
      console.log('Récupération de la position actuelle');

      // Exemple d'intégration
      // const position = await Geolocation.getCurrentPosition(
      //   (pos) => {
      //     const location: Location = {
      //       latitude: pos.coords.latitude,
      //       longitude: pos.coords.longitude,
      //       accuracy: pos.coords.accuracy,
      //     };
      //     setLocation(location);
      //     return location;
      //   },
      //   (error) => {
      //     console.error('Erreur de géolocalisation:', error);
      //     return null;
      //   }
      // );

      return null;
    } catch (error) {
      console.error('Erreur lors de la récupération de la position:', error);
      return null;
    }
  };

  const startTracking = async () => {
    try {
      setIsTracking(true);
      // Ici vous intégrerez le tracking de géolocalisation
      console.log('Démarrage du tracking de géolocalisation');
    } catch (error) {
      console.error('Erreur lors du démarrage du tracking:', error);
      setIsTracking(false);
    }
  };

  const stopTracking = () => {
    try {
      setIsTracking(false);
      // Ici vous arrêterez le tracking de géolocalisation
      console.log('Arrêt du tracking de géolocalisation');
    } catch (error) {
      console.error('Erreur lors de l\'arrêt du tracking:', error);
    }
  };

  return {
    location,
    isTracking,
    getCurrentLocation,
    startTracking,
    stopTracking,
  };
};

// Hook pour la gestion des thèmes
export const useTheme = () => {
  const [theme, setTheme] = React.useState<'light' | 'dark' | 'auto'>('auto');

  const getCurrentTheme = (): 'light' | 'dark' => {
    if (theme === 'auto') {
      // Ici vous détecterez le thème système
      // return Appearance.getColorScheme() || 'light';
      return 'light';
    }
    return theme;
  };

  const toggleTheme = () => {
    setTheme(prev => {
      switch (prev) {
        case 'light':
          return 'dark';
        case 'dark':
          return 'auto';
        case 'auto':
          return 'light';
        default:
          return 'light';
      }
    });
  };

  return {
    theme,
    setTheme,
    currentTheme: getCurrentTheme(),
    toggleTheme,
  };
};

// Hook pour la gestion de l'internationalisation
export const useTranslation = () => {
  const [language, setLanguage] = React.useState('fr');

  const t = (key: string, params?: Record<string, string>): string => {
    // Ici vous intégrerez votre système de traduction (react-native-localize, i18next, etc.)
    // Pour l'instant, retourner la clé
    return key;
  };

  const changeLanguage = async (lang: string) => {
    try {
      setLanguage(lang);
      // Ici vous sauvegarderez la langue choisie
      console.log('Changement de langue:', lang);
    } catch (error) {
      console.error('Erreur lors du changement de langue:', error);
    }
  };

  return {
    language,
    setLanguage,
    t,
    changeLanguage,
  };
};

// Hook pour la gestion des performances
export const usePerformance = () => {
  const [metrics, setMetrics] = React.useState({
    renderTime: 0,
    memoryUsage: 0,
    batteryLevel: 0,
  });

  const measureRenderTime = (componentName: string) => {
    const startTime = performance.now();

    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;

      setMetrics(prev => ({
        ...prev,
        renderTime,
      }));

      console.log(`Temps de rendu ${componentName}:`, renderTime);
    };
  };

  const getMemoryUsage = async () => {
    try {
      // Ici vous récupérerez l'utilisation mémoire
      // const memUsage = await DeviceInfo.getTotalMemory();
      // setMetrics(prev => ({ ...prev, memoryUsage: memUsage }));
      return 0;
    } catch (error) {
      console.error('Erreur lors de la récupération mémoire:', error);
      return 0;
    }
  };

  return {
    metrics,
    measureRenderTime,
    getMemoryUsage,
  };
};

// Hook pour la gestion des gestes tactiles
export const useGestures = () => {
  const [gestureState, setGestureState] = React.useState({
    isGesturing: false,
    gestureType: null as string | null,
  });

  const onGestureStart = (gestureType: string) => {
    setGestureState({
      isGesturing: true,
      gestureType,
    });
  };

  const onGestureEnd = () => {
    setGestureState({
      isGesturing: false,
      gestureType: null,
    });
  };

  return {
    gestureState,
    onGestureStart,
    onGestureEnd,
  };
};

// Hook pour la gestion du focus
export const useFocus = () => {
  const [isFocused, setIsFocused] = React.useState(false);

  const onFocus = () => setIsFocused(true);
  const onBlur = () => setIsFocused(false);

  return {
    isFocused,
    onFocus,
    onBlur,
  };
};

// Hook pour la gestion du clavier
export const useKeyboard = () => {
  const [keyboardHeight, setKeyboardHeight] = React.useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = React.useState(false);

  React.useEffect(() => {
    // Ici vous écouterez les événements du clavier
    // const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', (e) => {
    //   setKeyboardHeight(e.endCoordinates.height);
    //   setIsKeyboardVisible(true);
    // });
    // const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
    //   setKeyboardHeight(0);
    //   setIsKeyboardVisible(false);
    // });
    // return () => {
    //   keyboardDidShowListener.remove();
    //   keyboardDidHideListener.remove();
    // };
  }, []);

  return {
    keyboardHeight,
    isKeyboardVisible,
  };
};

// Hook pour la gestion des dimensions de l'écran
export const useDimensions = () => {
  const [dimensions, setDimensions] = React.useState({
    width: 0,
    height: 0,
  });

  React.useEffect(() => {
    // Ici vous écouterez les changements de dimensions
    // const subscription = Dimensions.addEventListener('change', ({ window }) => {
    //   setDimensions({
    //     width: window.width,
    //     height: window.height,
    //   });
    // });
    // return () => subscription?.remove();
  }, []);

  return dimensions;
};

// Hook pour la gestion de l'orientation
export const useOrientation = () => {
  const [orientation, setOrientation] = React.useState<'portrait' | 'landscape'>('portrait');

  React.useEffect(() => {
    // Ici vous écouterez les changements d'orientation
    // const subscription = Orientation.addOrientationListener((orientation) => {
    //   setOrientation(orientation);
    // });
    // return () => subscription?.remove();
  }, []);

  return orientation;
};

// Hook pour la gestion des appareils externes
export const useDevice = () => {
  const [deviceInfo, setDeviceInfo] = React.useState({
    isTablet: false,
    hasNotch: false,
    brand: 'unknown',
    model: 'unknown',
  });

  React.useEffect(() => {
    // Ici vous récupérerez les informations de l'appareil
    // const getDeviceInfo = async () => {
    //   const isTablet = await DeviceInfo.isTablet();
    //   const hasNotch = await DeviceInfo.hasNotch();
    //   const brand = await DeviceInfo.getBrand();
    //   const model = await DeviceInfo.getModel();
    //
    //   setDeviceInfo({
    //     isTablet,
    //     hasNotch,
    //     brand,
    //     model,
    //   });
    // };
    // getDeviceInfo();
  }, []);

  return deviceInfo;
};

// Hook pour la gestion de la batterie
export const useBattery = () => {
  const [batteryLevel, setBatteryLevel] = React.useState(0);
  const [isLowPowerMode, setIsLowPowerMode] = React.useState(false);

  React.useEffect(() => {
    // Ici vous écouterez les changements de batterie
    // const subscription = Battery.addBatteryListener(({ level, lowPowerMode }) => {
    //   setBatteryLevel(level);
    //   setIsLowPowerMode(lowPowerMode);
    // });
    // return () => subscription?.remove();
  }, []);

  return {
    batteryLevel,
    isLowPowerMode,
  };
};

// Hook pour la gestion des vibrations haptiques
export const useHaptics = () => {
  const triggerHaptic = (type: 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning') => {
    try {
      // Ici vous intégrerez react-native-haptic-feedback
      console.log('Haptic feedback:', type);

      // Exemple d'intégration
      // const Haptics = require('react-native-haptic-feedback');
      // const options = { enableVibrationFallback: true, ignoreAndroidSystemSettings: false };
      // Haptics.trigger(type === 'light' ? 'impactLight' : type === 'medium' ? 'impactMedium' : 'impactHeavy', options);
    } catch (error) {
      console.error('Erreur lors du feedback haptique:', error);
    }
  };

  return { triggerHaptic };
};

// Hook pour la gestion des sons système
export const useSound = () => {
  const playSound = (soundName: string) => {
    try {
      // Ici vous intégrerez react-native-sound
      console.log('Lecture du son:', soundName);

      // Exemple d'intégration
      // const sound = new Sound(soundName, Sound.MAIN_BUNDLE, (error) => {
      //   if (error) {
      //     console.error('Erreur lors du chargement du son:', error);
      //     return;
      //   }
      //   sound.play((success) => {
      //     if (!success) {
      //       console.error('Erreur lors de la lecture du son');
      //     }
      //   });
      // });
    } catch (error) {
      console.error('Erreur lors de la lecture du son:', error);
    }
  };

  return { playSound };
};

// Hook pour la gestion des partages
export const useShare = () => {
  const shareContent = async (content: {
    message?: string;
    url?: string;
    title?: string;
  }) => {
    try {
      // Ici vous intégrerez react-native-share
      console.log('Partage de contenu:', content);

      // Exemple d'intégration
      // const result = await Share.open({
      //   message: content.message,
      //   url: content.url,
      //   title: content.title,
      // });
      // return result;
    } catch (error) {
      console.error('Erreur lors du partage:', error);
      throw error;
    }
  };

  return { shareContent };
};

// Hook pour la gestion des images
export const useImagePicker = () => {
  const pickImage = async (options?: {
    mediaType?: 'photo' | 'video' | 'mixed';
    quality?: number;
    maxWidth?: number;
    maxHeight?: number;
  }) => {
    try {
      // Ici vous intégrerez react-native-image-picker
      console.log('Sélection d\'image:', options);

      // Exemple d'intégration
      // const result = await launchImageLibrary({
      //   mediaType: options?.mediaType || 'photo',
      //   quality: options?.quality || 0.8,
      //   maxWidth: options?.maxWidth || 1920,
      //   maxHeight: options?.maxHeight || 1080,
      // });
      // return result;
    } catch (error) {
      console.error('Erreur lors de la sélection d\'image:', error);
      throw error;
    }
  };

  const takePhoto = async (options?: {
    quality?: number;
    maxWidth?: number;
    maxHeight?: number;
  }) => {
    try {
      // Ici vous intégrerez react-native-image-picker
      console.log('Prise de photo:', options);

      // Exemple d'intégration
      // const result = await launchCamera({
      //   quality: options?.quality || 0.8,
      //   maxWidth: options?.maxWidth || 1920,
      //   maxHeight: options?.maxHeight || 1080,
      // });
      // return result;
    } catch (error) {
      console.error('Erreur lors de la prise de photo:', error);
      throw error;
    }
  };

  return { pickImage, takePhoto };
};

// Hook pour la gestion des fichiers
export const useFileSystem = () => {
  const readFile = async (filePath: string): Promise<string> => {
    try {
      // Ici vous intégrerez react-native-fs
      console.log('Lecture du fichier:', filePath);

      // Exemple d'intégration
      // const content = await RNFS.readFile(filePath, 'utf8');
      // return content;
      return '';
    } catch (error) {
      console.error('Erreur lors de la lecture du fichier:', error);
      throw error;
    }
  };

  const writeFile = async (filePath: string, content: string): Promise<void> => {
    try {
      // Ici vous intégrerez react-native-fs
      console.log('Écriture du fichier:', filePath);

      // Exemple d'intégration
      // await RNFS.writeFile(filePath, content, 'utf8');
    } catch (error) {
      console.error('Erreur lors de l\'écriture du fichier:', error);
      throw error;
    }
  };

  const deleteFile = async (filePath: string): Promise<void> => {
    try {
      // Ici vous intégrerez react-native-fs
      console.log('Suppression du fichier:', filePath);

      // Exemple d'intégration
      // await RNFS.unlink(filePath);
    } catch (error) {
      console.error('Erreur lors de la suppression du fichier:', error);
      throw error;
    }
  };

  return { readFile, writeFile, deleteFile };
};

// Hook pour la gestion des WebSockets
export const useWebSocket = (url: string) => {
  const [isConnected, setIsConnected] = React.useState(false);
  const [data, setData] = React.useState<any>(null);

  React.useEffect(() => {
    // Ici vous intégrerez votre client WebSocket
    console.log('Connexion WebSocket:', url);

    // Exemple d'intégration avec socket.io-client
    // const socket = io(url);
    // socket.on('connect', () => setIsConnected(true));
    // socket.on('disconnect', () => setIsConnected(false));
    // socket.on('data', (receivedData) => setData(receivedData));
    // return () => socket.disconnect();
  }, [url]);

  const send = (message: any) => {
    try {
      // Ici vous enverrez des données via WebSocket
      console.log('Envoi WebSocket:', message);
    } catch (error) {
      console.error('Erreur lors de l\'envoi WebSocket:', error);
    }
  };

  return {
    isConnected,
    data,
    send,
  };
};

// Hook pour la gestion des requêtes HTTP
export const useHttpClient = () => {
  const [isLoading, setIsLoading] = React.useState(false);

  const get = async <T>(url: string, config?: any): Promise<T> => {
    try {
      setIsLoading(true);
      // Ici vous intégrerez axios ou fetch
      console.log('Requête GET:', url);

      // Exemple d'intégration avec axios
      // const response = await axios.get<T>(url, config);
      // return response.data;
      return {} as T;
    } catch (error) {
      console.error('Erreur lors de la requête GET:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const post = async <T>(url: string, data?: any, config?: any): Promise<T> => {
    try {
      setIsLoading(true);
      // Ici vous intégrerez axios ou fetch
      console.log('Requête POST:', url, data);

      // Exemple d'intégration avec axios
      // const response = await axios.post<T>(url, data, config);
      // return response.data;
      return {} as T;
    } catch (error) {
      console.error('Erreur lors de la requête POST:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const put = async <T>(url: string, data?: any, config?: any): Promise<T> => {
    try {
      setIsLoading(true);
      // Ici vous intégrerez axios ou fetch
      console.log('Requête PUT:', url, data);

      // Exemple d'intégration avec axios
      // const response = await axios.put<T>(url, data, config);
      // return response.data;
      return {} as T;
    } catch (error) {
      console.error('Erreur lors de la requête PUT:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const del = async <T>(url: string, config?: any): Promise<T> => {
    try {
      setIsLoading(true);
      // Ici vous intégrerez axios ou fetch
      console.log('Requête DELETE:', url);

      // Exemple d'intégration avec axios
      // const response = await axios.delete<T>(url, config);
      // return response.data;
      return {} as T;
    } catch (error) {
      console.error('Erreur lors de la requête DELETE:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    get,
    post,
    put,
    delete: del,
  };
};

// Hook pour la gestion des animations
export const useAnimation = () => {
  const [animatedValue] = React.useState(new Animated.Value(0));

  const fadeIn = (duration: number = 300) => {
    return Animated.timing(animatedValue, {
      toValue: 1,
      duration,
      useNativeDriver: true,
    });
  };

  const fadeOut = (duration: number = 300) => {
    return Animated.timing(animatedValue, {
      toValue: 0,
      duration,
      useNativeDriver: true,
    });
  };

  const slideIn = (direction: 'up' | 'down' | 'left' | 'right', distance: number = 300) => {
    const outputRange = direction === 'up' ? [distance, 0] :
                       direction === 'down' ? [-distance, 0] :
                       direction === 'left' ? [distance, 0] : [-distance, 0];

    return Animated.timing(animatedValue, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    });
  };

  return {
    animatedValue,
    fadeIn,
    fadeOut,
    slideIn,
  };
};

// Hook pour la gestion des formulaires
export const useForm = <T extends Record<string, any>>(initialValues: T) => {
  const [values, setValues] = React.useState<T>(initialValues);
  const [errors, setErrors] = React.useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = React.useState<Partial<Record<keyof T, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const setValue = <K extends keyof T>(field: K, value: T[K]) => {
    setValues(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const setError = <K extends keyof T>(field: K, error: string) => {
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  const setTouched = <K extends keyof T>(field: K, isTouched: boolean = true) => {
    setTouched(prev => ({ ...prev, [field]: isTouched }));
  };

  const validate = (): boolean => {
    // Ici vous implémenterez votre logique de validation
    return Object.keys(errors).length === 0;
  };

  const reset = () => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  };

  const handleSubmit = async (onSubmit: (values: T) => Promise<void>) => {
    setIsSubmitting(true);
    try {
      if (validate()) {
        await onSubmit(values);
      }
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    values,
    errors,
    touched,
    isSubmitting,
    setValue,
    setError,
    setTouched,
    validate,
    reset,
    handleSubmit,
  };
};

// Hook pour la gestion des intervalles
export const useInterval = (callback: () => void, delay: number | null) => {
  const savedCallback = React.useRef(callback);

  React.useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  React.useEffect(() => {
    if (delay !== null) {
      const id = setInterval(() => savedCallback.current(), delay);
      return () => clearInterval(id);
    }
  }, [delay]);
};

// Hook pour la gestion des timeouts
export const useTimeout = (callback: () => void, delay: number | null) => {
  const savedCallback = React.useRef(callback);

  React.useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  React.useEffect(() => {
    if (delay !== null) {
      const id = setTimeout(() => savedCallback.current(), delay);
      return () => clearTimeout(id);
    }
  }, [delay]);
};

// Hook pour la gestion des effets précédents
export const usePrevious = <T>(value: T): T | undefined => {
  const ref = React.useRef<T>();
  React.useEffect(() => {
    ref.current = value;
  });
  return ref.current;
};

// Hook pour la gestion des références avec callback
export const useCallbackRef = <T>() => {
  const [ref, setRef] = React.useState<T | null>(null);
  const fn = React.useCallback((node: T | null) => {
    setRef(node);
  }, []);
  return [ref, fn] as const;
};

// Hook pour la gestion des valeurs débouncées
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Hook pour la gestion des valeurs throttlées
export const useThrottle = <T>(value: T, limit: number): T => {
  const [throttledValue, setThrottledValue] = React.useState<T>(value);
  const lastRan = React.useRef<number>(Date.now());

  React.useEffect(() => {
    const handler = setTimeout(() => {
      if (Date.now() - lastRan.current >= limit) {
        setThrottledValue(value);
        lastRan.current = Date.now();
      }
    }, limit - (Date.now() - lastRan.current));

    return () => {
      clearTimeout(handler);
    };
  }, [value, limit]);

  return throttledValue;
};

// Hook pour la gestion des valeurs mémorisées
export const useMemoizedValue = <T>(factory: () => T, deps: React.DependencyList): T => {
  const ref = React.useRef<{ value: T; deps: React.DependencyList }>();

  if (!ref.current || !depsEqual(ref.current.deps, deps)) {
    ref.current = { value: factory(), deps };
  }

  return ref.current.value;
};

// Fonction utilitaire pour comparer les dépendances
const depsEqual = (a: React.DependencyList, b: React.DependencyList): boolean => {
  if (a.length !== b.length) return false;
  return a.every((dep, index) => Object.is(dep, b[index]));
};

// Hook pour la gestion des événements
export const useEventListener = <T extends EventTarget>(
  target: T | null,
  type: string,
  listener: (event: Event) => void,
  options?: boolean | AddEventListenerOptions
) => {
  React.useEffect(() => {
    if (target) {
      target.addEventListener(type, listener, options);
      return () => target.removeEventListener(type, listener, options);
    }
  }, [target, type, listener, options]);
};

// Hook pour la gestion des valeurs locales
export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = React.useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Erreur lors de la récupération du localStorage:', error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde dans localStorage:', error);
    }
  };

  return [storedValue, setValue] as const;
};

// Hook pour la gestion des valeurs de session
export const useSessionStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = React.useState<T>(() => {
    try {
      const item = window.sessionStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Erreur lors de la récupération du sessionStorage:', error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.sessionStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde dans sessionStorage:', error);
    }
  };

  return [storedValue, setValue] as const;
};

// Hook pour la gestion des valeurs synchronisées
export const useSyncExternalStore = <T>(
  subscribe: (onStoreChange: () => void) => () => void,
  getSnapshot: () => T
): T => {
  return React.useSyncExternalStore(subscribe, getSnapshot);
};

// Hook pour la gestion des valeurs dérivées
export const useDerivedState = <T>(derive: () => T): T => {
  const [state, setState] = React.useState(derive);

  React.useEffect(() => {
    setState(derive());
  }, [derive]);

  return state;
};

// Hook pour la gestion des valeurs avec reset
export const useResetState = <T>(initialValue: T) => {
  const [state, setState] = React.useState(initialValue);

  const reset = React.useCallback(() => {
    setState(initialValue);
  }, [initialValue]);

  return [state, setState, reset] as const;
};

// Hook pour la gestion des valeurs avec undo/redo
export const useUndo = <T>(initialValue: T) => {
  const [state, setState] = React.useState(initialValue);
  const [history, setHistory] = React.useState([initialValue]);
  const [index, setIndex] = React.useState(0);

  const set = React.useCallback((value: T) => {
    setState(value);
    setHistory(prev => [...prev.slice(0, index + 1), value]);
    setIndex(prev => prev + 1);
  }, [index]);

  const undo = React.useCallback(() => {
    if (index > 0) {
      const newIndex = index - 1;
      setIndex(newIndex);
      setState(history[newIndex]);
    }
  }, [index, history]);

  const redo = React.useCallback(() => {
    if (index < history.length - 1) {
      const newIndex = index + 1;
      setIndex(newIndex);
      setState(history[newIndex]);
    }
  }, [index, history]);

  const canUndo = index > 0;
  const canRedo = index < history.length - 1;

  return { state, set, undo, redo, canUndo, canRedo };
};

// Hook pour la gestion des valeurs avec validation
export const useValidatedState = <T>(
  initialValue: T,
  validate: (value: T) => boolean | string
) => {
  const [state, setState] = React.useState(initialValue);
  const [error, setError] = React.useState<string | null>(null);

  const set = React.useCallback((value: T) => {
    const validation = validate(value);
    if (validation === true) {
      setState(value);
      setError(null);
    } else {
      setError(typeof validation === 'string' ? validation : 'Valeur invalide');
    }
  }, [validate]);

  return { state, set, error };
};

// Hook pour la gestion des valeurs avec transformation
export const useTransformedState = <T, U>(
  initialValue: T,
  transform: (value: T) => U,
  reverseTransform: (value: U) => T
) => {
  const [internalState, setInternalState] = React.useState(initialValue);
  const [externalState, setExternalState] = React.useState(transform(initialValue));

  const set = React.useCallback((value: U) => {
    const internalValue = reverseTransform(value);
    setInternalState(internalValue);
    setExternalState(value);
  }, [reverseTransform]);

  return { internalState, externalState, set };
};

// Hook pour la gestion des valeurs avec debounce
export const useDebouncedState = <T>(initialValue: T, delay: number) => {
  const [state, setState] = React.useState(initialValue);
  const [debouncedState, setDebouncedState] = React.useState(initialValue);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedState(state);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [state, delay]);

  return { state, debouncedState, setState };
};

// Hook pour la gestion des valeurs avec throttle
export const useThrottledState = <T>(initialValue: T, limit: number) => {
  const [state, setState] = React.useState(initialValue);
  const [throttledState, setThrottledState] = React.useState(initialValue);
  const lastRan = React.useRef<number>(Date.now());

  React.useEffect(() => {
    const handler = setTimeout(() => {
      if (Date.now() - lastRan.current >= limit) {
        setThrottledState(state);
        lastRan.current = Date.now();
      }
    }, limit - (Date.now() - lastRan.current));

    return () => {
      clearTimeout(handler);
    };
  }, [state, limit]);

  return { state, throttledState, setState };
};

// Hook pour la gestion des valeurs avec callback
export const useStateWithCallback = <T>(initialValue: T) => {
  const [state, setState] = React.useState(initialValue);

  const set = React.useCallback((value: T | ((prev: T) => T), callback?: (state: T) => void) => {
    setState(prev => {
      const nextValue = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      callback?.(nextValue);
      return nextValue;
    });
  }, []);

  return [state, set] as const;
};

// Hook pour la gestion des valeurs avec history
export const useStateWithHistory = <T>(initialValue: T, maxHistorySize: number = 10) => {
  const [state, setState] = React.useState(initialValue);
  const [history, setHistory] = React.useState([initialValue]);
  const [index, setIndex] = React.useState(0);

  const set = React.useCallback((value: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextValue = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      setHistory(prevHistory => {
        const newHistory = [...prevHistory.slice(0, index + 1), nextValue];
        return newHistory.length > maxHistorySize ? newHistory.slice(-maxHistorySize) : newHistory;
      });
      setIndex(prevIndex => prevIndex + 1);
      return nextValue;
    });
  }, [index, maxHistorySize]);

  const undo = React.useCallback(() => {
    if (index > 0) {
      const newIndex = index - 1;
      setIndex(newIndex);
      setState(history[newIndex]);
    }
  }, [index, history]);

  const redo = React.useCallback(() => {
    if (index < history.length - 1) {
      const newIndex = index + 1;
      setIndex(newIndex);
      setState(history[newIndex]);
    }
  }, [index, history]);

  const canUndo = index > 0;
  const canRedo = index < history.length - 1;

  return { state, set, undo, redo, canUndo, canRedo, history };
};

// Hook pour la gestion des valeurs avec local storage
export const useLocalStorageState = <T>(key: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Erreur lors de la récupération du localStorage:', error);
      return initialValue;
    }
  });

  const set = React.useCallback((value: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextValue = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      try {
        localStorage.setItem(key, JSON.stringify(nextValue));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde dans localStorage:', error);
      }
      return nextValue;
    });
  }, [key]);

  return [state, set] as const;
};

// Hook pour la gestion des valeurs avec session storage
export const useSessionStorageState = <T>(key: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(() => {
    try {
      const item = sessionStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Erreur lors de la récupération du sessionStorage:', error);
      return initialValue;
    }
  });

  const set = React.useCallback((value: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextValue = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      try {
        sessionStorage.setItem(key, JSON.stringify(nextValue));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde dans sessionStorage:', error);
      }
      return nextValue;
    });
  }, [key]);

  return [state, set] as const;
};

// Hook pour la gestion des valeurs avec async storage
export const useAsyncStorageState = <T>(key: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadValue = async () => {
      try {
        const item = await AsyncStorage.getItem(key);
        if (item) {
          setState(JSON.parse(item));
        }
      } catch (error) {
        console.error('Erreur lors de la récupération de AsyncStorage:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadValue();
  }, [key]);

  const set = React.useCallback(async (value: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextValue = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      try {
        AsyncStorage.setItem(key, JSON.stringify(nextValue));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde dans AsyncStorage:', error);
      }
      return nextValue;
    });
  }, [key]);

  return { state, set, isLoading };
};

// Hook pour la gestion des valeurs avec MMKV
export const useMMKVState = <T>(key: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);

  React.useEffect(() => {
    try {
      const storage = new MMKV();
      const item = storage.getString(key);
      if (item) {
        setState(JSON.parse(item));
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de MMKV:', error);
    }
  }, [key]);

  const set = React.useCallback((value: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextValue = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      try {
        const storage = new MMKV();
        storage.set(key, JSON.stringify(nextValue));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde dans MMKV:', error);
      }
      return nextValue;
    });
  }, [key]);

  return [state, set] as const;
};

// Hook pour la gestion des valeurs avec encryption
export const useEncryptedStorageState = <T>(key: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);

  React.useEffect(() => {
    const loadValue = async () => {
      try {
        // Ici vous intégrerez react-native-encrypted-storage
        // const item = await EncryptedStorage.getItem(key);
        // if (item) {
        //   setState(JSON.parse(item));
        // }
      } catch (error) {
        console.error('Erreur lors de la récupération du stockage chiffré:', error);
      }
    };

    loadValue();
  }, [key]);

  const set = React.useCallback(async (value: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextValue = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      try {
        // Ici vous intégrerez react-native-encrypted-storage
        // EncryptedStorage.setItem(key, JSON.stringify(nextValue));
      } catch (error) {
        console.error('Erreur lors de la sauvegarde dans le stockage chiffré:', error);
      }
      return nextValue;
    });
  }, [key]);

  return [state, set] as const;
};

// Hook pour la gestion des valeurs avec keychain
export const useKeychainState = <T>(key: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);

  React.useEffect(() => {
    const loadValue = async () => {
      try {
        // Ici vous intégrerez react-native-keychain
        // const credentials = await Keychain.getGenericPassword({ service: key });
        // if (credentials) {
        //   setState(JSON.parse(credentials.password));
        // }
      } catch (error) {
        console.error('Erreur lors de la récupération du keychain:', error);
      }
    };

    loadValue();
  }, [key]);

  const set = React.useCallback(async (value: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextValue = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      try {
        // Ici vous intégrerez react-native-keychain
        // await Keychain.setGenericPassword(key, JSON.stringify(nextValue), { service: key });
      } catch (error) {
        console.error('Erreur lors de la sauvegarde dans le keychain:', error);
      }
      return nextValue;
    });
  }, [key]);

  return [state, set] as const;
};

// Hook pour la gestion des valeurs avec Realm
export const useRealmState = <T>(key: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);

  React.useEffect(() => {
    const loadValue = async () => {
      try {
        // Ici vous intégrerez Realm
        // const realm = await Realm.open({ schema: [...] });
        // const object = realm.objectForPrimaryKey('Storage', key);
        // if (object) {
        //   setState(JSON.parse(object.value));
        // }
      } catch (error) {
        console.error('Erreur lors de la récupération de Realm:', error);
      }
    };

    loadValue();
  }, [key]);

  const set = React.useCallback(async (value: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextValue = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      try {
        // Ici vous intégrerez Realm
        // const realm = await Realm.open({ schema: [...] });
        // realm.write(() => {
        //   realm.create('Storage', { key, value: JSON.stringify(nextValue) }, 'modified');
        // });
      } catch (error) {
        console.error('Erreur lors de la sauvegarde dans Realm:', error);
      }
      return nextValue;
    });
  }, [key]);

  return [state, set] as const;
};

// Hook pour la gestion des valeurs avec SQLite
export const useSQLiteState = <T>(key: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);

  React.useEffect(() => {
    const loadValue = async () => {
      try {
        // Ici vous intégrerez react-native-sqlite-storage
        // const db = await SQLite.openDatabase({ name: 'app.db', location: 'default' });
        // db.transaction(tx => {
        //   tx.executeSql(
        //     'SELECT value FROM storage WHERE key = ?',
        //     [key],
        //     (_, results) => {
        //       if (results.rows.length > 0) {
        //         setState(JSON.parse(results.rows.item(0).value));
        //       }
        //     }
        //   );
        // });
      } catch (error) {
        console.error('Erreur lors de la récupération de SQLite:', error);
      }
    };

    loadValue();
  }, [key]);

  const set = React.useCallback(async (value: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextValue = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      try {
        // Ici vous intégrerez react-native-sqlite-storage
        // const db = await SQLite.openDatabase({ name: 'app.db', location: 'default' });
        // db.transaction(tx => {
        //   tx.executeSql(
        //     'INSERT OR REPLACE INTO storage (key, value) VALUES (?, ?)',
        //     [key, JSON.stringify(nextValue)]
        //   );
        // });
      } catch (error) {
        console.error('Erreur lors de la sauvegarde dans SQLite:', error);
      }
      return nextValue;
    });
  }, [key]);

  return [state, set] as const;
};

// Hook pour la gestion des valeurs avec Firebase
export const useFirebaseState = <T>(key: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);

  React.useEffect(() => {
    const loadValue = async () => {
      try {
        // Ici vous intégrerez @react-native-firebase/firestore
        // const doc = await firestore().collection('storage').doc(key).get();
        // if (doc.exists) {
        //   setState(JSON.parse(doc.data().value));
        // }
      } catch (error) {
        console.error('Erreur lors de la récupération de Firebase:', error);
      }
    };

    loadValue();
  }, [key]);

  const set = React.useCallback(async (value: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextValue = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
      try {
        // Ici vous intégrerez @react-native-firebase/firestore
        // await firestore().collection('storage').doc(key).set({
        //   value: JSON.stringify(nextValue),
        //   updatedAt: new Date(),
        // });
      } catch (error) {
        console.error('Erreur lors de la sauvegarde dans Firebase:', error);
      }
      return nextValue;
    });
  }, [key]);

  return [state, set] as const;
};

// Hook pour la gestion des valeurs avec GraphQL
export const useGraphQLState = <T>(query: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const refetch = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Ici vous intégrerez votre client GraphQL (Apollo Client, Relay, etc.)
      // const { data } = await client.query({ query });
      // setState(data);

      console.log('Requête GraphQL:', query);
    } catch (err) {
      console.error('Erreur lors de la requête GraphQL:', err);
      setError(err.message || 'Erreur GraphQL');
    } finally {
      setLoading(false);
    }
  }, [query]);

  React.useEffect(() => {
    refetch();
  }, [refetch]);

  return { state, setState, loading, error, refetch };
};

// Hook pour la gestion des valeurs avec REST API
export const useRestState = <T>(url: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Ici vous intégrerez votre client HTTP (axios, fetch, etc.)
      // const response = await axios.get<T>(url);
      // setState(response.data);

      console.log('Requête REST:', url);
    } catch (err) {
      console.error('Erreur lors de la requête REST:', err);
      setError(err.message || 'Erreur REST');
    } finally {
      setLoading(false);
    }
  }, [url]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { state, setState, loading, error, refetch: fetchData };
};

// Hook pour la gestion des valeurs avec WebSocket
export const useWebSocketState = <T>(url: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isConnected, setIsConnected] = React.useState(false);

  React.useEffect(() => {
    // Ici vous intégrerez votre client WebSocket
    console.log('Connexion WebSocket:', url);

    // Exemple d'intégration avec socket.io-client
    // const socket = io(url);
    // socket.on('connect', () => setIsConnected(true));
    // socket.on('disconnect', () => setIsConnected(false));
    // socket.on('data', (data) => setState(data));
    // return () => socket.disconnect();
  }, [url]);

  const send = React.useCallback((data: any) => {
    try {
      // Ici vous enverrez des données via WebSocket
      console.log('Envoi WebSocket:', data);
    } catch (error) {
      console.error('Erreur lors de l\'envoi WebSocket:', error);
    }
  }, []);

  return { state, setState, isConnected, send };
};

// Hook pour la gestion des valeurs avec MQTT
export const useMQTTState = <T>(url: string, topic: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isConnected, setIsConnected] = React.useState(false);

  React.useEffect(() => {
    // Ici vous intégrerez votre client MQTT
    console.log('Connexion MQTT:', url, topic);

    // Exemple d'intégration avec react-native-mqtt
    // const client = new MQTT.Client(url);
    // client.on('connect', () => {
    //   setIsConnected(true);
    //   client.subscribe(topic);
    // });
    // client.on('message', (topic, message) => {
    //   setState(JSON.parse(message.toString()));
    // });
    // client.on('close', () => setIsConnected(false));
    // return () => client.end();
  }, [url, topic]);

  const publish = React.useCallback((message: any) => {
    try {
      // Ici vous publierez des messages MQTT
      console.log('Publication MQTT:', message);
    } catch (error) {
      console.error('Erreur lors de la publication MQTT:', error);
    }
  }, []);

  return { state, setState, isConnected, publish };
};

// Hook pour la gestion des valeurs avec Bluetooth
export const useBluetoothState = <T>(deviceId: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isConnected, setIsConnected] = React.useState(false);

  React.useEffect(() => {
    // Ici vous intégrerez votre bibliothèque Bluetooth
    console.log('Connexion Bluetooth:', deviceId);

    // Exemple d'intégration avec react-native-ble-plx
    // const device = await BleManager.connectToDevice(deviceId);
    // await device.discoverAllServicesAndCharacteristics();
    // setIsConnected(true);

    // const subscription = device.monitorCharacteristicForDevice(
    //   serviceUUID,
    //   characteristicUUID,
    //   (error, characteristic) => {
    //     if (characteristic) {
    //       setState(JSON.parse(characteristic.value));
    //     }
    //   }
    // );

    // return () => {
    //   subscription.remove();
    //   device.cancelConnection();
    // };
  }, [deviceId]);

  const write = React.useCallback(async (data: any) => {
    try {
      // Ici vous écrirez des données Bluetooth
      console.log('Écriture Bluetooth:', data);
    } catch (error) {
      console.error('Erreur lors de l\'écriture Bluetooth:', error);
    }
  }, []);

  return { state, setState, isConnected, write };
};

// Hook pour la gestion des valeurs avec NFC
export const useNFCState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isScanning, setIsScanning] = React.useState(false);

  const startScanning = React.useCallback(async () => {
    try {
      setIsScanning(true);

      // Ici vous intégrerez votre bibliothèque NFC
      console.log('Démarrage du scan NFC');

      // Exemple d'intégration avec react-native-nfc-manager
      // await NfcManager.requestTechnology(NfcTech.Ndef);
      // const tag = await NfcManager.getTag();
      // setState(JSON.parse(tag.ndefMessage[0].payload));
    } catch (error) {
      console.error('Erreur lors du scan NFC:', error);
    } finally {
      setIsScanning(false);
    }
  }, []);

  const stopScanning = React.useCallback(async () => {
    try {
      setIsScanning(false);

      // Ici vous arrêterez le scan NFC
      console.log('Arrêt du scan NFC');

      // Exemple d'intégration avec react-native-nfc-manager
      // NfcManager.cancelTechnologyRequest();
    } catch (error) {
      console.error('Erreur lors de l\'arrêt du scan NFC:', error);
    }
  }, []);

  const writeTag = React.useCallback(async (data: any) => {
    try {
      // Ici vous écrirez des données NFC
      console.log('Écriture NFC:', data);

      // Exemple d'intégration avec react-native-nfc-manager
      // await NfcManager.requestTechnology(NfcTech.Ndef);
      // const bytes = Ndef.encodeMessage([Ndef.textRecord(JSON.stringify(data))]);
      // await NfcManager.writeNdefMessage(bytes);
      // await NfcManager.setAlertMessage('Tag écrit avec succès');
    } catch (error) {
      console.error('Erreur lors de l\'écriture NFC:', error);
    }
  }, []);

  return { state, setState, isScanning, startScanning, stopScanning, writeTag };
};

// Hook pour la gestion des valeurs avec géolocalisation
export const useGeolocationState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [location, setLocation] = React.useState<Location | null>(null);
  const [isTracking, setIsTracking] = React.useState(false);

  const getCurrentPosition = React.useCallback(async () => {
    try {
      // Ici vous intégrerez react-native-geolocation-service
      console.log('Récupération de la position actuelle');

      // Exemple d'intégration
      // const position = await Geolocation.getCurrentPosition(
      //   (pos) => {
      //     const currentLocation: Location = {
      //       latitude: pos.coords.latitude,
      //       longitude: pos.coords.longitude,
      //       accuracy: pos.coords.accuracy,
      //       altitude: pos.coords.altitude,
      //       heading: pos.coords.heading,
      //       speed: pos.coords.speed,
      //     };
      //     setLocation(currentLocation);
      //     return currentLocation;
      //   },
      //   (error) => {
      //     console.error('Erreur de géolocalisation:', error);
      //     return null;
      //   }
      // );

      return null;
    } catch (error) {
      console.error('Erreur lors de la récupération de la position:', error);
      return null;
    }
  }, []);

  const startTracking = React.useCallback(async () => {
    try {
      setIsTracking(true);

      // Ici vous démarrerez le tracking de géolocalisation
      console.log('Démarrage du tracking de géolocalisation');

      // Exemple d'intégration
      // const watchId = Geolocation.watchPosition(
      //   (pos) => {
      //     const currentLocation: Location = {
      //       latitude: pos.coords.latitude,
      //       longitude: pos.coords.longitude,
      //       accuracy: pos.coords.accuracy,
      //       altitude: pos.coords.altitude,
      //       heading: pos.coords.heading,
      //       speed: pos.coords.speed,
      //     };
      //     setLocation(currentLocation);
      //   },
      //   (error) => {
      //     console.error('Erreur de géolocalisation:', error);
      //   },
      //   {
      //     enableHighAccuracy: true,
      //     distanceFilter: 10,
      //     interval: 5000,
      //     fastestInterval: 2000,
      //   }
      // );

      // return () => Geolocation.clearWatch(watchId);
    } catch (error) {
      console.error('Erreur lors du démarrage du tracking:', error);
      setIsTracking(false);
    }
  }, []);

  const stopTracking = React.useCallback(() => {
    try {
      setIsTracking(false);

      // Ici vous arrêterez le tracking de géolocalisation
      console.log('Arrêt du tracking de géolocalisation');
    } catch (error) {
      console.error('Erreur lors de l\'arrêt du tracking:', error);
    }
  }, []);

  return {
    state,
    setState,
    location,
    isTracking,
    getCurrentPosition,
    startTracking,
    stopTracking,
  };
};

// Hook pour la gestion des valeurs avec capteurs
export const useSensorState = <T>(sensorType: string, initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isListening, setIsListening] = React.useState(false);

  React.useEffect(() => {
    if (isListening) {
      // Ici vous écouterez les données du capteur
      console.log('Écoute du capteur:', sensorType);

      // Exemple d'intégration avec react-native-sensors
      // const subscription = sensorType === 'accelerometer' ?
      //   Accelerometer.addListener(setState) :
      //   sensorType === 'gyroscope' ?
      //   Gyroscope.addListener(setState) :
      //   sensorType === 'magnetometer' ?
      //   Magnetometer.addListener(setState) :
      //   sensorType === 'barometer' ?
      //   Barometer.addListener(setState) :
      //   null;

      // return () => subscription?.remove();
    }
  }, [isListening, sensorType]);

  const startListening = React.useCallback(() => {
    setIsListening(true);
  }, []);

  const stopListening = React.useCallback(() => {
    setIsListening(false);
  }, []);

  return { state, setState, isListening, startListening, stopListening };
};

// Hook pour la gestion des valeurs avec caméra
export const useCameraState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isRecording, setIsRecording] = React.useState(false);

  const takePicture = React.useCallback(async (options?: any) => {
    try {
      // Ici vous intégrerez react-native-camera ou react-native-vision-camera
      console.log('Prise de photo:', options);

      // Exemple d'intégration avec react-native-camera
      // const data = await camera.takePictureAsync(options);
      // return data;
    } catch (error) {
      console.error('Erreur lors de la prise de photo:', error);
      throw error;
    }
  }, []);

  const startRecording = React.useCallback(async (options?: any) => {
    try {
      setIsRecording(true);

      // Ici vous démarrerez l'enregistrement vidéo
      console.log('Démarrage de l\'enregistrement:', options);

      // Exemple d'intégration avec react-native-camera
      // await camera.recordAsync(options);
    } catch (error) {
      console.error('Erreur lors du démarrage de l\'enregistrement:', error);
      setIsRecording(false);
      throw error;
    }
  }, []);

  const stopRecording = React.useCallback(async () => {
    try {
      setIsRecording(false);

      // Ici vous arrêterez l'enregistrement vidéo
      console.log('Arrêt de l\'enregistrement');

      // Exemple d'intégration avec react-native-camera
      // const data = await camera.stopRecording();
      // return data;
    } catch (error) {
      console.error('Erreur lors de l\'arrêt de l\'enregistrement:', error);
      setIsRecording(false);
      throw error;
    }
  }, []);

  return { state, setState, isRecording, takePicture, startRecording, stopRecording };
};

// Hook pour la gestion des valeurs avec microphone
export const useMicrophoneState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isRecording, setIsRecording] = React.useState(false);

  const startRecording = React.useCallback(async (options?: any) => {
    try {
      setIsRecording(true);

      // Ici vous intégrerez votre bibliothèque d'enregistrement audio
      console.log('Démarrage de l\'enregistrement audio:', options);

      // Exemple d'intégration avec react-native-audio-record
      // await AudioRecord.start();
    } catch (error) {
      console.error('Erreur lors du démarrage de l\'enregistrement audio:', error);
      setIsRecording(false);
      throw error;
    }
  }, []);

  const stopRecording = React.useCallback(async () => {
    try {
      setIsRecording(false);

      // Ici vous arrêterez l'enregistrement audio
      console.log('Arrêt de l\'enregistrement audio');

      // Exemple d'intégration avec react-native-audio-record
      // const audioFile = await AudioRecord.stop();
      // return audioFile;
    } catch (error) {
      console.error('Erreur lors de l\'arrêt de l\'enregistrement audio:', error);
      setIsRecording(false);
      throw error;
    }
  }, []);

  const playAudio = React.useCallback(async (filePath: string) => {
    try {
      // Ici vous lirez le fichier audio
      console.log('Lecture audio:', filePath);

      // Exemple d'intégration avec react-native-sound
      // const sound = new Sound(filePath, '', (error) => {
      //   if (error) {
      //     console.error('Erreur lors du chargement audio:', error);
      //     return;
      //   }
      //   sound.play((success) => {
      //     if (!success) {
      //       console.error('Erreur lors de la lecture audio');
      //     }
      //   });
      // });
    } catch (error) {
      console.error('Erreur lors de la lecture audio:', error);
      throw error;
    }
  }, []);

  return { state, setState, isRecording, startRecording, stopRecording, playAudio };
};

// Hook pour la gestion des valeurs avec notifications push
export const usePushNotificationState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [notification, setNotification] = React.useState<any>(null);

  React.useEffect(() => {
    // Ici vous écouterez les notifications push
    console.log('Écoute des notifications push');

    // Exemple d'intégration avec @react-native-firebase/messaging
    // const unsubscribe = messaging().onMessage(async (remoteMessage) => {
    //   setNotification(remoteMessage);
    // });

    // return unsubscribe;
  }, []);

  const requestPermission = React.useCallback(async () => {
    try {
      // Ici vous demanderez la permission pour les notifications push
      console.log('Demande de permission pour les notifications push');

      // Exemple d'intégration avec @react-native-firebase/messaging
      // const authStatus = await messaging().requestPermission();
      // return authStatus === messaging.AuthorizationStatus.AUTHORIZED;
      return true;
    } catch (error) {
      console.error('Erreur lors de la demande de permission:', error);
      return false;
    }
  }, []);

  const getToken = React.useCallback(async () => {
    try {
      // Ici vous récupérerez le token FCM
      console.log('Récupération du token FCM');

      // Exemple d'intégration avec @react-native-firebase/messaging
      // const token = await messaging().getToken();
      // return token;
      return 'mock-token';
    } catch (error) {
      console.error('Erreur lors de la récupération du token:', error);
      return null;
    }
  }, []);

  return { state, setState, notification, requestPermission, getToken };
};

// Hook pour la gestion des valeurs avec contacts
export const useContactsState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [contacts, setContacts] = React.useState<any[]>([]);

  const getContacts = React.useCallback(async () => {
    try {
      // Ici vous récupérerez les contacts du téléphone
      console.log('Récupération des contacts');

      // Exemple d'intégration avec react-native-contacts
      // const contacts = await Contacts.getAll();
      // setContacts(contacts);
      // return contacts;
    } catch (error) {
      console.error('Erreur lors de la récupération des contacts:', error);
      return [];
    }
  }, []);

  const addContact = React.useCallback(async (contact: any) => {
    try {
      // Ici vous ajouterez un contact
      console.log('Ajout de contact:', contact);

      // Exemple d'intégration avec react-native-contacts
      // const newContact = await Contacts.addContact(contact);
      // return newContact;
    } catch (error) {
      console.error('Erreur lors de l\'ajout de contact:', error);
      throw error;
    }
  }, []);

  const updateContact = React.useCallback(async (contact: any) => {
    try {
      // Ici vous mettrez à jour un contact
      console.log('Mise à jour de contact:', contact);

      // Exemple d'intégration avec react-native-contacts
      // await Contacts.updateContact(contact);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de contact:', error);
      throw error;
    }
  }, []);

  const deleteContact = React.useCallback(async (contactId: string) => {
    try {
      // Ici vous supprimerez un contact
      console.log('Suppression de contact:', contactId);

      // Exemple d'intégration avec react-native-contacts
      // await Contacts.deleteContact({ recordID: contactId });
    } catch (error) {
      console.error('Erreur lors de la suppression de contact:', error);
      throw error;
    }
  }, []);

  return { state, setState, contacts, getContacts, addContact, updateContact, deleteContact };
};

// Hook pour la gestion des valeurs avec calendrier
export const useCalendarState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [events, setEvents] = React.useState<any[]>([]);

  const getEvents = React.useCallback(async (startDate?: Date, endDate?: Date) => {
    try {
      // Ici vous récupérerez les événements du calendrier
      console.log('Récupération des événements calendrier');

      // Exemple d'intégration avec react-native-calendar-events
      // const events = await RNCalendarEvents.fetchAllEvents(startDate, endDate);
      // setEvents(events);
      // return events;
    } catch (error) {
      console.error('Erreur lors de la récupération des événements:', error);
      return [];
    }
  }, []);

  const addEvent = React.useCallback(async (event: any) => {
    try {
      // Ici vous ajouterez un événement au calendrier
      console.log('Ajout d\'événement calendrier:', event);

      // Exemple d'intégration avec react-native-calendar-events
      // const newEvent = await RNCalendarEvents.saveEvent(event.title, {
      //   startDate: event.startDate,
      //   endDate: event.endDate,
      //   location: event.location,
      //   notes: event.notes,
      // });
      // return newEvent;
    } catch (error) {
      console.error('Erreur lors de l\'ajout d\'événement:', error);
      throw error;
    }
  }, []);

  const updateEvent = React.useCallback(async (eventId: string, event: any) => {
    try {
      // Ici vous mettrez à jour un événement du calendrier
      console.log('Mise à jour d\'événement calendrier:', eventId, event);

      // Exemple d'intégration avec react-native-calendar-events
      // await RNCalendarEvents.saveEvent(event.title, {
      //   id: eventId,
      //   startDate: event.startDate,
      //   endDate: event.endDate,
      //   location: event.location,
      //   notes: event.notes,
      // });
    } catch (error) {
      console.error('Erreur lors de la mise à jour d\'événement:', error);
      throw error;
    }
  }, []);

  const deleteEvent = React.useCallback(async (eventId: string) => {
    try {
      // Ici vous supprimerez un événement du calendrier
      console.log('Suppression d\'événement calendrier:', eventId);

      // Exemple d'intégration avec react-native-calendar-events
      // await RNCalendarEvents.removeEvent(eventId);
    } catch (error) {
      console.error('Erreur lors de la suppression d\'événement:', error);
      throw error;
    }
  }, []);

  return { state, setState, events, getEvents, addEvent, updateEvent, deleteEvent };
};

// Hook pour la gestion des valeurs avec appareil photo
export const useCameraRollState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [photos, setPhotos] = React.useState<any[]>([]);

  const getPhotos = React.useCallback(async (options?: {
    first?: number;
    assetType?: 'Photos' | 'Videos' | 'All';
    groupTypes?: 'Album' | 'All' | 'Event' | 'Faces' | 'Library' | 'PhotoStream' | 'SavedPhotos';
  }) => {
    try {
      // Ici vous récupérerez les photos de la galerie
      console.log('Récupération des photos:', options);

      // Exemple d'intégration avec @react-native-camera-roll/camera-roll
      // const { edges } = await CameraRoll.getPhotos(options);
      // const photos = edges.map(edge => edge.node);
      // setPhotos(photos);
      // return photos;
    } catch (error) {
      console.error('Erreur lors de la récupération des photos:', error);
      return [];
    }
  }, []);

  const saveToCameraRoll = React.useCallback(async (uri: string, type?: 'photo' | 'video') => {
    try {
      // Ici vous sauvegarderez une photo/vidéo dans la galerie
      console.log('Sauvegarde dans la galerie:', uri);

      // Exemple d'intégration avec @react-native-camera-roll/camera-roll
      // await CameraRoll.save(uri, { type });
    } catch (error) {
      console.error('Erreur lors de la sauvegarde dans la galerie:', error);
      throw error;
    }
  }, []);

  return { state, setState, photos, getPhotos, saveToCameraRoll };
};

// Hook pour la gestion des valeurs avec lecteur de code-barres
export const useBarcodeState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isScanning, setIsScanning] = React.useState(false);

  const startScanning = React.useCallback(async () => {
    try {
      setIsScanning(true);

      // Ici vous démarrerez le scan de code-barres
      console.log('Démarrage du scan de code-barres');

      // Exemple d'intégration avec react-native-camera
      // const data = await camera.scanBarCode();
      // setState(data);
    } catch (error) {
      console.error('Erreur lors du démarrage du scan:', error);
      setIsScanning(false);
      throw error;
    }
  }, []);

  const stopScanning = React.useCallback(() => {
    try {
      setIsScanning(false);

      // Ici vous arrêterez le scan de code-barres
      console.log('Arrêt du scan de code-barres');
    } catch (error) {
      console.error('Erreur lors de l\'arrêt du scan:', error);
    }
  }, []);

  return { state, setState, isScanning, startScanning, stopScanning };
};

// Hook pour la gestion des valeurs avec reconnaissance faciale
export const useFaceDetectionState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [faces, setFaces] = React.useState<any[]>([]);
  const [isDetecting, setIsDetecting] = React.useState(false);

  const startDetection = React.useCallback(async () => {
    try {
      setIsDetecting(true);

      // Ici vous démarrerez la détection de visages
      console.log('Démarrage de la détection de visages');

      // Exemple d'intégration avec react-native-camera
      // const faces = await camera.detectFaces();
      // setFaces(faces);
    } catch (error) {
      console.error('Erreur lors du démarrage de la détection:', error);
      setIsDetecting(false);
      throw error;
    }
  }, []);

  const stopDetection = React.useCallback(() => {
    try {
      setIsDetecting(false);

      // Ici vous arrêterez la détection de visages
      console.log('Arrêt de la détection de visages');
    } catch (error) {
      console.error('Erreur lors de l\'arrêt de la détection:', error);
    }
  }, []);

  return { state, setState, faces, isDetecting, startDetection, stopDetection };
};

// Hook pour la gestion des valeurs avec reconnaissance de texte
export const useTextRecognitionState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [text, setText] = React.useState<string>('');
  const [isRecognizing, setIsRecognizing] = React.useState(false);

  const startRecognition = React.useCallback(async () => {
    try {
      setIsRecognizing(true);

      // Ici vous démarrerez la reconnaissance de texte
      console.log('Démarrage de la reconnaissance de texte');

      // Exemple d'intégration avec react-native-camera
      // const text = await camera.recognizeText();
      // setText(text);
    } catch (error) {
      console.error('Erreur lors du démarrage de la reconnaissance:', error);
      setIsRecognizing(false);
      throw error;
    }
  }, []);

  const stopRecognition = React.useCallback(() => {
    try {
      setIsRecognizing(false);

      // Ici vous arrêterez la reconnaissance de texte
      console.log('Arrêt de la reconnaissance de texte');
    } catch (error) {
      console.error('Erreur lors de l\'arrêt de la reconnaissance:', error);
    }
  }, []);

  return { state, setState, text, isRecognizing, startRecognition, stopRecognition };
};

// Hook pour la gestion des valeurs avec synthèse vocale
export const useSpeechSynthesisState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isSpeaking, setIsSpeaking] = React.useState(false);

  const speak = React.useCallback(async (text: string, options?: {
    language?: string;
    rate?: number;
    pitch?: number;
    volume?: number;
  }) => {
    try {
      setIsSpeaking(true);

      // Ici vous utiliserez la synthèse vocale
      console.log('Synthèse vocale:', text, options);

      // Exemple d'intégration avec react-native-tts
      // await Tts.speak(text, {
      //   iosVoiceId: options?.language,
      //   rate: options?.rate || 0.5,
      //   pitch: options?.pitch || 1.0,
      //   volume: options?.volume || 1.0,
      // });
    } catch (error) {
      console.error('Erreur lors de la synthèse vocale:', error);
      setIsSpeaking(false);
      throw error;
    }
  }, []);

  const stopSpeaking = React.useCallback(() => {
    try {
      setIsSpeaking(false);

      // Ici vous arrêterez la synthèse vocale
      console.log('Arrêt de la synthèse vocale');

      // Exemple d'intégration avec react-native-tts
      // Tts.stop();
    } catch (error) {
      console.error('Erreur lors de l\'arrêt de la synthèse vocale:', error);
    }
  }, []);

  return { state, setState, isSpeaking, speak, stopSpeaking };
};

// Hook pour la gestion des valeurs avec reconnaissance vocale
export const useSpeechRecognitionState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [transcript, setTranscript] = React.useState<string>('');
  const [isListening, setIsListening] = React.useState(false);

  const startListening = React.useCallback(async (options?: {
    language?: string;
    interimResults?: boolean;
    maxResults?: number;
  }) => {
    try {
      setIsListening(true);

      // Ici vous démarrerez la reconnaissance vocale
      console.log('Démarrage de la reconnaissance vocale:', options);

      // Exemple d'intégration avec react-native-voice
      // await Voice.start(options?.language || 'fr-FR');
      // Voice.onSpeechResults = (results) => {
      //   setTranscript(results.value[0]);
      // };
    } catch (error) {
      console.error('Erreur lors du démarrage de la reconnaissance vocale:', error);
      setIsListening(false);
      throw error;
    }
  }, []);

  const stopListening = React.useCallback(() => {
    try {
      setIsListening(false);

      // Ici vous arrêterez la reconnaissance vocale
      console.log('Arrêt de la reconnaissance vocale');

      // Exemple d'intégration avec react-native-voice
      // await Voice.stop();
    } catch (error) {
      console.error('Erreur lors de l\'arrêt de la reconnaissance vocale:', error);
    }
  }, []);

  return { state, setState, transcript, isListening, startListening, stopListening };
};

// Hook pour la gestion des valeurs avec vibration
export const useVibrationState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);

  const vibrate = React.useCallback((pattern?: number | number[], repeat?: boolean) => {
    try {
      // Ici vous déclencherez une vibration
      console.log('Vibration:', pattern, repeat);

      // Exemple d'intégration avec react-native-vibration
      // Vibration.vibrate(pattern || 400, repeat);
    } catch (error) {
      console.error('Erreur lors de la vibration:', error);
    }
  }, []);

  const cancelVibration = React.useCallback(() => {
    try {
      // Ici vous arrêterez la vibration
      console.log('Arrêt de la vibration');

      // Exemple d'intégration avec react-native-vibration
      // Vibration.cancel();
    } catch (error) {
      console.error('Erreur lors de l\'arrêt de la vibration:', error);
    }
  }, []);

  return { state, setState, vibrate, cancelVibration };
};

// Hook pour la gestion des valeurs avec torche
export const useTorchState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isOn, setIsOn] = React.useState(false);

  const turnOn = React.useCallback(async () => {
    try {
      setIsOn(true);

      // Ici vous allumerez la torche
      console.log('Allumage de la torche');

      // Exemple d'intégration avec react-native-torch
      // await Torch.switchState(true);
    } catch (error) {
      console.error('Erreur lors de l\'allumage de la torche:', error);
      setIsOn(false);
      throw error;
    }
  }, []);

  const turnOff = React.useCallback(async () => {
    try {
      setIsOn(false);

      // Ici vous éteindrez la torche
      console.log('Extinction de la torche');

      // Exemple d'intégration avec react-native-torch
      // await Torch.switchState(false);
    } catch (error) {
      console.error('Erreur lors de l\'extinction de la torche:', error);
      throw error;
    }
  }, []);

  return { state, setState, isOn, turnOn, turnOff };
};

// Hook pour la gestion des valeurs avec boussole
export const useCompassState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [heading, setHeading] = React.useState<number>(0);
  const [isCalibrating, setIsCalibrating] = React.useState(false);

  React.useEffect(() => {
    // Ici vous écouterez les données de la boussole
    console.log('Écoute de la boussole');

    // Exemple d'intégration avec react-native-compass-heading
    // const subscription = CompassHeading.addListener((heading) => {
    //   setHeading(heading.heading);
    // });

    // return () => subscription.remove();
  }, []);

  const startCalibration = React.useCallback(() => {
    setIsCalibrating(true);

    // Ici vous démarrerez la calibration de la boussole
    console.log('Démarrage de la calibration de la boussole');

    // Simuler une calibration de 3 secondes
    setTimeout(() => {
      setIsCalibrating(false);
    }, 3000);
  }, []);

  return { state, setState, heading, isCalibrating, startCalibration };
};

// Hook pour la gestion des valeurs avec niveau à bulle
export const useLevelState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [tilt, setTilt] = React.useState({ x: 0, y: 0, z: 0 });

  React.useEffect(() => {
    // Ici vous écouterez les données du niveau à bulle
    console.log('Écoute du niveau à bulle');

    // Exemple d'intégration avec react-native-sensors
    // const subscription = Accelerometer.addListener((data) => {
    //   setTilt({
    //     x: data.x,
    //     y: data.y,
    //     z: data.z,
    //   });
    // });

    // return () => subscription.remove();
  }, []);

  return { state, setState, tilt };
};

// Hook pour la gestion des valeurs avec podomètre
export const usePedometerState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [steps, setSteps] = React.useState<number>(0);
  const [isTracking, setIsTracking] = React.useState(false);

  const startTracking = React.useCallback(async () => {
    try {
      setIsTracking(true);

      // Ici vous démarrerez le tracking des pas
      console.log('Démarrage du tracking des pas');

      // Exemple d'intégration avec react-native-pedometer
      // const subscription = Pedometer.addListener((data) => {
      //   setSteps(data.steps);
      // });

      // return () => subscription.remove();
    } catch (error) {
      console.error('Erreur lors du démarrage du tracking des pas:', error);
      setIsTracking(false);
      throw error;
    }
  }, []);

  const stopTracking = React.useCallback(() => {
    try {
      setIsTracking(false);

      // Ici vous arrêterez le tracking des pas
      console.log('Arrêt du tracking des pas');
    } catch (error) {
      console.error('Erreur lors de l\'arrêt du tracking des pas:', error);
    }
  }, []);

  return { state, setState, steps, isTracking, startTracking, stopTracking };
};

// Hook pour la gestion des valeurs avec détecteur de mouvement
export const useMotionDetectionState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [motion, setMotion] = React.useState({ isMoving: false, intensity: 0 });

  React.useEffect(() => {
    // Ici vous écouterez les données de mouvement
    console.log('Écoute du détecteur de mouvement');

    // Exemple d'intégration avec react-native-sensors
    // const subscription = Accelerometer.addListener((data) => {
    //   const intensity = Math.sqrt(data.x * data.x + data.y * data.y + data.z * data.z);
    //   setMotion({
    //     isMoving: intensity > 1.2,
    //     intensity,
    //   });
    // });

    // return () => subscription.remove();
  }, []);

  return { state, setState, motion };
};

// Hook pour la gestion des valeurs avec détecteur de lumière
export const useLightSensorState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [lightLevel, setLightLevel] = React.useState<number>(0);

  React.useEffect(() => {
    // Ici vous écouterez les données du capteur de lumière
    console.log('Écoute du capteur de lumière');

    // Exemple d'intégration avec react-native-sensors
    // const subscription = LightSensor.addListener((data) => {
    //   setLightLevel(data.illuminance);
    // });

    // return () => subscription.remove();
  }, []);

  return { state, setState, lightLevel };
};

// Hook pour la gestion des valeurs avec détecteur de proximité
export const useProximitySensorState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isNear, setIsNear] = React.useState<boolean>(false);

  React.useEffect(() => {
    // Ici vous écouterez les données du capteur de proximité
    console.log('Écoute du capteur de proximité');

    // Exemple d'intégration avec react-native-sensors
    // const subscription = Proximity.addListener((data) => {
    //   setIsNear(data.isNear);
    // });

    // return () => subscription.remove();
  }, []);

  return { state, setState, isNear };
};

// Hook pour la gestion des valeurs avec détecteur de température
export const useTemperatureSensorState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [temperature, setTemperature] = React.useState<number>(0);

  React.useEffect(() => {
    // Ici vous écouterez les données du capteur de température
    console.log('Écoute du capteur de température');

    // Exemple d'intégration avec react-native-thermometer
    // const subscription = Thermometer.addListener((data) => {
    //   setTemperature(data.temperature);
    // });

    // return () => subscription.remove();
  }, []);

  return { state, setState, temperature };
};

// Hook pour la gestion des valeurs avec détecteur d'humidité
export const useHumiditySensorState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [humidity, setHumidity] = React.useState<number>(0);

  React.useEffect(() => {
    // Ici vous écouterez les données du capteur d'humidité
    console.log('Écoute du capteur d\'humidité');

    // Exemple d'intégration avec react-native-hygrometer
    // const subscription = Hygrometer.addListener((data) => {
    //   setHumidity(data.humidity);
    // });

    // return () => subscription.remove();
  }, []);

  return { state, setState, humidity };
};

// Hook pour la gestion des valeurs avec détecteur de pression atmosphérique
export const useBarometerState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [pressure, setPressure] = React.useState<number>(0);

  React.useEffect(() => {
    // Ici vous écouterez les données du baromètre
    console.log('Écoute du baromètre');

    // Exemple d'intégration avec react-native-sensors
    // const subscription = Barometer.addListener((data) => {
    //   setPressure(data.pressure);
    // });

    // return () => subscription.remove();
  }, []);

  return { state, setState, pressure };
};

// Hook pour la gestion des valeurs avec GPS
export const useGPSState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [location, setLocation] = React.useState<Location | null>(null);
  const [satellites, setSatellites] = React.useState<number>(0);
  const [isTracking, setIsTracking] = React.useState(false);

  const getCurrentPosition = React.useCallback(async () => {
    try {
      // Ici vous récupérerez la position GPS actuelle
      console.log('Récupération de la position GPS actuelle');

      // Exemple d'intégration avec react-native-geolocation-service
      // const position = await Geolocation.getCurrentPosition(
      //   (pos) => {
      //     const currentLocation: Location = {
      //       latitude: pos.coords.latitude,
      //       longitude: pos.coords.longitude,
      //       accuracy: pos.coords.accuracy,
      //       altitude: pos.coords.altitude,
      //       heading: pos.coords.heading,
      //       speed: pos.coords.speed,
      //     };
      //     setLocation(currentLocation);
      //     return currentLocation;
      //   },
      //   (error) => {
      //     console.error('Erreur GPS:', error);
      //     return null;
      //   },
      //   {
      //     enableHighAccuracy: true,
      //     timeout: 15000,
      //     maximumAge: 10000,
      //   }
      // );

      return null;
    } catch (error) {
      console.error('Erreur lors de la récupération GPS:', error);
      return null;
    }
  }, []);

  const startTracking = React.useCallback(async () => {
    try {
      setIsTracking(true);

      // Ici vous démarrerez le tracking GPS
      console.log('Démarrage du tracking GPS');

      // Exemple d'intégration avec react-native-geolocation-service
      // const watchId = Geolocation.watchPosition(
      //   (pos) => {
      //     const currentLocation: Location = {
      //       latitude: pos.coords.latitude,
      //       longitude: pos.coords.longitude,
      //       accuracy: pos.coords.accuracy,
      //       altitude: pos.coords.altitude,
      //       heading: pos.coords.heading,
      //       speed: pos.coords.speed,
      //     };
      //     setLocation(currentLocation);
      //   },
      //   (error) => {
      //     console.error('Erreur GPS:', error);
      //   },
      //   {
      //     enableHighAccuracy: true,
      //     distanceFilter: 10,
      //     interval: 5000,
      //     fastestInterval: 2000,
      //   }
      // );

      // return () => Geolocation.clearWatch(watchId);
    } catch (error) {
      console.error('Erreur lors du démarrage du tracking GPS:', error);
      setIsTracking(false);
    }
  }, []);

  const stopTracking = React.useCallback(() => {
    try {
      setIsTracking(false);

      // Ici vous arrêterez le tracking GPS
      console.log('Arrêt du tracking GPS');
    } catch (error) {
      console.error('Erreur lors de l\'arrêt du tracking GPS:', error);
    }
  }, []);

  return {
    state,
    setState,
    location,
    satellites,
    isTracking,
    getCurrentPosition,
    startTracking,
    stopTracking,
  };
};

// Hook pour la gestion des valeurs avec WiFi
export const useWiFiState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [networks, setNetworks] = React.useState<any[]>([]);
  const [currentNetwork, setCurrentNetwork] = React.useState<string>('');

  const scanNetworks = React.useCallback(async () => {
    try {
      // Ici vous scannerez les réseaux WiFi disponibles
      console.log('Scan des réseaux WiFi');

      // Exemple d'intégration avec react-native-wifi-reborn
      // const networks = await WifiManager.loadWifiList();
      // setNetworks(networks);
      // return networks;
    } catch (error) {
      console.error('Erreur lors du scan WiFi:', error);
      return [];
    }
  }, []);

  const connectToNetwork = React.useCallback(async (ssid: string, password: string) => {
    try {
      // Ici vous vous connecterez à un réseau WiFi
      console.log('Connexion au réseau WiFi:', ssid);

      // Exemple d'intégration avec react-native-wifi-reborn
      // await WifiManager.connectToProtectedSSID(ssid, password, false);
      // setCurrentNetwork(ssid);
    } catch (error) {
      console.error('Erreur lors de la connexion WiFi:', error);
      throw error;
    }
  }, []);

  const disconnect = React.useCallback(async () => {
    try {
      // Ici vous vous déconnecterez du réseau WiFi
      console.log('Déconnexion du réseau WiFi');

      // Exemple d'intégration avec react-native-wifi-reborn
      // await WifiManager.disconnect();
      // setCurrentNetwork('');
    } catch (error) {
      console.error('Erreur lors de la déconnexion WiFi:', error);
      throw error;
    }
  }, []);

  return { state, setState, networks, currentNetwork, scanNetworks, connectToNetwork, disconnect };
};

// Hook pour la gestion des valeurs avec Bluetooth Low Energy
export const useBLEState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [devices, setDevices] = React.useState<any[]>([]);
  const [connectedDevice, setConnectedDevice] = React.useState<any>(null);
  const [isScanning, setIsScanning] = React.useState(false);

  const startScan = React.useCallback(async () => {
    try {
      setIsScanning(true);

      // Ici vous démarrerez le scan BLE
      console.log('Démarrage du scan BLE');

      // Exemple d'intégration avec react-native-ble-plx
      // const subscription = BleManager.scan([], 5, true);
      // BleManager.addListener('BleManagerDiscoverPeripheral', (peripheral) => {
      //   setDevices(prev => [...prev, peripheral]);
      // });

      // setTimeout(() => {
      //   BleManager.stopScan();
      //   setIsScanning(false);
      // }, 5000);
    } catch (error) {
      console.error('Erreur lors du démarrage du scan BLE:', error);
      setIsScanning(false);
      throw error;
    }
  }, []);

  const stopScan = React.useCallback(() => {
    try {
      setIsScanning(false);

      // Ici vous arrêterez le scan BLE
      console.log('Arrêt du scan BLE');

      // Exemple d'intégration avec react-native-ble-plx
      // BleManager.stopScan();
    } catch (error) {
      console.error('Erreur lors de l\'arrêt du scan BLE:', error);
    }
  }, []);

  const connectToDevice = React.useCallback(async (deviceId: string) => {
    try {
      // Ici vous vous connecterez à un périphérique BLE
      console.log('Connexion au périphérique BLE:', deviceId);

      // Exemple d'intégration avec react-native-ble-plx
      // const device = await BleManager.connectToDevice(deviceId);
      // await device.discoverAllServicesAndCharacteristics();
      // setConnectedDevice(device);
    } catch (error) {
      console.error('Erreur lors de la connexion BLE:', error);
      throw error;
    }
  }, []);

  const disconnectDevice = React.useCallback(async () => {
    try {
      if (connectedDevice) {
        // Ici vous vous déconnecterez du périphérique BLE
        console.log('Déconnexion du périphérique BLE');

        // Exemple d'intégration avec react-native-ble-plx
        // await connectedDevice.cancelConnection();
        // setConnectedDevice(null);
      }
    } catch (error) {
      console.error('Erreur lors de la déconnexion BLE:', error);
      throw error;
    }
  }, [connectedDevice]);

  return {
    state,
    setState,
    devices,
    connectedDevice,
    isScanning,
    startScan,
    stopScan,
    connectToDevice,
    disconnectDevice,
  };
};

// Hook pour la gestion des valeurs avec iBeacon
export const useIBeaconState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [beacons, setBeacons] = React.useState<any[]>([]);
  const [isRanging, setIsRanging] = React.useState(false);

  const startRanging = React.useCallback(async (uuid: string, identifier: string) => {
    try {
      setIsRanging(true);

      // Ici vous démarrerez le ranging iBeacon
      console.log('Démarrage du ranging iBeacon:', uuid, identifier);

      // Exemple d'intégration avec react-native-beacons-android ou react-native-ibeacon
      // const subscription = DeviceEventEmitter.addListener('beaconsDidRange', (data) => {
      //   setBeacons(data.beacons);
      // });

      // return () => subscription.remove();
    } catch (error) {
      console.error('Erreur lors du démarrage du ranging iBeacon:', error);
      setIsRanging(false);
      throw error;
    }
  }, []);

  const stopRanging = React.useCallback(() => {
    try {
      setIsRanging(false);

      // Ici vous arrêterez le ranging iBeacon
      console.log('Arrêt du ranging iBeacon');
    } catch (error) {
      console.error('Erreur lors de l\'arrêt du ranging iBeacon:', error);
    }
  }, []);

  return { state, setState, beacons, isRanging, startRanging, stopRanging };
};

// Hook pour la gestion des valeurs avec géofencing
export const useGeofencingState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [regions, setRegions] = React.useState<any[]>([]);

  const addRegion = React.useCallback(async (region: {
    identifier: string;
    latitude: number;
    longitude: number;
    radius: number;
  }) => {
    try {
      // Ici vous ajouterez une région de géofencing
      console.log('Ajout de région de géofencing:', region);

      // Exemple d'intégration avec react-native-geolocation-service
      // await Geolocation.addGeofence({
      //   id: region.identifier,
      //   latitude: region.latitude,
      //   longitude: region.longitude,
      //   radius: region.radius,
      //   onEnter: () => {
      //     console.log('Entrée dans la région:', region.identifier);
      //   },
      //   onExit: () => {
      //     console.log('Sortie de la région:', region.identifier);
      //   },
      // });

      // setRegions(prev => [...prev, region]);
    } catch (error) {
      console.error('Erreur lors de l\'ajout de région de géofencing:', error);
      throw error;
    }
  }, []);

  const removeRegion = React.useCallback(async (identifier: string) => {
    try {
      // Ici vous supprimerez une région de géofencing
      console.log('Suppression de région de géofencing:', identifier);

      // Exemple d'intégration avec react-native-geolocation-service
      // await Geolocation.removeGeofence(identifier);

      // setRegions(prev => prev.filter(r => r.identifier !== identifier));
    } catch (error) {
      console.error('Erreur lors de la suppression de région de géofencing:', error);
      throw error;
    }
  }, []);

  return { state, setState, regions, addRegion, removeRegion };
};

// Hook pour la gestion des valeurs avec réalité augmentée
export const useARState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isTracking, setIsTracking] = React.useState(false);

  const startTracking = React.useCallback(async () => {
    try {
      setIsTracking(true);

      // Ici vous démarrerez le tracking AR
      console.log('Démarrage du tracking AR');

      // Exemple d'intégration avec react-native-arkit ou react-native-arcore
      // await ARKit.start();
    } catch (error) {
      console.error('Erreur lors du démarrage du tracking AR:', error);
      setIsTracking(false);
      throw error;
    }
  }, []);

  const stopTracking = React.useCallback(() => {
    try {
      setIsTracking(false);

      // Ici vous arrêterez le tracking AR
      console.log('Arrêt du tracking AR');

      // Exemple d'intégration avec react-native-arkit ou react-native-arcore
      // await ARKit.stop();
    } catch (error) {
      console.error('Erreur lors de l\'arrêt du tracking AR:', error);
    }
  }, []);

  const addAnchor = React.useCallback(async (anchor: any) => {
    try {
      // Ici vous ajouterez un ancrage AR
      console.log('Ajout d\'ancrage AR:', anchor);

      // Exemple d'intégration avec react-native-arkit ou react-native-arcore
      // const newAnchor = await ARKit.addAnchor(anchor);
      // return newAnchor;
    } catch (error) {
      console.error('Erreur lors de l\'ajout d\'ancrage AR:', error);
      throw error;
    }
  }, []);

  return { state, setState, isTracking, startTracking, stopTracking, addAnchor };
};

// Hook pour la gestion des valeurs avec machine learning
export const useMLState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [isProcessing, setIsProcessing] = React.useState(false);

  const classifyImage = React.useCallback(async (imageUri: string) => {
    try {
      setIsProcessing(true);

      // Ici vous classifierez une image avec ML
      console.log('Classification d\'image ML:', imageUri);

      // Exemple d'intégration avec react-native-tensorflow-lite
      // const result = await TFLite.classifyImage(imageUri);
      // return result;
    } catch (error) {
      console.error('Erreur lors de la classification d\'image ML:', error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const detectObjects = React.useCallback(async (imageUri: string) => {
    try {
      setIsProcessing(true);

      // Ici vous détecterez des objets avec ML
      console.log('Détection d\'objets ML:', imageUri);

      // Exemple d'intégration avec react-native-tensorflow-lite
      // const result = await TFLite.detectObjects(imageUri);
      // return result;
    } catch (error) {
      console.error('Erreur lors de la détection d\'objets ML:', error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const recognizeText = React.useCallback(async (imageUri: string) => {
    try {
      setIsProcessing(true);

      // Ici vous reconnaîtrez du texte avec ML
      console.log('Reconnaissance de texte ML:', imageUri);

      // Exemple d'intégration avec react-native-tesseract-ocr
      // const result = await TesseractOcr.recognize(imageUri);
      // return result;
    } catch (error) {
      console.error('Erreur lors de la reconnaissance de texte ML:', error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return { state, setState, isProcessing, classifyImage, detectObjects, recognizeText };
};

// Hook pour la gestion des valeurs avec blockchain
export const useBlockchainState = <T>(initialValue: T) => {
  const [state, setState] = React.useState<T>(initialValue);
  const [balance, setBalance] = React.useState<string>('0');
  const [transactions, setTransactions] 