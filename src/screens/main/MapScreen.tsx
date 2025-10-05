import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
  Platform,
} from 'react-native';
import MapView, {
  Marker,
  Circle,
  Polyline,
  PROVIDER_GOOGLE,
  Region,
  MapPressEvent,
} from 'react-native-maps';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// Services
import { locationService } from '@/services/location';

// Constants
import { can2025Colors } from '@/constants/firebase';

// Types
import { MainTabParamList } from '@/types/navigation';
import { Location, Stadium } from '@/types';

type MapScreenProps = BottomTabScreenProps<MainTabParamList, 'Map'>;

const { width, height } = Dimensions.get('window');
const MAP_HEIGHT = height * 0.7;

const MapScreen: React.FC<MapScreenProps> = ({ navigation }) => {
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isTrackingLocation, setIsTrackingLocation] = useState(false);
  const [selectedStadium, setSelectedStadium] = useState<Stadium | null>(null);
  const [mapRegion, setMapRegion] = useState<Region>({
    latitude: 31.7917, // Centre du Maroc
    longitude: -7.0926,
    latitudeDelta: 3.0,
    longitudeDelta: 3.0,
  });
  const [routeCoordinates, setRouteCoordinates] = useState<Location[]>([]);
  const [showRoute, setShowRoute] = useState(false);

  const mapRef = useRef<MapView>(null);

  // Stades CAN 2025 (données fictives pour l'exemple)
  const stadiums: Stadium[] = [
    {
      id: '1',
      name: 'Stade Mohammed V',
      nameAr: "ملعب محمد الخامس",
      city: 'Casablanca',
      address: "Boulevard d'Océan, Casablanca",
      addressAr: "شارع المحيط، الدار البيضاء",
      location: { latitude: 33.5832, longitude: -7.5898 },
      capacity: 67000,
      description: 'Stade historique de Casablanca',
      descriptionAr: 'ملعب تاريخي في الدار البيضاء',
      facilities: ['Parking', 'Transport public', 'Accessibilité'],
      facilitiesAr: ['موقف سيارات', 'نقل عام', 'إمكانية الوصول'],
      accessibility: true,
      parking: true,
      publicTransport: true,
      contactInfo: {
        phone: '+212-522-123456',
        email: 'info@stademohammedv.ma',
        website: 'https://stademohammedv.ma',
      },
    },
    {
      id: '2',
      name: 'Stade Prince Moulay Abdellah',
      nameAr: "ملعب الأمير مولاي عبد الله",
      city: 'Rabat',
      address: 'Avenue Allal El Fassi, Rabat',
      addressAr: 'شارع علال الفاسي، الرباط',
      location: { latitude: 33.9598, longitude: -6.8885 },
      capacity: 53000,
      description: 'Stade moderne de Rabat',
      descriptionAr: 'ملعب حديث في الرباط',
      facilities: ['Parking', 'Métro', 'Accessibilité'],
      facilitiesAr: ['موقف سيارات', 'مترو', 'إمكانية الوصول'],
      accessibility: true,
      parking: true,
      publicTransport: true,
      contactInfo: {
        phone: '+212-537-123456',
        email: 'info@staderabat.ma',
      },
    },
    {
      id: '3',
      name: 'Stade Ibn Batouta',
      nameAr: 'ملعب ابن بطوطة',
      city: 'Tanger',
      address: 'Route de Rabat, Tanger',
      addressAr: 'طريق الرباط، طنجة',
      location: { latitude: 35.7328, longitude: -5.8967 },
      capacity: 65000,
      description: 'Stade de Tanger avec vue sur la mer',
      descriptionAr: 'ملعب طنجة مع إطلالة على البحر',
      facilities: ['Parking', 'Transport public', 'Accessibilité'],
      facilitiesAr: ['موقف سيارات', 'نقل عام', 'إمكانية الوصول'],
      accessibility: true,
      parking: true,
      publicTransport: true,
      contactInfo: {
        phone: '+212-539-123456',
        email: 'info@stadetanger.ma',
      },
    },
    {
      id: '4',
      name: 'Stade de Fès',
      nameAr: 'ملعب فاس',
      city: 'Fès',
      address: 'Complexe Sportif de Fès',
      addressAr: 'المجمع الرياضي لفاس',
      location: { latitude: 34.0331, longitude: -5.0031 },
      capacity: 45000,
      description: 'Stade de la ville impériale',
      descriptionAr: 'ملعب المدينة الإمبراطورية',
      facilities: ['Parking', 'Transport public'],
      facilitiesAr: ['موقف سيارات', 'نقل عام'],
      accessibility: false,
      parking: true,
      publicTransport: true,
      contactInfo: {
        phone: '+212-535-123456',
        email: 'info@stadefes.ma',
      },
    },
    {
      id: '5',
      name: 'Stade de Marrakech',
      nameAr: 'ملعب مراكش',
      city: 'Marrakech',
      address: 'Stade El Harti, Marrakech',
      addressAr: 'ملعب الحارثي، مراكش',
      location: { latitude: 31.6756, longitude: -8.0353 },
      capacity: 20000,
      description: 'Stade de la ville ocre',
      descriptionAr: 'ملعب المدينة الحمراء',
      facilities: ['Parking', 'Transport public'],
      facilitiesAr: ['موقف سيارات', 'نقل عام'],
      accessibility: true,
      parking: true,
      publicTransport: true,
      contactInfo: {
        phone: '+212-524-123456',
        email: 'info@stademarrakech.ma',
      },
    },
    {
      id: '6',
      name: 'Stade d\'Agadir',
      nameAr: 'ملعب أكادير',
      city: 'Agadir',
      address: 'Stade Al Inbiaate, Agadir',
      addressAr: 'ملعب الإنبياط، أكادير',
      location: { latitude: 30.4278, longitude: -9.5981 },
      capacity: 25000,
      description: 'Stade de la ville côtière',
      descriptionAr: 'ملعب المدينة الساحلية',
      facilities: ['Parking', 'Transport public', 'Accessibilité'],
      facilitiesAr: ['موقف سيارات', 'نقل عام', 'إمكانية الوصول'],
      accessibility: true,
      parking: true,
      publicTransport: true,
      contactInfo: {
        phone: '+212-528-123456',
        email: 'info@stadeagadir.ma',
      },
    },
  ];

  // Obtenir la position actuelle
  const getCurrentLocation = async () => {
    try {
      setIsLoadingLocation(true);
      const location = await locationService.getCurrentLocation();

      if (location) {
        setCurrentLocation(location);
        setMapRegion({
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      } else {
        Alert.alert(
          'Erreur',
          'Impossible d\'obtenir votre position. Vérifiez les permissions de géolocalisation.'
        );
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de la position:', error);
      Alert.alert('Erreur', 'Erreur lors de la récupération de votre position.');
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Démarrer le tracking de position
  const startLocationTracking = async () => {
    try {
      await locationService.startLocationTracking((location) => {
        setCurrentLocation(location);
      });
      setIsTrackingLocation(true);
    } catch (error) {
      console.error('Erreur lors du démarrage du tracking:', error);
      Alert.alert('Erreur', 'Impossible de démarrer le tracking de position.');
    }
  };

  // Arrêter le tracking de position
  const stopLocationTracking = () => {
    locationService.stopLocationTracking();
    setIsTrackingLocation(false);
  };

  // Calculer l'itinéraire vers un stade
  const calculateRouteToStadium = async (stadium: Stadium) => {
    if (!currentLocation) {
      Alert.alert('Erreur', 'Position actuelle non disponible.');
      return;
    }

    try {
      const route = await locationService.calculateRoute(
        currentLocation,
        stadium.location,
        'driving'
      );

      if (route) {
        // Convertir les étapes de l'itinéraire en coordonnées
        const coordinates: Location[] = route.overview_polyline.points
          ? decodePolyline(route.overview_polyline.points)
          : [currentLocation, stadium.location];

        setRouteCoordinates(coordinates);
        setShowRoute(true);
        setSelectedStadium(stadium);

        // Centrer la carte sur l'itinéraire
        if (mapRef.current) {
          const bounds = locationService.calculateBounds(coordinates);
          if (bounds) {
            mapRef.current.fitToCoordinates(
              [
                { latitude: bounds.northEast.latitude, longitude: bounds.northEast.longitude },
                { latitude: bounds.southWest.latitude, longitude: bounds.southWest.longitude },
              ],
              {
                edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
                animated: true,
              }
            );
          }
        }
      }
    } catch (error) {
      console.error('Erreur lors du calcul de l\'itinéraire:', error);
      Alert.alert('Erreur', 'Impossible de calculer l\'itinéraire.');
    }
  };

  // Décoder une polyline Google Maps
  const decodePolyline = (encoded: string): Location[] => {
    const points: Location[] = [];
    let index = 0, lat = 0, lng = 0;

    while (index < encoded.length) {
      let b, shift = 0, result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      const dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lng += dlng;

      points.push({
        latitude: lat / 1e5,
        longitude: lng / 1e5,
      });
    }

    return points;
  };

  // Gérer le clic sur un stade
  const handleStadiumPress = (stadium: Stadium) => {
    setSelectedStadium(stadium);
    calculateRouteToStadium(stadium);
  };

  // Fermer les détails du stade
  const closeStadiumDetails = () => {
    setSelectedStadium(null);
    setShowRoute(false);
    setRouteCoordinates([]);
  };

  // Initialiser la carte
  useEffect(() => {
    getCurrentLocation();
  }, []);

  // Nettoyer le tracking à la sortie
  useEffect(() => {
    return () => {
      locationService.cleanup();
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Carte */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={mapRegion}
        showsUserLocation={isTrackingLocation}
        showsMyLocationButton={true}
        showsCompass={true}
        showsScale={true}
        mapType="standard"
        onPress={() => closeStadiumDetails()}
      >
        {/* Marqueurs des stades */}
        {stadiums.map((stadium) => (
          <Marker
            key={stadium.id}
            coordinate={{
              latitude: stadium.location.latitude,
              longitude: stadium.location.longitude,
            }}
            title={stadium.name}
            description={`${stadium.city} - ${stadium.capacity} places`}
            onPress={() => handleStadiumPress(stadium)}
            pinColor={selectedStadium?.id === stadium.id ? can2025Colors.primary : can2025Colors.accent}
          >
            <View style={styles.markerContainer}>
              <Icon name="sports-soccer" size={30} color={can2025Colors.surface} />
            </View>
          </Marker>
        ))}

        {/* Position actuelle */}
        {currentLocation && (
          <Circle
            center={{
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
            }}
            radius={50}
            fillColor={can2025Colors.primary + '40'}
            strokeColor={can2025Colors.primary}
            strokeWidth={2}
          />
        )}

        {/* Itinéraire */}
        {showRoute && routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates.map(coord => ({
              latitude: coord.latitude,
              longitude: coord.longitude,
            }))}
            strokeColor={can2025Colors.primary}
            strokeWidth={4}
          />
        )}
      </MapView>

      {/* Contrôles */}
      <View style={styles.controlsContainer}>
        {/* Bouton de localisation */}
        <TouchableOpacity
          style={[styles.controlButton, isLoadingLocation && styles.controlButtonDisabled]}
          onPress={getCurrentLocation}
          disabled={isLoadingLocation}
        >
          {isLoadingLocation ? (
            <ActivityIndicator size="small" color={can2025Colors.surface} />
          ) : (
            <Icon name="my-location" size={24} color={can2025Colors.surface} />
          )}
        </TouchableOpacity>

        {/* Bouton de tracking */}
        <TouchableOpacity
          style={[
            styles.controlButton,
            isTrackingLocation ? styles.controlButtonActive : {},
            !currentLocation && styles.controlButtonDisabled,
          ]}
          onPress={isTrackingLocation ? stopLocationTracking : startLocationTracking}
          disabled={!currentLocation}
        >
          <Icon
            name={isTrackingLocation ? 'location-disabled' : 'location-searching'}
            size={24}
            color={can2025Colors.surface}
          />
        </TouchableOpacity>

        {/* Bouton de liste des stades */}
        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => navigation.navigate('StadiumDetails' as any)}
        >
          <Icon name="list" size={24} color={can2025Colors.surface} />
        </TouchableOpacity>
      </View>

      {/* Détails du stade sélectionné */}
      {selectedStadium && (
        <View style={styles.stadiumDetailsContainer}>
          <View style={styles.stadiumDetailsHeader}>
            <Text style={styles.stadiumName}>{selectedStadium.name}</Text>
            <Text style={styles.stadiumNameAr}>{selectedStadium.nameAr}</Text>
            <TouchableOpacity onPress={closeStadiumDetails} style={styles.closeButton}>
              <Icon name="close" size={24} color={can2025Colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.stadiumDetailsContent}>
            <Text style={styles.stadiumInfo}>
              📍 {selectedStadium.city}
            </Text>
            <Text style={styles.stadiumInfo}>
              🏟️ {selectedStadium.capacity.toLocaleString()} places
            </Text>
            <Text style={styles.stadiumInfo}>
              📞 {selectedStadium.contactInfo.phone}
            </Text>

            {showRoute && currentLocation && (
              <View style={styles.routeInfo}>
                <Text style={styles.routeTitle}>Itinéraire:</Text>
                <Text style={styles.routeDetails}>
                  Distance: {locationService.formatDistance(
                    locationService.calculateDistance(currentLocation, selectedStadium.location)
                  )}
                </Text>
                <TouchableOpacity
                  style={styles.directionsButton}
                  onPress={() => {
                    // Ouvrir l'application de navigation externe
                    const url = Platform.select({
                      ios: `maps://app?daddr=${selectedStadium.location.latitude},${selectedStadium.location.longitude}`,
                      android: `geo:${selectedStadium.location.latitude},${selectedStadium.location.longitude}?q=${selectedStadium.location.latitude},${selectedStadium.location.longitude}(${selectedStadium.name})`,
                    });
                    // Linking.openURL(url);
                  }}
                >
                  <Text style={styles.directionsButtonText}>Ouvrir dans Maps</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Légende */}
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendIcon, { backgroundColor: can2025Colors.primary }]} />
          <Text style={styles.legendText}>Stades CAN 2025</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendIcon, { backgroundColor: can2025Colors.accent }]} />
          <Text style={styles.legendText}>Stade sélectionné</Text>
        </View>
        {currentLocation && (
          <View style={styles.legendItem}>
            <View style={[styles.legendIcon, { backgroundColor: can2025Colors.primary + '40' }]} />
            <Text style={styles.legendText}>Votre position</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: can2025Colors.background,
  },
  map: {
    flex: 1,
  },
  controlsContainer: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: -100 }],
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: can2025Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  controlButtonDisabled: {
    backgroundColor: can2025Colors.textSecondary,
  },
  controlButtonActive: {
    backgroundColor: can2025Colors.accent,
  },
  markerContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: can2025Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: can2025Colors.surface,
  },
  stadiumDetailsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: can2025Colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  stadiumDetailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: can2025Colors.background,
  },
  stadiumName: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    flex: 1,
  },
  stadiumNameAr: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginTop: 2,
  },
  closeButton: {
    padding: 4,
  },
  stadiumDetailsContent: {
    padding: 16,
  },
  stadiumInfo: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
    marginBottom: 8,
  },
  routeInfo: {
    marginTop: 16,
    padding: 12,
    backgroundColor: can2025Colors.background,
    borderRadius: 8,
  },
  routeTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 8,
  },
  routeDetails: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginBottom: 12,
  },
  directionsButton: {
    backgroundColor: can2025Colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  directionsButtonText: {
    color: can2025Colors.surface,
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
  },
  legendContainer: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: can2025Colors.surface,
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
  },
});

export default MapScreen;
