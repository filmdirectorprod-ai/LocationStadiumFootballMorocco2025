import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { can2025Colors } from '@/constants/firebase';
import { MatchStackParamList } from '@/types/navigation';
import { Match } from '@/types';
import { footballDataService } from '@/services/footballData';
import { transportService } from '@/services/transport';
import { tourismService } from '@/services/tourism';

type MatchDetailsScreenNavigationProp = StackNavigationProp<MatchStackParamList, 'MatchDetails'>;
type MatchDetailsScreenRouteProp = RouteProp<MatchStackParamList, 'MatchDetails'>;

interface Props {
  navigation: MatchDetailsScreenNavigationProp;
  route: MatchDetailsScreenRouteProp;
}

const { width } = Dimensions.get('window');

const MatchDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { matchId } = route.params;
  const [match, setMatch] = useState<Match | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'transport' | 'tourism'>('details');

  // Charger les détails du match
  const loadMatchDetails = async () => {
    try {
      setIsLoading(true);
      const matches = await footballDataService.getCAN2025Matches();
      const matchDetails = matches.find(m => m.id === matchId);

      if (matchDetails) {
        setMatch(matchDetails);
      } else {
        Alert.alert('Erreur', 'Match non trouvé');
        navigation.goBack();
      }
    } catch (error) {
      console.error('Erreur lors du chargement du match:', error);
      Alert.alert('Erreur', 'Impossible de charger les détails du match');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMatchDetails();
  }, [matchId]);

  // Partager le match
  const shareMatch = async () => {
    if (!match) return;

    try {
      const result = await Share.share({
        message: `CAN 2025 - ${match.homeTeam.name} vs ${match.awayTeam.name}\n📅 ${match.date} à ${match.time}\n🏟️ ${match.stadium.name}, ${match.stadium.city}\n\nSuivez le match sur The Location Stadium Football Morocco 2025 !`,
        title: `Match CAN 2025 : ${match.homeTeam.name} vs ${match.awayTeam.name}`,
      });
    } catch (error) {
      console.error('Erreur lors du partage:', error);
    }
  };

  // Créer un rappel pour le match
  const createReminder = () => {
    if (!match) return;

    Alert.alert(
      'Rappel de match',
      `Voulez-vous créer un rappel pour ${match.homeTeam.name} vs ${match.awayTeam.name} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Créer', onPress: () => Alert.alert('Succès', 'Rappel créé avec succès !') },
      ]
    );
  };

  // Obtenir les stations de transport près du stade
  const getTransportStations = () => {
    if (!match) return [];
    return transportService.getStationsNearStadium(match.stadium.id);
  };

  // Obtenir les hôtels près du stade
  const getNearbyHotels = () => {
    if (!match) return [];
    return tourismService.getHotelsNearStadium(match.stadium.id, 3);
  };

  // Obtenir les restaurants près du stade
  const getNearbyRestaurants = () => {
    if (!match) return [];
    return tourismService.getRestaurantsNearStadium(match.stadium.id, 2);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={can2025Colors.primary} />
        <Text style={styles.loadingText}>Chargement du match...</Text>
      </View>
    );
  }

  if (!match) {
    return (
      <View style={styles.errorContainer}>
        <Icon name="error-outline" size={64} color={can2025Colors.error} />
        <Text style={styles.errorText}>Match non trouvé</Text>
        <TouchableOpacity style={styles.errorButton} onPress={() => navigation.goBack()}>
          <Text style={styles.errorButtonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* En-tête du match */}
      <View style={styles.matchHeader}>
        <View style={styles.matchInfo}>
          <Text style={styles.matchStage}>
            {match.stage === 'group' ? `Groupe ${match.group}` : match.stage.replace('_', ' ').toUpperCase()}
          </Text>
          <Text style={styles.matchStatus}>
            {match.status === 'scheduled' ? '⏰ PROGRAMMÉ' :
             match.status === 'live' ? '🔴 EN DIRECT' :
             match.status === 'finished' ? '✅ TERMINÉ' : '❌ ANNULÉ'}
          </Text>
        </View>

        <View style={styles.matchActions}>
          <TouchableOpacity style={styles.actionButton} onPress={createReminder}>
            <Icon name="notifications" size={20} color={can2025Colors.surface} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={shareMatch}>
            <Icon name="share" size={20} color={can2025Colors.surface} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Équipes */}
      <View style={styles.teamsSection}>
        <View style={styles.teamCard}>
          <Text style={styles.teamFlag}>{match.homeTeam.flag}</Text>
          <Text style={styles.teamName}>{match.homeTeam.name}</Text>
          {match.score && (
            <Text style={[styles.teamScore, match.score.home > (match.score.away || 0) && styles.winningScore]}>
              {match.score.home}
            </Text>
          )}
        </View>

        <View style={styles.versusContainer}>
          <Text style={styles.versusText}>VS</Text>
        </View>

        <View style={styles.teamCard}>
          <Text style={styles.teamFlag}>{match.awayTeam.flag}</Text>
          <Text style={styles.teamName}>{match.awayTeam.name}</Text>
          {match.score && (
            <Text style={[styles.teamScore, (match.score.away || 0) > match.score.home && styles.winningScore]}>
              {match.score.away}
            </Text>
          )}
        </View>
      </View>

      {/* Informations du match */}
      <View style={styles.infoSection}>
        <View style={styles.infoItem}>
          <Icon name="event" size={20} color={can2025Colors.primary} />
          <Text style={styles.infoText}>
            {new Date(match.date).toLocaleDateString('fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Icon name="schedule" size={20} color={can2025Colors.primary} />
          <Text style={styles.infoText}>{match.time}</Text>
        </View>

        <View style={styles.infoItem}>
          <Icon name="location-on" size={20} color={can2025Colors.primary} />
          <Text style={styles.infoText}>
            {match.stadium.name}, {match.stadium.city}
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Icon name="people" size={20} color={can2025Colors.primary} />
          <Text style={styles.infoText}>
            Capacité: {match.stadium.capacity.toLocaleString()} spectateurs
          </Text>
        </View>
      </View>

      {/* Onglets */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'details' && styles.activeTab]}
          onPress={() => setActiveTab('details')}
        >
          <Text style={[styles.tabText, activeTab === 'details' && styles.activeTabText]}>
            Détails
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'transport' && styles.activeTab]}
          onPress={() => setActiveTab('transport')}
        >
          <Text style={[styles.tabText, activeTab === 'transport' && styles.activeTabText]}>
            Transport
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'tourism' && styles.activeTab]}
          onPress={() => setActiveTab('tourism')}
        >
          <Text style={[styles.tabText, activeTab === 'tourism' && styles.activeTabText]}>
            Tourisme
          </Text>
        </TouchableOpacity>
      </View>

      {/* Contenu des onglets */}
      {activeTab === 'details' && (
        <View style={styles.tabContent}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📊 Informations du stade</Text>

            <View style={styles.stadiumInfo}>
              <Text style={styles.stadiumName}>{match.stadium.name}</Text>
              <Text style={styles.stadiumNameAr}>{match.stadium.nameAr}</Text>

              <View style={styles.stadiumDetails}>
                <Text style={styles.stadiumDetail}>🏙️ Ville: {match.stadium.city}</Text>
                <Text style={styles.stadiumDetail}>👥 Capacité: {match.stadium.capacity.toLocaleString()}</Text>
                <Text style={styles.stadiumDetail}>📍 Adresse: {match.stadium.address}</Text>

                {match.stadium.parking && (
                  <Text style={styles.stadiumDetail}>🅿️ Parking disponible</Text>
                )}

                {match.stadium.publicTransport && (
                  <Text style={styles.stadiumDetail}>🚌 Transport public accessible</Text>
                )}

                {match.stadium.accessibility && (
                  <Text style={styles.stadiumDetail}>♿ Accessible aux PMR</Text>
                )}
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏆 Informations sur les équipes</Text>

            <View style={styles.teamInfo}>
              <View style={styles.teamDetail}>
                <Text style={styles.teamDetailTitle}>{match.homeTeam.name}</Text>
                <Text style={styles.teamDetailText}>Code: {match.homeTeam.code}</Text>
                {match.homeTeam.group && (
                  <Text style={styles.teamDetailText}>Groupe: {match.homeTeam.group}</Text>
                )}
              </View>

              <View style={styles.teamDetail}>
                <Text style={styles.teamDetailTitle}>{match.awayTeam.name}</Text>
                <Text style={styles.teamDetailText}>Code: {match.awayTeam.code}</Text>
                {match.awayTeam.group && (
                  <Text style={styles.teamDetailText}>Groupe: {match.awayTeam.group}</Text>
                )}
              </View>
            </View>
          </View>
        </View>
      )}

      {activeTab === 'transport' && (
        <View style={styles.tabContent}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🚌 Transport vers le stade</Text>

            {getTransportStations().map((station) => (
              <View key={station.id} style={styles.transportCard}>
                <View style={styles.transportHeader}>
                  <Icon
                    name={station.type === 'tram' ? 'tram' : station.type === 'bus' ? 'directions-bus' : 'train'}
                    size={24}
                    color={can2025Colors.primary}
                  />
                  <Text style={styles.transportName}>{station.name}</Text>
                  <Text style={styles.transportNameAr}>{station.nameAr}</Text>
                </View>

                <Text style={styles.transportLines}>
                  Lignes: {station.lines.join(', ')}
                </Text>

                {station.schedule && (
                  <View style={styles.scheduleContainer}>
                    <Text style={styles.scheduleTitle}>Prochains passages:</Text>
                    <Text style={styles.scheduleText}>
                      {Object.entries(station.schedule).slice(0, 2).map(([line, times]) =>
                        `${line}: ${times.slice(0, 3).join(', ')}`
                      ).join('\n')}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🚆 Gares ONCF proches</Text>

            {transportService.getONCFStationsNearStadiums()
              .filter(station => station.stadiumId === match.stadium.id)
              .map((station) => (
                <View key={station.stationName} style={styles.oncfCard}>
                  <Text style={styles.oncfName}>{station.stationName}</Text>
                  <Text style={styles.oncfNameAr}>{station.stationNameAr}</Text>
                  <Text style={styles.oncfDistance}>📍 {station.distance}km du stade</Text>
                  <Text style={styles.oncfTrains}>Trains: {station.trains.join(', ')}</Text>
                </View>
              ))}
          </View>
        </View>
      )}

      {activeTab === 'tourism' && (
        <View style={styles.tabContent}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏨 Hôtels proches</Text>

            {getNearbyHotels().map((hotel) => (
              <TouchableOpacity key={hotel.id} style={styles.hotelCard}>
                <View style={styles.hotelHeader}>
                  <Text style={styles.hotelName}>{hotel.name}</Text>
                  <View style={styles.hotelStars}>
                    {Array.from({ length: hotel.stars }).map((_, index) => (
                      <Icon key={index} name="star" size={16} color={can2025Colors.warning} />
                    ))}
                  </View>
                </View>

                <Text style={styles.hotelDistance}>📍 {hotel.distanceToStadium}km du stade</Text>

                <View style={styles.hotelPriceRange}>
                  <Text style={styles.hotelPriceText}>
                    {hotel.priceRange === 'luxury' ? '💰💰💰 Luxe' :
                     hotel.priceRange === 'moderate' ? '💰💰 Moyen' : '💰 Économique'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🍽️ Restaurants proches</Text>

            {getNearbyRestaurants().map((restaurant) => (
              <TouchableOpacity key={restaurant.id} style={styles.restaurantCard}>
                <Text style={styles.restaurantName}>{restaurant.name}</Text>
                <Text style={styles.restaurantNameAr}>{restaurant.nameAr}</Text>

                <Text style={styles.restaurantCuisine}>
                  Cuisine: {restaurant.cuisine.join(', ')}
                </Text>

                <Text style={styles.restaurantDistance}>📍 {restaurant.distanceToStadium}km du stade</Text>

                <View style={styles.restaurantPriceRange}>
                  <Text style={styles.restaurantPriceText}>
                    {restaurant.priceRange === 'expensive' ? '💰💰💰' :
                     restaurant.priceRange === 'moderate' ? '💰💰' : '💰'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Bouton d'action principal */}
      <View style={styles.mainActionContainer}>
        <TouchableOpacity
          style={styles.mainActionButton}
          onPress={() => Alert.alert('Info', 'Fonctionnalité d\'itinéraire bientôt disponible')}
        >
          <Icon name="directions" size={24} color={can2025Colors.surface} />
          <Text style={styles.mainActionText}>Voir l'itinéraire</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: can2025Colors.background,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: can2025Colors.background,
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginTop: 16,
    textAlign: 'center',
  },
  errorButton: {
    backgroundColor: can2025Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  errorButtonText: {
    color: can2025Colors.surface,
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
  matchHeader: {
    backgroundColor: can2025Colors.primary,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  matchInfo: {
    flex: 1,
  },
  matchStage: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.surface,
    opacity: 0.8,
    textTransform: 'uppercase',
  },
  matchStatus: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.surface,
    marginTop: 4,
  },
  matchActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  teamsSection: {
    backgroundColor: can2025Colors.surface,
    margin: 16,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  teamCard: {
    flex: 1,
    alignItems: 'center',
  },
  teamFlag: {
    fontSize: 32,
    marginBottom: 8,
  },
  teamName: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    textAlign: 'center',
  },
  teamScore: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginTop: 8,
  },
  winningScore: {
    color: can2025Colors.success,
  },
  versusContainer: {
    paddingHorizontal: 20,
  },
  versusText: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.accent,
  },
  infoSection: {
    backgroundColor: can2025Colors.surface,
    margin: 16,
    marginTop: 0,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
    marginLeft: 12,
    flex: 1,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: can2025Colors.surface,
    margin: 16,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: can2025Colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.text,
  },
  activeTabText: {
    color: can2025Colors.surface,
  },
  tabContent: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 16,
  },
  stadiumInfo: {
    backgroundColor: can2025Colors.background,
    borderRadius: 12,
    padding: 16,
  },
  stadiumName: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 4,
  },
  stadiumNameAr: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginBottom: 12,
  },
  stadiumDetails: {
    marginTop: 8,
  },
  stadiumDetail: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
    marginBottom: 4,
  },
  teamInfo: {
    backgroundColor: can2025Colors.background,
    borderRadius: 12,
    padding: 16,
  },
  teamDetail: {
    marginBottom: 16,
  },
  teamDetailTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 4,
  },
  teamDetailText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
  },
  transportCard: {
    backgroundColor: can2025Colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  transportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  transportName: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginLeft: 8,
    flex: 1,
  },
  transportNameAr: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginTop: 2,
  },
  transportLines: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.primary,
    marginBottom: 8,
  },
  scheduleContainer: {
    marginTop: 8,
  },
  scheduleTitle: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 4,
  },
  scheduleText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
  },
  oncfCard: {
    backgroundColor: can2025Colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  oncfName: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 4,
  },
  oncfNameAr: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginBottom: 8,
  },
  oncfDistance: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
    marginBottom: 4,
  },
  oncfTrains: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.secondary,
  },
  hotelCard: {
    backgroundColor: can2025Colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  hotelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  hotelName: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    flex: 1,
  },
  hotelStars: {
    flexDirection: 'row',
  },
  hotelDistance: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginBottom: 8,
  },
  hotelPriceRange: {
    alignItems: 'flex-end',
  },
  hotelPriceText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.primary,
  },
  restaurantCard: {
    backgroundColor: can2025Colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  restaurantName: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 4,
  },
  restaurantNameAr: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginBottom: 8,
  },
  restaurantCuisine: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
    marginBottom: 4,
  },
  restaurantDistance: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginBottom: 8,
  },
  restaurantPriceRange: {
    alignItems: 'flex-end',
  },
  restaurantPriceText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.accent,
  },
  mainActionContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  mainActionButton: {
    backgroundColor: can2025Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainActionText: {
    color: can2025Colors.surface,
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    marginLeft: 8,
  },
});

export default MatchDetailsScreen;