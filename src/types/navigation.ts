// Types de navigation pour The Location Stadium Football Morocco 2025

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: undefined;
  StadiumDetails: { stadiumId: string };
  MatchDetails: { matchId: string };
  Transport: { stadiumId?: string };
  Tourism: { location?: { latitude: number; longitude: number } };
  News: { category?: string };
};

export type MainTabParamList = {
  Home: undefined;
  Map: undefined;
  Matches: undefined;
  Predictions: undefined;
  Social: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type StadiumStackParamList = {
  StadiumList: undefined;
  StadiumDetails: { stadiumId: string };
  StadiumMap: { stadiumId: string };
  Transport: { stadiumId: string };
};

export type MatchStackParamList = {
  MatchList: undefined;
  MatchDetails: { matchId: string };
  MatchLive: { matchId: string };
  Predictions: { matchId: string };
};

export type SocialStackParamList = {
  SocialFeed: undefined;
  UserProfile: { userId: string };
  PostDetails: { postId: string };
  Chat: { userId: string };
  Friends: undefined;
};

export type ProfileStackParamList = {
  Profile: undefined;
  Settings: undefined;
  Preferences: undefined;
  Statistics: undefined;
  Help: undefined;
  About: undefined;
};

// Types pour les props de navigation
export interface NavigationProps<T extends keyof RootStackParamList> {
  navigation: any; // StackNavigationProp<RootStackParamList, T>
  route: any; // RouteProp<RootStackParamList, T>
}

// Types pour les paramètres d'écran
export interface StadiumDetailsScreenProps {
  stadiumId: string;
}

export interface MatchDetailsScreenProps {
  matchId: string;
}

export interface TransportScreenProps {
  stadiumId?: string;
}

export interface TourismScreenProps {
  location?: {
    latitude: number;
    longitude: number;
  };
}

export interface NewsScreenProps {
  category?: string;
}

export interface UserProfileScreenProps {
  userId: string;
}

export interface PostDetailsScreenProps {
  postId: string;
}

export interface ChatScreenProps {
  userId: string;
}

// Types pour les données passées entre écrans
export interface SharedLocationData {
  latitude: number;
  longitude: number;
  address?: string;
  stadiumId?: string;
}

export interface SharedMatchData {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  stadium: string;
  date: string;
  time: string;
}

export interface SharedTransportData {
  from: SharedLocationData;
  to: SharedLocationData;
  mode: 'car' | 'public' | 'walking' | 'taxi';
  duration?: number;
  distance?: number;
}

// Types pour les filtres de navigation
export interface NavigationFilters {
  dateRange?: {
    start: string;
    end: string;
  };
  location?: SharedLocationData;
  category?: string;
  sortBy?: 'distance' | 'date' | 'popularity' | 'rating';
}

// Types pour les options de navigation
export interface NavigationOptions {
  title?: string;
  headerShown?: boolean;
  headerBackTitle?: string;
  headerBackTitleVisible?: boolean;
  gestureEnabled?: boolean;
  animationEnabled?: boolean;
}

// Types pour les événements de navigation
export interface NavigationEvents {
  onFocus?: () => void;
  onBlur?: () => void;
  onBeforeRemove?: () => void;
}

// Types pour les configurations de tab
export interface TabBarIconProps {
  focused: boolean;
  color: string;
  size: number;
}

export interface TabBarButtonProps {
  onPress?: () => void;
  onLongPress?: () => void;
  testID?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

// Types pour les drawers (si utilisés)
export interface DrawerParamList {
  Home: undefined;
  Settings: undefined;
  Help: undefined;
  About: undefined;
  Logout: undefined;
}