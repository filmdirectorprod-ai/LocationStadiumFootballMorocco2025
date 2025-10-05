// Types principaux de l'application The Location Stadium Football Morocco 2025

// Types d'authentification
export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phoneNumber?: string;
  emailVerified: boolean;
  isAnonymous: boolean;
  metadata: {
    creationTime: string;
    lastSignInTime: string;
  };
  providerData: Array<{
    providerId: string;
    uid: string;
    displayName: string;
    email: string;
    phoneNumber?: string;
    photoURL?: string;
  }>;
  refreshToken?: string;
  tenantId?: string;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

// Types de géolocalisation
export interface Location {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy?: number;
  altitudeAccuracy?: number;
  heading?: number;
  speed?: number;
}

export interface Stadium {
  id: string;
  name: string;
  nameAr: string;
  city: string;
  address: string;
  addressAr: string;
  location: Location;
  capacity: number;
  imageUrl?: string;
  description?: string;
  descriptionAr?: string;
  facilities: string[];
  facilitiesAr: string[];
  accessibility: boolean;
  parking: boolean;
  publicTransport: boolean;
  contactInfo: {
    phone?: string;
    email?: string;
    website?: string;
  };
}

export interface TransportStation {
  id: string;
  name: string;
  nameAr: string;
  type: 'bus' | 'tram' | 'train' | 'metro' | 'taxi';
  location: Location;
  lines: string[];
  schedule?: {
    [key: string]: string[]; // line -> horaires
  };
  accessibility: boolean;
  realTimeInfo?: boolean;
}

// Types des matchs
export interface Team {
  id: string;
  name: string;
  nameAr: string;
  code: string;
  flag: string;
  group?: string;
  statistics?: {
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    points: number;
  };
}

export interface Match {
  id: string;
  homeTeam: Team;
  awayTeam: Team;
  stadium: Stadium;
  date: string;
  time: string;
  stage: 'group' | 'round_of_16' | 'quarter_final' | 'semi_final' | 'final';
  group?: string;
  status: 'scheduled' | 'live' | 'finished' | 'cancelled' | 'postponed';
  score?: {
    home: number;
    away: number;
  };
  events?: MatchEvent[];
  attendance?: number;
  referee?: string;
  weather?: {
    temperature: number;
    condition: string;
    humidity: number;
  };
}

export interface MatchEvent {
  id: string;
  type: 'goal' | 'yellow_card' | 'red_card' | 'substitution' | 'penalty' | 'own_goal';
  minute: number;
  team: Team;
  player?: string;
  playerAr?: string;
  description?: string;
  descriptionAr?: string;
}

export interface Competition {
  id: number;
  name: string;
  code: string;
  type: string;
  emblem: string;
  plan: string;
  currentSeason: {
    id: number;
    startDate: string;
    endDate: string;
    currentMatchday: number;
  };
  numberOfAvailableSeasons: number;
  lastUpdated: string;
}

