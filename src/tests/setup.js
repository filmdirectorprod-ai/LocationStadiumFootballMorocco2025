// Configuration des tests pour React Native
import 'react-native-gesture-handler/jestSetup';

// Mock des modules React Native
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Mock de React Native Maps
jest.mock('react-native-maps', () => {
  const React = require('react');
  const MockMapView = (props) => React.createElement('MapView', props);
  const MockMarker = (props) => React.createElement('Marker', props);
  const MockCircle = (props) => React.createElement('Circle', props);
  const MockPolyline = (props) => React.createElement('Polyline', props);

  MockMapView.Marker = MockMarker;
  MockMapView.Circle = MockCircle;
  MockMapView.Polyline = MockPolyline;

  return MockMapView;
});

// Mock des permissions
jest.mock('react-native-permissions', () => ({
  PERMISSIONS: {
    ANDROID: {
      ACCESS_FINE_LOCATION: 'android.permission.ACCESS_FINE_LOCATION',
      ACCESS_COARSE_LOCATION: 'android.permission.ACCESS_COARSE_LOCATION',
    },
    IOS: {
      LOCATION_WHEN_IN_USE: 'ios.permission.LOCATION_WHEN_IN_USE',
      LOCATION_ALWAYS: 'ios.permission.LOCATION_ALWAYS',
    },
  },
  RESULTS: {
    GRANTED: 'granted',
    DENIED: 'denied',
    BLOCKED: 'blocked',
  },
  check: jest.fn(() => Promise.resolve('granted')),
  request: jest.fn(() => Promise.resolve('granted')),
}));

// Mock de React Native Vector Icons
jest.mock('react-native-vector-icons/MaterialIcons', () => 'Icon');

// Mock des services externes
jest.mock('@/services/footballData', () => ({
  footballDataService: {
    getCAN2025Matches: jest.fn(() => Promise.resolve([
      {
        id: '1',
        homeTeam: { id: '1', name: 'Maroc', flag: '🇲🇦', code: 'MAR' },
        awayTeam: { id: '2', name: 'Sénégal', flag: '🇸🇳', code: 'SEN' },
        stadium: { id: '1', name: 'Stade Mohammed V', city: 'Casablanca' },
        date: '2025-06-15',
        time: '18:00',
        stage: 'group',
        status: 'scheduled',
      },
    ])),
    getCAN2025Teams: jest.fn(() => Promise.resolve([
      { id: '1', name: 'Maroc', flag: '🇲🇦', code: 'MAR' },
      { id: '2', name: 'Sénégal', flag: '🇸🇳', code: 'SEN' },
    ])),
    searchMatches: jest.fn(() => Promise.resolve([])),
  },
}));

// Configuration globale des tests
global.__DEV__ = true;

// Mock de console.error pour éviter les erreurs dans les tests
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is no longer supported')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});