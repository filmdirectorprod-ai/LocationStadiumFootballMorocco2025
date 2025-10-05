import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// Services
import { footballDataService } from '@/services/footballData';

// Constants
import { can2025Colors } from '@/constants/firebase';

// Types
import { MainTabParamList } from '@/types/navigation';
import { Match, Team, Stadium } from '@/types';

type MatchesScreenProps = BottomTabScreenProps<MainTabParamList, 'Matches'>;

interface MatchCardProps {
  match: Match;
  onPress: (match: Match) => void;
  userFavoriteTeams?: string[];
}

const MatchCard: React.FC<MatchCardProps> = ({ match, onPress, userFavoriteTeams = [] }) => {
  const isHomeFavorite = userFavoriteTeams.includes(match.homeTeam.id);
  const isAwayFavorite = userFavoriteTeams.includes(match.awayTeam.id);
  const isAnyFavorite = isHomeFavorite || isAwayFavorite;

  const getStatusColor = (status: Match['status']) => {
    switch (status) {
      case 'live':
        return can2025Colors.accent;
      case 'finished':
        return can2025Colors.success;
      case 'cancelled':
        return can2025Colors.error;
      default:
        return can2025Colors.primary;
    }
  };

  const getStatusText = (status: Match['status']) => {
    switch (status) {
      case 'live':
        return '🔴 EN DIRECT';
      case 'finished':
        return '✅ TERMINÉ';
      case 'cancelled':
        return '❌ ANNULÉ';
      case 'postponed':
        return '⏸️ REPORTÉ';
      default:
        return '⏰ PROGRAMMÉ';
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.matchCard,
        isAnyFavorite && styles.favoriteMatchCard,
      ]}
      onPress={() => onPress(match)}
    >
      {/* En-tête du match */}
      <View style={styles.matchHeader}>
        <View style={styles.matchInfo}>
          <Text style={styles.matchStage}>
            {match.stage === 'group' ? `Groupe ${match.group}` : match.stage.replace('_', ' ').toUpperCase()}
          </Text>
          <Text style={styles.matchStatus}>
            {getStatusText(match.status)}
          </Text>
        </View>
        <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(match.status) }]} />
      </View>

      {/* Équipes */}
      <View style={styles.teamsContainer}>
        <View style={styles.teamContainer}>
          <Text style={[styles.teamName, isHomeFavorite && styles.favoriteTeam]}>
            {match.homeTeam.name}
          </Text>
          <Text style={styles.teamFlag}>{match.homeTeam.flag}</Text>
          {match.score && (
            <Text style={[styles.teamScore, match.score.home > match.score.away && styles.winningScore]}>
              {match.score.home}
            </Text>
          )}
        </View>

        <View style={styles.versusContainer}>
          <Text style={styles.versusText}>VS</Text>
        </View>

        <View style={styles.teamContainer}>
          <Text style={[styles.teamName, isAwayFavorite && styles.favoriteTeam]}>
            {match.awayTeam.name}
          </Text>
          <Text style={styles.teamFlag}>{match.awayTeam.flag}</Text>
          {match.score && (
            <Text style={[styles.teamScore, match.score.away > match.score.home && styles.winningScore]}>
              {match.score.away}
            </Text>
          )}
        </View>
      </View>

      {/* Détails du match */}
      <View style={styles.matchDetails}>
        <View style={styles.detailItem}>
          <Icon name="event" size={16} color={can2025Colors.textSecondary} />
          <Text style={styles.detailText}>
            {new Date(match.date).toLocaleDateString('fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </Text>
        </View>

        <View style={styles.detailItem}>
          <Icon name="schedule" size={16} color={can2025Colors.textSecondary} />
          <Text style={styles.detailText}>{match.time}</Text>
        </View>

        <View style={styles.detailItem}>
          <Icon name="location-on" size={16} color={can2025Colors.textSecondary} />
          <Text style={styles.detailText}>
            {match.stadium.city} - {match.stadium.name}
          </Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.matchActions}>
        <TouchableOpacity style={styles.actionButton}>
          <Icon name="notifications" size={20} color={can2025Colors.primary} />
          <Text style={styles.actionText}>Rappel</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Icon name="analytics" size={20} color={can2025Colors.primary} />
          <Text style={styles.actionText}>Stats</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Icon name="share" size={20} color={can2025Colors.primary} />
          <Text style={styles.actionText}>Partager</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const MatchesScreen: React.FC<MatchesScreenProps> = ({ navigation }) => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [filteredMatches, setFilteredMatches] = useState<Match[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTeam, setSelectedTeam] = useState<string>('');
  const [selectedStadium, setSelectedStadium] = useState<string>('');
  const [selectedStage, setSelectedStage] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [userFavoriteTeams, setUserFavoriteTeams] = useState<string[]>([]);

  // Charger les données
  const loadMatches = async () => {
    try {
      setIsLoading(true);
      const matchesData = await footballDataService.getCAN2025Matches();
      setMatches(matchesData);
      setFilteredMatches(matchesData);
    } catch (error) {
      console.error('Erreur lors du chargement des matchs:', error);
      Alert.alert('Erreur', 'Impossible de charger les matchs.');
    } finally {
      setIsLoading(false);
    }
  };

  // Actualiser les données
  const refreshMatches = async () => {
    try {
      setIsRefreshing(true);
      await loadMatches();
    } catch (error) {
      console.error('Erreur lors de l\'actualisation:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Filtrer les matchs
  const filterMatches = () => {
    let filtered = matches;

    if (selectedDate) {
      filtered = filtered.filter(match => match.date === selectedDate);
    }

    if (selectedTeam) {
      filtered = filtered.filter(match =>
        match.homeTeam.id === selectedTeam || match.awayTeam.id === selectedTeam
      );
    }

    if (selectedStadium) {
      filtered = filtered.filter(match => match.stadium.id === selectedStadium);
    }

    if (selectedStage) {
      filtered = filtered.filter(match => match.stage === selectedStage);
    }

    setFilteredMatches(filtered);
  };

  // Appliquer les filtres
  useEffect(() => {
    filterMatches();
  }, [matches, selectedDate, selectedTeam, selectedStadium, selectedStage]);

  // Charger les données au montage
  useEffect(() => {
    loadMatches();
  }, []);

  // Données pour les filtres
  const [teams, setTeams] = useState<any[]>([]);
  const [stadiums, setStadiums] = useState<any[]>([]);

  // Charger les équipes et stades pour les filtres
  useEffect(() => {
    const loadFilterData = async () => {
      try {
        const teamsData = await footballDataService.getCAN2025Teams();
        setTeams(teamsData);

        // Créer la liste des stades uniques depuis les matchs
        const uniqueStadiums = Array.from(
          new Set(matches.map(match => match.stadium.id))
        ).map(stadiumId => {
          const match = matches.find(m => m.stadium.id === stadiumId);
          return {
            id: stadiumId,
            name: match?.stadium.name || 'Stade inconnu',
            city: match?.stadium.city || 'Ville inconnue',
          };
        });
        setStadiums(uniqueStadiums);
      } catch (error) {
        console.error('Erreur lors du chargement des données de filtres:', error);
      }
    };

    if (matches.length > 0) {
      loadFilterData();
    }
  }, [matches]);
  const stages = [
    { id: 'group', name: 'Phase de groupes', nameAr: 'دور المجموعات' },
    { id: 'round_of_16', name: 'Huitièmes de finale', nameAr: 'ثمن النهائي' },
    { id: 'quarter_final', name: 'Quarts de finale', nameAr: 'ربع النهائي' },
    { id: 'semi_final', name: 'Demi-finales', nameAr: 'نصف النهائي' },
    { id: 'final', name: 'Finale', nameAr: 'النهائي' },
  ];

  // Gérer le clic sur un match
  const handleMatchPress = (match: Match) => {
    navigation.navigate('MatchDetails' as any, { matchId: match.id });
  };

  // Rendu des matchs par date
  const renderMatchesByDate = () => {
    const groupedMatches = filteredMatches.reduce((groups, match) => {
      const date = match.date;
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(match);
      return groups;
    }, {} as Record<string, Match[]>);

    return Object.entries(groupedMatches).map(([date, dateMatches]) => (
      <View key={date} style={styles.dateGroup}>
        <Text style={styles.dateHeader}>
          {new Date(date).toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </Text>
        {dateMatches.map(match => (
          <MatchCard
            key={match.id}
            match={match}
            onPress={handleMatchPress}
            userFavoriteTeams={userFavoriteTeams}
          />
        ))}
      </View>
    ));
  };

  // Rendu du filtre de date
  const renderDateFilter = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateFilter}>
      <TouchableOpacity
        style={[styles.dateFilterChip, !selectedDate && styles.dateFilterChipActive]}
        onPress={() => setSelectedDate('')}
      >
        <Text style={[styles.dateFilterText, !selectedDate && styles.dateFilterTextActive]}>
          Tous les jours
        </Text>
      </TouchableOpacity>

      {Array.from(new Set(matches.map(m => m.date))).map(date => (
        <TouchableOpacity
          key={date}
          style={[styles.dateFilterChip, selectedDate === date && styles.dateFilterChipActive]}
          onPress={() => setSelectedDate(date)}
        >
          <Text style={[styles.dateFilterText, selectedDate === date && styles.dateFilterTextActive]}>
            {new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={can2025Colors.primary} />
        <Text style={styles.loadingText}>Chargement des matchs...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Matchs CAN 2025</Text>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Icon name="filter-list" size={24} color={can2025Colors.surface} />
        </TouchableOpacity>
      </View>

      {/* Filtres de date */}
      {renderDateFilter()}

      {/* Liste des matchs */}
      <FlatList
        data={filteredMatches}
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            onPress={handleMatchPress}
            userFavoriteTeams={userFavoriteTeams}
          />
        )}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshMatches}
            colors={[can2025Colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="sports-soccer" size={64} color={can2025Colors.textSecondary} />
            <Text style={styles.emptyText}>Aucun match trouvé</Text>
            <Text style={styles.emptySubtext}>
              Essayez de modifier vos filtres ou actualisez la page
            </Text>
            <TouchableOpacity style={styles.emptyButton} onPress={loadMatches}>
              <Text style={styles.emptyButtonText}>Actualiser</Text>
            </TouchableOpacity>
          </View>
        }
        contentContainerStyle={filteredMatches.length === 0 ? styles.emptyListContainer : {}}
      />

      {/* Modal des filtres */}
      <Modal
        visible={showFilters}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filtres</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Icon name="close" size={24} color={can2025Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.filtersContainer}>
              {/* Filtre par équipe */}
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Équipe</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <TouchableOpacity
                    style={[styles.filterChip, !selectedTeam && styles.filterChipActive]}
                    onPress={() => setSelectedTeam('')}
                  >
                    <Text style={[styles.filterChipText, !selectedTeam && styles.filterChipTextActive]}>
                      Toutes les équipes
                    </Text>
                  </TouchableOpacity>
                  {teams.map(team => (
                    <TouchableOpacity
                      key={team.id}
                      style={[styles.filterChip, selectedTeam === team.id && styles.filterChipActive]}
                      onPress={() => setSelectedTeam(team.id)}
                    >
                      <Text style={[styles.filterChipText, selectedTeam === team.id && styles.filterChipTextActive]}>
                        {team.flag} {team.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Filtre par stade */}
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Stade</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <TouchableOpacity
                    style={[styles.filterChip, !selectedStadium && styles.filterChipActive]}
                    onPress={() => setSelectedStadium('')}
                  >
                    <Text style={[styles.filterChipText, !selectedStadium && styles.filterChipTextActive]}>
                      Tous les stades
                    </Text>
                  </TouchableOpacity>
                  {stadiums.map(stadium => (
                    <TouchableOpacity
                      key={stadium.id}
                      style={[styles.filterChip, selectedStadium === stadium.id && styles.filterChipActive]}
                      onPress={() => setSelectedStadium(stadium.id)}
                    >
                      <Text style={[styles.filterChipText, selectedStadium === stadium.id && styles.filterChipTextActive]}>
                        {stadium.city}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Filtre par phase */}
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Phase</Text>
                <View style={styles.stageButtons}>
                  <TouchableOpacity
                    style={[styles.stageButton, !selectedStage && styles.stageButtonActive]}
                    onPress={() => setSelectedStage('')}
                  >
                    <Text style={[styles.stageButtonText, !selectedStage && styles.stageButtonTextActive]}>
                      Toutes les phases
                    </Text>
                  </TouchableOpacity>
                  {stages.map(stage => (
                    <TouchableOpacity
                      key={stage.id}
                      style={[styles.stageButton, selectedStage === stage.id && styles.stageButtonActive]}
                      onPress={() => setSelectedStage(stage.id)}
                    >
                      <Text style={[styles.stageButtonText, selectedStage === stage.id && styles.stageButtonTextActive]}>
                        {stage.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={() => {
                  setSelectedTeam('');
                  setSelectedStadium('');
                  setSelectedStage('');
                }}
              >
                <Text style={styles.resetButtonText}>Réinitialiser</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyButton}
                onPress={() => setShowFilters(false)}
              >
                <Text style={styles.applyButtonText}>Appliquer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: can2025Colors.primary,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.surface,
  },
  filterButton: {
    padding: 8,
  },
  dateFilter: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: can2025Colors.surface,
  },
  dateFilterChip: {
    backgroundColor: can2025Colors.background,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: can2025Colors.textSecondary,
  },
  dateFilterChipActive: {
    backgroundColor: can2025Colors.primary,
    borderColor: can2025Colors.primary,
  },
  dateFilterText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.text,
  },
  dateFilterTextActive: {
    color: can2025Colors.surface,
  },
  matchCard: {
    backgroundColor: can2025Colors.surface,
    marginHorizontal: 20,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  favoriteMatchCard: {
    borderLeftWidth: 4,
    borderLeftColor: can2025Colors.accent,
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  matchInfo: {
    flex: 1,
  },
  matchStage: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.textSecondary,
    textTransform: 'uppercase',
  },
  matchStatus: {
    fontSize: 12,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.primary,
    marginTop: 2,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  teamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  teamContainer: {
    flex: 1,
    alignItems: 'center',
  },
  teamName: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    textAlign: 'center',
  },
  favoriteTeam: {
    color: can2025Colors.accent,
  },
  teamFlag: {
    fontSize: 24,
    marginTop: 4,
  },
  teamScore: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginTop: 4,
  },
  winningScore: {
    color: can2025Colors.success,
  },
  versusContainer: {
    paddingHorizontal: 16,
  },
  versusText: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.textSecondary,
  },
  matchDetails: {
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginLeft: 8,
  },
  matchActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: can2025Colors.background,
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  actionText: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.primary,
    marginLeft: 4,
  },
  dateGroup: {
    marginBottom: 24,
  },
  dateHeader: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    marginTop: 100,
  },
  emptyText: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyButton: {
    backgroundColor: can2025Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  emptyButtonText: {
    color: can2025Colors.surface,
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
  emptyListContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: can2025Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: can2025Colors.background,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
  },
  filtersContainer: {
    padding: 20,
  },
  filterGroup: {
    marginBottom: 24,
  },
  filterLabel: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 12,
  },
  filterChip: {
    backgroundColor: can2025Colors.background,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: can2025Colors.textSecondary,
  },
  filterChipActive: {
    backgroundColor: can2025Colors.primary,
    borderColor: can2025Colors.primary,
  },
  filterChipText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.text,
  },
  filterChipTextActive: {
    color: can2025Colors.surface,
  },
  stageButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  stageButton: {
    backgroundColor: can2025Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: can2025Colors.textSecondary,
  },
  stageButtonActive: {
    backgroundColor: can2025Colors.primary,
    borderColor: can2025Colors.primary,
  },
  stageButtonText: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.text,
  },
  stageButtonTextActive: {
    color: can2025Colors.surface,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: can2025Colors.background,
  },
  resetButton: {
    flex: 1,
    marginRight: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: can2025Colors.textSecondary,
  },
  resetButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.text,
  },
  applyButton: {
    flex: 1,
    marginLeft: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: can2025Colors.primary,
  },
  applyButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.surface,
  },
});

export default MatchesScreen;