// Types des pronostics
export interface Prediction {
  id: string;
  userId: string;
  matchId: string;
  homeScore: number;
  awayScore: number;
  points?: number;
  isCorrect?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserStats {
  userId: string;
  totalPredictions: number;
  correctPredictions: number;
  totalPoints: number;
  currentStreak: number;
  bestStreak: number;
  rank: number;
  accuracy: number;
}

// Types des notifications
export interface NotificationData {
  id: string;
  type: 'match_reminder' | 'match_result' | 'transport_alert' | 'social' | 'news' | 'promotion';
  title: string;
  titleAr: string;
  message: string;
  messageAr: string;
  data?: {
    matchId?: string;
    stadiumId?: string;
    transportLine?: string;
    userId?: string;
    [key: string]: any;
  };
  imageUrl?: string;
  scheduledTime?: string;
  isRead: boolean;
  createdAt: string;
}

// Types des fonctionnalités sociales
export interface SocialPost {
  id: string;
  userId: string;
  user: User;
  content: string;
  contentAr?: string;
  images?: string[];
  type: 'text' | 'image' | 'match_prediction' | 'check_in';
  location?: Location;
  stadiumId?: string;
  matchId?: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  userId: string;
  user: User;
  postId: string;
  content: string;
  contentAr?: string;
  likes: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Friendship {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: 'pending' | 'accepted' | 'blocked';
  createdAt: string;
  updatedAt: string;
}

// Types des services touristiques
export interface Hotel {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  location: Location;
  address: string;
  addressAr: string;
  stars: number;
  priceRange: 'budget' | 'moderate' | 'luxury';
  amenities: string[];
  amenitiesAr: string[];
  images: string[];
  contactInfo: {
    phone: string;
    email: string;
    website?: string;
  };
  distanceToStadium?: number;
  rating: number;
  reviews: number;
}

export interface Restaurant {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  location: Location;
  address: string;
  addressAr: string;
  cuisine: string[];
  cuisineAr: string[];
  priceRange: 'budget' | 'moderate' | 'expensive';
  amenities: string[];
  amenitiesAr: string[];
  images: string[];
  contactInfo: {
    phone: string;
    email?: string;
    website?: string;
  };
  distanceToStadium?: number;
  rating: number;
  reviews: number;
  openingHours: {
    [key: string]: string; // day -> hours
  };
}

export interface FanZone {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  location: Location;
  address: string;
  addressAr: string;
  type: 'official' | 'unofficial' | 'public_viewing';
  capacity: number;
  amenities: string[];
  amenitiesAr: string[];
  images: string[];
  events: FanZoneEvent[];
  openingHours: {
    [key: string]: string;
  };
  contactInfo: {
    phone?: string;
    email?: string;
    website?: string;
  };
  distanceToStadium?: number;
  rating: number;
  reviews: number;
}

export interface FanZoneEvent {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  startTime: string;
  endTime: string;
  type: 'live_screening' | 'music' | 'food' | 'games' | 'meet_greet';
}

// Types des transports
export interface TransportRoute {
  id: string;
  name: string;
  nameAr: string;
  type: 'bus' | 'tram' | 'train' | 'metro';
  color: string;
  stations: TransportStation[];
  schedule: {
    [key: string]: string[]; // stationId -> horaires
  };
  realTimeUpdates: boolean;
  accessibility: boolean;
  frequency: number; // minutes entre chaque passage
}

export interface TransportAlert {
  id: string;
  routeId: string;
  type: 'delay' | 'cancellation' | 'detour' | 'maintenance' | 'accident';
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  startTime: string;
  endTime?: string;
  affectedStations: string[];
  alternativeRoutes?: string[];
  createdAt: string;
  updatedAt: string;
}

// Types des actualités
export interface NewsArticle {
  id: string;
  title: string;
  titleAr: string;
  content: string;
  contentAr: string;
  excerpt: string;
  excerptAr: string;
  author: string;
  category: 'match' | 'team' | 'stadium' | 'can_2025' | 'morocco' | 'africa' | 'world';
  tags: string[];
  images: string[];
  videoUrl?: string;
  publishedAt: string;
  updatedAt: string;
  views: number;
  likes: number;
  shares: number;
  isLiked: boolean;
  isBookmarked: boolean;
  relatedMatches?: string[];
  relatedTeams?: string[];
}

// Types du store Redux
export interface RootState {
  auth: AuthState;
  location: LocationState;
  matches: MatchesState;
  predictions: PredictionsState;
  notifications: NotificationsState;
  social: SocialState;
  transport: TransportState;
  tourism: TourismState;
  news: NewsState;
  ui: UIState;
}

export interface LocationState {
  currentLocation: Location | null;
  isTracking: boolean;
  selectedStadium: Stadium | null;
  nearbyStadiums: Stadium[];
  route: Location[];
  isCalculatingRoute: boolean;
  routeError: string | null;
}

export interface MatchesState {
  matches: Match[];
  selectedMatch: Match | null;
  filteredMatches: Match[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

export interface PredictionsState {
  predictions: Prediction[];
  userStats: UserStats | null;
  leaderboard: UserStats[];
  isLoading: boolean;
  error: string | null;
}

export interface NotificationsState {
  notifications: NotificationData[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

export interface SocialState {
  posts: SocialPost[];
  comments: Comment[];
  friends: Friendship[];
  isLoading: boolean;
  error: string | null;
}

export interface TransportState {
  routes: TransportRoute[];
  alerts: TransportAlert[];
  selectedRoute: TransportRoute | null;
  nearbyStations: TransportStation[];
  isLoading: boolean;
  error: string | null;
}

export interface TourismState {
  hotels: Hotel[];
  restaurants: Restaurant[];
  fanZones: FanZone[];
  selectedHotel: Hotel | null;
  selectedRestaurant: Restaurant | null;
  selectedFanZone: FanZone | null;
  isLoading: boolean;
  error: string | null;
}

export interface NewsState {
  articles: NewsArticle[];
  selectedArticle: NewsArticle | null;
  bookmarkedArticles: NewsArticle[];
  isLoading: boolean;
  error: string | null;
}

export interface UIState {
  theme: 'light' | 'dark' | 'auto';
  language: 'fr' | 'ar' | 'en';
  isRTL: boolean;
  isLoading: boolean;
  error: string | null;
  modal: {
    isVisible: boolean;
    type: string | null;
    data: any;
  };
  toast: {
    isVisible: boolean;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
  };
}

// Types des API responses
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Types des filtres et recherche
export interface MatchFilters {
  dateRange?: {
    start: string;
    end: string;
  };
  stadiums?: string[];
  teams?: string[];
  stage?: Match['stage'];
  status?: Match['status'];
}

export interface SearchFilters {
  query: string;
  category?: 'all' | 'stadiums' | 'hotels' | 'restaurants' | 'fan_zones' | 'transport';
  location?: Location;
  radius?: number; // en km
  sortBy?: 'distance' | 'rating' | 'name' | 'price';
  priceRange?: string[];
  amenities?: string[];
}

// Types des erreurs
export interface AppError {
  code: string;
  message: string;
  messageAr: string;
  details?: any;
  timestamp: string;
  userId?: string;
  deviceInfo?: {
    platform: string;
    version: string;
    buildNumber: string;
  };
}

// Types des analytics
export interface AnalyticsEvent {
  name: string;
  category: string;
  action: string;
  label?: string;
  value?: number;
  customParameters?: Record<string, any>;
  timestamp: string;
  userId?: string;
  sessionId: string;
}

export interface PerformanceMetrics {
  screenLoadTime: number;
  apiResponseTime: number;
  imageLoadTime: number;
  userInteractionTime: number;
  memoryUsage: number;
  batteryLevel?: number;
  networkType?: string;
}

// Types des configurations
export interface AppConfig {
  version: string;
  buildNumber: string;
  environment: 'development' | 'staging' | 'production';
  features: {
    predictions: boolean;
    social: boolean;
    tourism: boolean;
    transport: boolean;
    analytics: boolean;
  };
  limits: {
    maxImagesPerPost: number;
    maxVideoDuration: number;
    maxFileSize: number;
    maxFriends: number;
  };
}

// Types utilitaires
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = Pick<T, Exclude<keyof T, Keys>> & {
  [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>;
}[Keys];

export type NonEmptyArray<T> = [T, ...T[]];

export type ValueOf<T> = T[keyof T];

export type Awaited<T> = T extends PromiseLike<infer U> ? U : T;