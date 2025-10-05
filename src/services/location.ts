import Geolocation from 'react-native-geolocation-service';
import { Platform, PermissionsAndroid, Alert } from 'react-native';
import { Location, Stadium, TransportStation } from '@/types';
import { googleMapsConfig } from '@/constants/firebase';

export class LocationService {
  private static instance: LocationService;
  private watchId: number | null = null;
  private isTracking: boolean = false;

  public static getInstance(): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService();
    }
    return LocationService.instance;
  }

  // Demander les permissions de géolocalisation
  async requestLocationPermission(): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        const auth = await Geolocation.requestAuthorization('whenInUse');
        return auth === 'granted';
      } else if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Permission de géolocalisation',
            message: 'Cette application a besoin d\'accéder à votre position pour vous guider vers les stades.',
            buttonNeutral: 'Plus tard',
            buttonNegative: 'Annuler',
            buttonPositive: 'Autoriser',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
      return false;
    } catch (error) {
      console.error('Erreur lors de la demande de permission de géolocalisation:', error);
      return false;
    }
  }

  // Obtenir la position actuelle
  async getCurrentLocation(): Promise<Location | null> {
    try {
      const hasPermission = await this.requestLocationPermission();
      if (!hasPermission) {
        Alert.alert(
          'Permission refusée',
          'La géolocalisation est nécessaire pour utiliser cette fonctionnalité.'
        );
        return null;
      }

      return new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
          (position) => {
            const location: Location = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              altitude: position.coords.altitude || undefined,
              heading: position.coords.heading || undefined,
              speed: position.coords.speed || undefined,
            };
            resolve(location);
          },
          (error) => {
            console.error('Erreur de géolocalisation:', error);
            reject(error);
          },
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 10000,
          }
        );
      });
    } catch (error) {
      console.error('Erreur lors de la récupération de la position:', error);
      return null;
    }
  }

  // Démarrer le tracking de position
  async startLocationTracking(callback: (location: Location) => void): Promise<void> {
    try {
      if (this.isTracking) {
        console.log('Le tracking de géolocalisation est déjà actif');
        return;
      }

      const hasPermission = await this.requestLocationPermission();
      if (!hasPermission) {
        Alert.alert(
          'Permission refusée',
          'La géolocalisation est nécessaire pour utiliser cette fonctionnalité.'
        );
        return;
      }

      this.watchId = Geolocation.watchPosition(
        (position) => {
          const location: Location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude || undefined,
            heading: position.coords.heading || undefined,
            speed: position.coords.speed || undefined,
          };
          callback(location);
        },
        (error) => {
          console.error('Erreur de tracking de géolocalisation:', error);
        },
        {
          enableHighAccuracy: true,
          distanceFilter: 10, // Minimum 10 mètres
          interval: 5000,     // Toutes les 5 secondes
          fastestInterval: 2000, // Intervalle le plus rapide
        }
      );

      this.isTracking = true;
      console.log('Tracking de géolocalisation démarré');
    } catch (error) {
      console.error('Erreur lors du démarrage du tracking:', error);
      throw error;
    }
  }

  // Arrêter le tracking de position
  stopLocationTracking(): void {
    try {
      if (this.watchId !== null) {
        Geolocation.clearWatch(this.watchId);
        this.watchId = null;
      }
      this.isTracking = false;
      console.log('Tracking de géolocalisation arrêté');
    } catch (error) {
      console.error('Erreur lors de l\'arrêt du tracking:', error);
    }
  }

  // Vérifier si le tracking est actif
  isLocationTrackingActive(): boolean {
    return this.isTracking;
  }

  // Calculer la distance entre deux points (formule de Haversine)
  calculateDistance(location1: Location, location2: Location): number {
    const R = 6371; // Rayon de la Terre en km
    const dLat = this.toRadians(location2.latitude - location1.latitude);
    const dLon = this.toRadians(location2.longitude - location1.longitude);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(location1.latitude)) *
      Math.cos(this.toRadians(location2.latitude)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance;
  }

  // Convertir degrés en radians
  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Trouver les stades à proximité
  findNearbyStadiums(
    currentLocation: Location,
    stadiums: Stadium[],
    radiusKm: number = 50
  ): Stadium[] {
    return stadiums.filter(stadium => {
      const distance = this.calculateDistance(currentLocation, stadium.location);
      return distance <= radiusKm;
    }).sort((a, b) => {
      const distanceA = this.calculateDistance(currentLocation, a.location);
      const distanceB = this.calculateDistance(currentLocation, b.location);
      return distanceA - distanceB;
    });
  }

  // Trouver les stations de transport à proximité
  findNearbyTransportStations(
    currentLocation: Location,
    stations: TransportStation[],
    radiusKm: number = 5
  ): TransportStation[] {
    return stations.filter(station => {
      const distance = this.calculateDistance(currentLocation, station.location);
      return distance <= radiusKm;
    }).sort((a, b) => {
      const distanceA = this.calculateDistance(currentLocation, a.location);
      const distanceB = this.calculateDistance(currentLocation, b.location);
      return distanceA - distanceB;
    });
  }

  // Calculer l'itinéraire avec Google Maps
  async calculateRoute(
    origin: Location,
    destination: Location,
    mode: 'driving' | 'walking' | 'transit' = 'driving'
  ): Promise<any> {
    try {
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&mode=${mode}&key=${googleMapsConfig.apiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        return data.routes[0];
      } else {
        throw new Error(`Erreur Google Maps API: ${data.status}`);
      }
    } catch (error) {
      console.error('Erreur lors du calcul d\'itinéraire:', error);
      throw error;
    }
  }

  // Obtenir les informations de trafic
  async getTrafficInfo(location: Location): Promise<any> {
    try {
      const url = `https://maps.googleapis.com/maps/api/traffic/json?location=${location.latitude},${location.longitude}&radius=1000&key=${googleMapsConfig.apiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de trafic:', error);
      throw error;
    }
  }

  // Géocoder une adresse
  async geocodeAddress(address: string): Promise<Location | null> {
    try {
      const encodedAddress = encodeURIComponent(address);
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${googleMapsConfig.apiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results.length > 0) {
        const result = data.results[0];
        return {
          latitude: result.geometry.location.lat,
          longitude: result.geometry.location.lng,
        };
      } else {
        throw new Error(`Erreur de géocodage: ${data.status}`);
      }
    } catch (error) {
      console.error('Erreur lors du géocodage d\'adresse:', error);
      return null;
    }
  }

  // Géocodage inverse (adresse depuis coordonnées)
  async reverseGeocode(location: Location): Promise<string | null> {
    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${location.latitude},${location.longitude}&key=${googleMapsConfig.apiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results.length > 0) {
        return data.results[0].formatted_address;
      } else {
        throw new Error(`Erreur de géocodage inverse: ${data.status}`);
      }
    } catch (error) {
      console.error('Erreur lors du géocodage inverse:', error);
      return null;
    }
  }

  // Obtenir une image Street View
  getStreetViewImage(
    location: Location,
    options?: {
      size?: string;
      heading?: number;
      pitch?: number;
      fov?: number;
    }
  ): string {
    const size = options?.size || '600x300';
    const heading = options?.heading || 0;
    const pitch = options?.pitch || 0;
    const fov = options?.fov || 90;

    return `https://maps.googleapis.com/maps/api/streetview?size=${size}&location=${location.latitude},${location.longitude}&heading=${heading}&pitch=${pitch}&fov=${fov}&key=${googleMapsConfig.apiKey}`;
  }

  // Vérifier si les services de localisation sont activés
  async isLocationEnabled(): Promise<boolean> {
    try {
      return new Promise((resolve) => {
        Geolocation.getCurrentPosition(
          () => resolve(true),
          (error) => {
            if (error.code === 2) { // PERMISSION_DENIED
              resolve(false);
            } else {
              resolve(true);
            }
          },
          { timeout: 1000 }
        );
      });
    } catch (error) {
      return false;
    }
  }

  // Obtenir la vitesse de déplacement
  getSpeedFromLocation(location: Location): number | null {
    return location.speed || null;
  }

  // Obtenir la direction du déplacement
  getHeadingFromLocation(location: Location): number | null {
    return location.heading || null;
  }

  // Calculer le temps estimé d'arrivée
  calculateETA(distance: number, speed: number): number {
    if (speed <= 0) return 0;
    return Math.round((distance / speed) * 60); // en minutes
  }

  // Formater la distance pour l'affichage
  formatDistance(distance: number): string {
    if (distance < 1) {
      return `${Math.round(distance * 1000)} m`;
    } else {
      return `${distance.toFixed(1)} km`;
    }
  }

  // Formater la durée pour l'affichage
  formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${minutes} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return `${hours}h${remainingMinutes > 0 ? ` ${remainingMinutes}min` : ''}`;
    }
  }

  // Vérifier si un point est dans un rayon donné
  isWithinRadius(center: Location, point: Location, radiusKm: number): boolean {
    const distance = this.calculateDistance(center, point);
    return distance <= radiusKm;
  }

  // Calculer le centre d'un ensemble de points
  calculateCenter(points: Location[]): Location | null {
    if (points.length === 0) return null;

    let totalLat = 0;
    let totalLng = 0;

    points.forEach(point => {
      totalLat += point.latitude;
      totalLng += point.longitude;
    });

    return {
      latitude: totalLat / points.length,
      longitude: totalLng / points.length,
    };
  }

  // Calculer les limites (bounds) d'un ensemble de points
  calculateBounds(points: Location[]): { northEast: Location; southWest: Location } | null {
    if (points.length === 0) return null;

    let minLat = points[0].latitude;
    let maxLat = points[0].latitude;
    let minLng = points[0].longitude;
    let maxLng = points[0].longitude;

    points.forEach(point => {
      minLat = Math.min(minLat, point.latitude);
      maxLat = Math.max(maxLat, point.latitude);
      minLng = Math.min(minLng, point.longitude);
      maxLng = Math.max(maxLng, point.longitude);
    });

    return {
      northEast: { latitude: maxLat, longitude: maxLng },
      southWest: { latitude: minLat, longitude: minLng },
    };
  }

  // Générer un identifiant unique pour une location
  generateLocationId(location: Location): string {
    return `${location.latitude.toFixed(6)}_${location.longitude.toFixed(6)}`;
  }

  // Vérifier si deux locations sont identiques (avec une précision donnée)
  areLocationsEqual(location1: Location, location2: Location, precision: number = 0.000001): boolean {
    return (
      Math.abs(location1.latitude - location2.latitude) < precision &&
      Math.abs(location1.longitude - location2.longitude) < precision
    );
  }

  // Calculer le cap (bearing) entre deux points
  calculateBearing(start: Location, end: Location): number {
    const dLng = this.toRadians(end.longitude - start.longitude);
    const lat1 = this.toRadians(start.latitude);
    const lat2 = this.toRadians(end.latitude);

    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

    let bearing = Math.atan2(y, x);
    bearing = this.toDegrees(bearing);
    return (bearing + 360) % 360;
  }

  // Convertir radians en degrés
  private toDegrees(radians: number): number {
    return radians * (180 / Math.PI);
  }

  // Obtenir la vitesse moyenne sur un trajet
  calculateAverageSpeed(locations: Location[]): number {
    if (locations.length < 2) return 0;

    let totalDistance = 0;
    let totalTime = 0;

    for (let i = 1; i < locations.length; i++) {
      const distance = this.calculateDistance(locations[i - 1], locations[i]);
      totalDistance += distance;

      if (locations[i].speed && locations[i - 1].speed) {
        const avgSpeed = (locations[i].speed + locations[i - 1].speed) / 2;
        totalTime += distance / avgSpeed;
      }
    }

    return totalTime > 0 ? totalDistance / totalTime : 0;
  }

  // Filtrer les locations aberrantes (outliers)
  filterOutlierLocations(locations: Location[], thresholdKm: number = 1): Location[] {
    if (locations.length < 3) return locations;

    const filtered: Location[] = [locations[0]];

    for (let i = 1; i < locations.length - 1; i++) {
      const prevDistance = this.calculateDistance(locations[i - 1], locations[i]);
      const nextDistance = this.calculateDistance(locations[i], locations[i + 1]);

      if (prevDistance <= thresholdKm && nextDistance <= thresholdKm) {
        filtered.push(locations[i]);
      }
    }

    filtered.push(locations[locations.length - 1]);
    return filtered;
  }

  // Calculer la vitesse instantanée entre deux points
  calculateInstantSpeed(location1: Location, location2: Location): number | null {
    if (!location1.speed && !location2.speed) return null;

    // Utiliser la vitesse la plus récente si disponible
    if (location2.speed) return location2.speed;
    if (location1.speed) return location1.speed;

    return null;
  }

  // Estimer le temps d'arrivée basé sur la vitesse actuelle
  estimateArrivalTime(
    currentLocation: Location,
    destination: Location,
    currentSpeed: number
  ): { distance: number; eta: number; formattedETA: string } {
    const distance = this.calculateDistance(currentLocation, destination);
    const etaMinutes = this.calculateETA(distance, currentSpeed);

    return {
      distance,
      eta: etaMinutes,
      formattedETA: this.formatDuration(etaMinutes),
    };
  }

  // Obtenir les informations de fuseau horaire
  async getTimezoneInfo(location: Location): Promise<any> {
    try {
      const url = `https://maps.googleapis.com/maps/api/timezone/json?location=${location.latitude},${location.longitude}&timestamp=${Math.floor(Date.now() / 1000)}&key=${googleMapsConfig.apiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        return data;
      } else {
        throw new Error(`Erreur Timezone API: ${data.status}`);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du fuseau horaire:', error);
      return null;
    }
  }

  // Vérifier la précision de la localisation
  isLocationAccurate(location: Location, requiredAccuracy: number = 100): boolean {
    return location.accuracy ? location.accuracy <= requiredAccuracy : false;
  }

  // Obtenir la vitesse maximale recommandée pour une route
  getRecommendedSpeed(routeType: 'highway' | 'city' | 'residential'): number {
    switch (routeType) {
      case 'highway':
        return 130; // km/h
      case 'city':
        return 50;  // km/h
      case 'residential':
        return 30;  // km/h
      default:
        return 50;  // km/h
    }
  }

  // Calculer le coût estimé d'un trajet (péages, carburant)
  calculateTripCost(
    distance: number,
    fuelEfficiency: number = 7, // L/100km
    fuelPrice: number = 1.5,    // €/L
    tollCost: number = 0        // € de péages
  ): number {
    const fuelCost = (distance / 100) * fuelEfficiency * fuelPrice;
    return fuelCost + tollCost;
  }

  // Nettoyer les ressources
  cleanup(): void {
    this.stopLocationTracking();
  }
}

// Exporter une instance singleton
export const locationService = LocationService.getInstance();
export default locationService;