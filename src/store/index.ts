import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MMKV } from 'react-native-mmkv';

// Import des reducers
import authReducer from './slices/authSlice';
import locationReducer from './slices/locationSlice';
import matchesReducer from './slices/matchesSlice';
import predictionsReducer from './slices/predictionsSlice';
import notificationsReducer from './slices/notificationsSlice';
import socialReducer from './slices/socialSlice';
import transportReducer from './slices/transportSlice';
import tourismReducer from './slices/tourismSlice';
import newsReducer from './slices/newsSlice';
import uiReducer from './slices/uiSlice';

// Configuration MMKV pour un stockage plus rapide
const storage = new MMKV();

// Configuration Redux Persist
const persistConfig = {
  key: 'root',
  version: 1,
  storage: {
    setItem: (key: string, value: string) => {
      storage.set(key, value);
      return Promise.resolve(true);
    },
    getItem: (key: string) => {
      const value = storage.getString(key);
      return Promise.resolve(value || null);
    },
    removeItem: (key: string) => {
      storage.delete(key);
      return Promise.resolve();
    },
  },
  // Éléments à persister
  whitelist: [
    'auth',
    'ui',
    'predictions',
    'location',
  ],
  // Éléments à ne pas persister
  blacklist: [
    'matches',
    'notifications',
    'social',
    'transport',
    'tourism',
    'news',
  ],
};

// Combiner tous les reducers
const rootReducer = combineReducers({
  auth: authReducer,
  location: locationReducer,
  matches: matchesReducer,
  predictions: predictionsReducer,
  notifications: notificationsReducer,
  social: socialReducer,
  transport: transportReducer,
  tourism: tourismReducer,
  news: newsReducer,
  ui: uiReducer,
});

// Créer le reducer persisté
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configuration du store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  devTools: __DEV__,
});

// Créer le persistor
export const persistor = persistStore(store);

// Types pour TypeScript
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Export des actions et selectors
export * from './slices/authSlice';
export * from './slices/locationSlice';
export * from './slices/matchesSlice';
export * from './slices/predictionsSlice';
export * from './slices/notificationsSlice';
export * from './slices/socialSlice';
export * from './slices/transportSlice';
export * from './slices/tourismSlice';
export * from './slices/newsSlice';
export * from './slices/uiSlice';

export default store;