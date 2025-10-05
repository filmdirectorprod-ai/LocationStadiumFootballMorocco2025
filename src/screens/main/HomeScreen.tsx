import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Dimensions,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { can2025Colors, appConfig } from '@/constants/firebase';
import { MainTabParamList } from '@/types/navigation';
import { Match } from '@/types';
import { footballDataService } from '@/services/footballData';
import { tourismService } from '@/services/tourism';
import { AnimatedCard, AnimatedText, AnimatedButton, AnimatedLoader } from '@/components/AnimatedComponents';

type HomeScreenProps = BottomTabScreenProps<MainTabParamList, 'Home'>;

const { width } = Dimensions.get('window');

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [nextMatches, setNextMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Charger les prochains matchs
  const loadNextMatches = async () => {
    try {
      setIsLoading(true);
      const matches = await footballDataService.getCAN2025Matches();

      // Filtrer les matchs à venir et prendre les 3 prochains
      const today = new Date().toISOString().split('T')[0];
      const upcomingMatches = matches
        .filter(match => match.date >= today && match.status === 'scheduled')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 3);

      setNextMatches(upcomingMatches);
    } catch (error) {
      console.error('Erreur lors du chargement des matchs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Actualiser les données
  const onRefresh = async () => {
    setRefreshing(true);
    await loadNextMatches();
    setRefreshing(false);
  };

  useEffect(() => {
    loadNextMatches();
  }, []);

  // Formater la date du match
  const formatMatchDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Aujourd\'hui';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Demain';
    } else {
      return date.toLocaleDateString('fr-MA', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      });
    }
  };

  // Récupérer les hôtels populaires près des stades
  const popularHotels = tourismService.getAllHotels()
    .filter(hotel => hotel.rating >= 4.5)
    .slice(0, 2);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.logoContainer}>
            <Icon name="sports-soccer" size={40} color={can2025Colors.primary} />
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.mainTitle}>{appConfig.name}</Text>
            <Text style={styles.subtitle}>Coupe d'Afrique des Nations 2025</Text>
            <Text style={styles.location}>🇲🇦 Maroc</Text>
          </View>
        </View>
      </View>

      {/* Section des prochains matchs */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🏆 Prochains Matchs</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Matches')}>
            <Text style={styles.seeAllText}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <AnimatedLoader size="medium" />
            <AnimatedText text="Chargement des matchs..." style={styles.loadingText} delay={200} />
          </View>
        ) : nextMatches.length > 0 ? (
          nextMatches.map((match, index) => (
            <AnimatedCard
              key={match.id}
              style={styles.matchCard}
              onPress={() => navigation.navigate('Matches')}
              delay={index * 150}
            >
              <View style={styles.matchDateContainer}>
                <Text style={styles.matchDate}>{formatMatchDate(match.date)}</Text>
                <Text style={styles.matchTime}>{match.time}</Text>
              </View>

              <View style={styles.matchTeamsContainer}>
                <View style={styles.teamContainer}>
                  <Text style={styles.teamName}>{match.homeTeam.name}</Text>
                  <Text style={styles.teamFlag}>{match.homeTeam.flag}</Text>
                </View>

                <View style={styles.vsContainer}>
                  <Text style={styles.vsText}>VS</Text>
                </View>

                <View style={styles.teamContainer}>
                  <Text style={styles.teamName}>{match.awayTeam.name}</Text>
                  <Text style={styles.teamFlag}>{match.awayTeam.flag}</Text>
                </View>
              </View>

              <View style={styles.matchInfo}>
                <Text style={styles.stadiumText}>{match.stadium.name}</Text>
                <Text style={styles.cityText}>{match.stadium.city}</Text>
              </View>
            </AnimatedCard>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Icon name="event-note" size={60} color={can2025Colors.textSecondary} />
            <Text style={styles.emptyText}>Aucun match programmé</Text>
            <Text style={styles.emptySubtext}>Les matchs apparaîtront bientôt</Text>
          </View>
        )}
      </View>

      {/* Section des services rapides */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚡ Accès Rapide</Text>

        <View style={styles.quickActionsContainer}>
          <AnimatedCard
            style={styles.quickActionCard}
            onPress={() => navigation.navigate('Map')}
            delay={200}
          >
            <Icon name="map" size={30} color={can2025Colors.primary} />
            <AnimatedText text="Carte des Stades" style={styles.quickActionTitle} delay={300} />
            <AnimatedText text="Localisation GPS" style={styles.quickActionSubtitle} delay={400} />
          </AnimatedCard>

          <AnimatedCard
            style={styles.quickActionCard}
            onPress={() => navigation.navigate('Map')}
            delay={300}
          >
            <Icon name="hotel" size={30} color={can2025Colors.accent} />
            <AnimatedText text="Hébergement" style={styles.quickActionTitle} delay={400} />
            <AnimatedText text="Hôtels & Restaurants" style={styles.quickActionSubtitle} delay={500} />
          </AnimatedCard>

          <AnimatedCard
            style={styles.quickActionCard}
            onPress={() => navigation.navigate('Map')}
            delay={400}
          >
            <Icon name="directions-bus" size={30} color={can2025Colors.secondary} />
            <AnimatedText text="Transport" style={styles.quickActionTitle} delay={500} />
            <AnimatedText text="Bus, Tram, Train" style={styles.quickActionSubtitle} delay={600} />
          </AnimatedCard>

          <AnimatedCard
            style={styles.quickActionCard}
            onPress={() => navigation.navigate('Predictions')}
            delay={500}
          >
            <Icon name="emoji-events" size={30} color={can2025Colors.warning} />
            <AnimatedText text="Pronostics" style={styles.quickActionTitle} delay={600} />
            <AnimatedText text="Gagnez des points" style={styles.quickActionSubtitle} delay={700} />
          </AnimatedCard>
        </View>
      </View>

      {/* Section des hôtels recommandés */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🏨 Hôtels Recommandés</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Map')}>
            <Text style={styles.seeAllText}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hotelsContainer}
        >
          {popularHotels.map((hotel, index) => (
            <AnimatedCard
              key={hotel.id}
              style={styles.hotelCard}
              onPress={() => navigation.navigate('Map')}
              delay={600 + (index * 100)}
            >
              <View style={styles.hotelImagePlaceholder}>
                <Icon name="hotel" size={40} color={can2025Colors.primary} />
              </View>

              <View style={styles.hotelInfo}>
                <Text style={styles.hotelName}>{hotel.name}</Text>
                <View style={styles.hotelRating}>
                  <Icon name="star" size={16} color={can2025Colors.warning} />
                  <Text style={styles.hotelRatingText}>{hotel.rating}</Text>
                </View>

                <Text style={styles.hotelDistance}>
                  📍 {hotel.distanceToStadium}km du stade
                </Text>

                <View style={styles.hotelPriceContainer}>
                  <Text style={styles.hotelPriceRange}>
                    {hotel.priceRange === 'luxury' ? '💰💰💰' :
                     hotel.priceRange === 'moderate' ? '💰💰' : '💰'}
                  </Text>
                </View>
              </View>
            </AnimatedCard>
          ))}
        </ScrollView>
      </View>

      {/* Footer avec informations */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Application officielle pour la CAN 2025 au Maroc
        </Text>
        <Text style={styles.footerSubtext}>
          Version {appConfig.version} • © 2025 Location Stadium
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: can2025Colors.background,
  },
  header: {
    backgroundColor: can2025Colors.surface,
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: can2025Colors.background,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: can2025Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  titleContainer: {
    flex: 1,
  },
  mainTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.primary,
    marginBottom: 2,
  },
  location: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
  },
  seeAllText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.primary,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginTop: 16,
  },
  matchCard: {
    backgroundColor: can2025Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  matchDateContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  matchDate: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.primary,
  },
  matchTime: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.textSecondary,
  },
  matchTeamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  teamContainer: {
    flex: 1,
    alignItems: 'center',
  },
  teamName: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    textAlign: 'center',
  },
  teamFlag: {
    fontSize: 24,
    marginTop: 4,
  },
  vsContainer: {
    paddingHorizontal: 16,
  },
  vsText: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.accent,
  },
  matchInfo: {
    alignItems: 'center',
  },
  stadiumText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.text,
  },
  cityText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.textSecondary,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginTop: 8,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: (width - 32 - 16) / 2, // 2 colonnes avec espacement
    backgroundColor: can2025Colors.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quickActionTitle: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginTop: 8,
    textAlign: 'center',
  },
  quickActionSubtitle: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  hotelsContainer: {
    paddingHorizontal: 4,
  },
  hotelCard: {
    width: 200,
    backgroundColor: can2025Colors.surface,
    borderRadius: 12,
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  hotelImagePlaceholder: {
    height: 120,
    backgroundColor: can2025Colors.background,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hotelInfo: {
    padding: 12,
  },
  hotelName: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 4,
  },
  hotelRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  hotelRatingText: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.text,
    marginLeft: 4,
  },
  hotelDistance: {
    fontSize: 11,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginBottom: 4,
  },
  hotelPriceContainer: {
    alignItems: 'flex-end',
  },
  hotelPriceRange: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
  },
  footer: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: can2025Colors.surface,
  },
  footerText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 10,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    textAlign: 'center',
  },
});

export default HomeScreen;