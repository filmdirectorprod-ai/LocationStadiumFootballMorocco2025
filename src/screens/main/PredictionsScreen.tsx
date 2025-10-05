import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// Services
import { footballDataService } from '@/services/footballData';
import { firebaseService } from '@/services/firebase';

// Constants
import { can2025Colors, predictionConfig } from '@/constants/firebase';

// Types
import { MainTabParamList } from '@/types/navigation';
import { Match, Prediction, UserStats } from '@/types';

type PredictionsScreenProps = BottomTabScreenProps<MainTabParamList, 'Predictions'>;

interface PredictionCardProps {
  match: Match;
  userPrediction?: Prediction;
  onPredict: (match: Match) => void;
  isLive?: boolean;
  isFinished?: boolean;
}

const PredictionCard: React.FC<PredictionCardProps> = ({
  match,
  userPrediction,
  onPredict,
  isLive = false,
  isFinished = false
}) => {
  const getMatchStatus = () => {
    if (isFinished) return 'Terminé';
    if (isLive) return 'En direct';
    return 'À venir';
  };

  const getStatusColor = () => {
    if (isFinished) return can2025Colors.success;
    if (isLive) return can2025Colors.accent;
    return can2025Colors.primary;
  };

  const getPredictionAccuracy = () => {
    if (!userPrediction || !match.score) return null;

    if (userPrediction.homeScore === match.score.home && userPrediction.awayScore === match.score.away) {
      return { text: 'Score exact', color: can2025Colors.success, points: 3 };
    } else if (
      (userPrediction.homeScore > userPrediction.awayScore && match.score.home > match.score.away) ||
      (userPrediction.homeScore < userPrediction.awayScore && match.score.home < match.score.away) ||
      (userPrediction.homeScore === userPrediction.awayScore && match.score.home === match.score.away)
    ) {
      return { text: 'Résultat correct', color: can2025Colors.warning, points: 1 };
    } else {
      return { text: 'Résultat incorrect', color: can2025Colors.error, points: 0 };
    }
  };

  const accuracy = getPredictionAccuracy();

  return (
    <View style={styles.predictionCard}>
      {/* En-tête du match */}
      <View style={styles.matchHeader}>
        <View style={styles.matchInfo}>
          <Text style={styles.matchStage}>
            {match.stage === 'group' ? `Groupe ${match.group}` : match.stage.replace('_', ' ').toUpperCase()}
          </Text>
          <Text style={[styles.matchStatus, { color: getStatusColor() }]}>
            {getMatchStatus()}
          </Text>
        </View>
        <View style={styles.matchDateTime}>
          <Text style={styles.matchDate}>
            {new Date(match.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
          </Text>
          <Text style={styles.matchTime}>{match.time}</Text>
        </View>
      </View>

      {/* Équipes et scores */}
      <View style={styles.teamsContainer}>
        <View style={styles.teamInfo}>
          <Text style={styles.teamFlag}>{match.homeTeam.flag}</Text>
          <Text style={styles.teamName}>{match.homeTeam.name}</Text>
          {match.score && <Text style={styles.actualScore}>{match.score.home}</Text>}
        </View>

        <View style={styles.scoreContainer}>
          {userPrediction ? (
            <View style={styles.predictionDisplay}>
              <Text style={styles.predictionScore}>{userPrediction.homeScore}</Text>
              <Text style={styles.scoreSeparator}>-</Text>
              <Text style={styles.predictionScore}>{userPrediction.awayScore}</Text>
            </View>
          ) : (
            <Text style={styles.noPrediction}>?</Text>
          )}
        </View>

        <View style={styles.teamInfo}>
          <Text style={styles.teamFlag}>{match.awayTeam.flag}</Text>
          <Text style={styles.teamName}>{match.awayTeam.name}</Text>
          {match.score && <Text style={styles.actualScore}>{match.score.away}</Text>}
        </View>
      </View>

      {/* Résultat du pronostic */}
      {accuracy && (
        <View style={styles.predictionResult}>
          <Text style={[styles.accuracyText, { color: accuracy.color }]}>
            {accuracy.text} • {accuracy.points} point{accuracy.points > 1 ? 's' : ''}
          </Text>
        </View>
      )}

      {/* Action */}
      {!isFinished && !isLive && (
        <TouchableOpacity
          style={styles.predictButton}
          onPress={() => onPredict(match)}
        >
          <Icon name="analytics" size={16} color={can2025Colors.surface} />
          <Text style={styles.predictButtonText}>
            {userPrediction ? 'Modifier le pronostic' : 'Faire un pronostic'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const PredictionsScreen: React.FC<PredictionsScreenProps> = ({ navigation }) => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [userPredictions, setUserPredictions] = useState<Prediction[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<UserStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [prediction, setPrediction] = useState({ homeScore: 0, awayScore: 0 });
  const [showPredictionModal, setShowPredictionModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'my_predictions' | 'leaderboard' | 'upcoming'>('my_predictions');

  // Charger les données
  const loadData = async () => {
    try {
      setIsLoading(true);

      // Charger les matchs
      const matchesData = await footballDataService.getCAN2025Matches();
      setMatches(matchesData);

      // Charger les pronostics de l'utilisateur (simulation)
      const predictionsData = await firebaseService.getUserPredictions('current_user_id');
      setUserPredictions(predictionsData);

      // Calculer les statistiques de l'utilisateur
      const stats = calculateUserStats(predictionsData, matchesData);
      setUserStats(stats);

      // Générer le classement (simulation)
      const leaderboardData = generateLeaderboard();
      setLeaderboard(leaderboardData);

    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      Alert.alert('Erreur', 'Impossible de charger les données de pronostics.');
    } finally {
      setIsLoading(false);
    }
  };

  // Actualiser les données
  const refreshData = async () => {
    try {
      setIsRefreshing(true);
      await loadData();
    } catch (error) {
      console.error('Erreur lors de l\'actualisation:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Calculer les statistiques de l'utilisateur
  const calculateUserStats = (predictions: Prediction[], matches: Match[]): UserStats => {
    let totalPredictions = 0;
    let correctPredictions = 0;
    let totalPoints = 0;
    let currentStreak = 0;
    let bestStreak = 0;
    let tempStreak = 0;

    predictions.forEach(pred => {
      totalPredictions++;
      const match = matches.find(m => m.id === pred.matchId);
      if (match && match.score) {
        if (pred.homeScore === match.score.home && pred.awayScore === match.score.away) {
          correctPredictions++;
          totalPoints += 3;
          tempStreak++;
          bestStreak = Math.max(bestStreak, tempStreak);
        } else if (
          (pred.homeScore > pred.awayScore && match.score.home > match.score.away) ||
          (pred.homeScore < pred.awayScore && match.score.home < match.score.away) ||
          (pred.homeScore === pred.awayScore && match.score.home === match.score.away)
        ) {
          correctPredictions++;
          totalPoints += 1;
          tempStreak++;
          bestStreak = Math.max(bestStreak, tempStreak);
        } else {
          tempStreak = 0;
        }
      }
    });

    currentStreak = tempStreak;

    const accuracy = totalPredictions > 0 ? (correctPredictions / totalPredictions) * 100 : 0;

    return {
      userId: 'current_user_id',
      totalPredictions,
      correctPredictions,
      totalPoints,
      currentStreak,
      bestStreak,
      rank: 1, // À calculer basé sur le classement
      accuracy,
    };
  };

  // Générer le classement (simulation)
  const generateLeaderboard = (): UserStats[] => {
    const mockUsers = [
      { name: 'Ahmed Benali', points: 245 },
      { name: 'Fatima Zahra', points: 238 },
      { name: 'Youssef Alaoui', points: 225 },
      { name: 'Aïcha Tazi', points: 210 },
      { name: 'Mohammed Filali', points: 195 },
    ];

    return mockUsers.map((user, index) => ({
      userId: `user_${index}`,
      totalPredictions: Math.floor(Math.random() * 30) + 20,
      correctPredictions: Math.floor(user.points / 2),
      totalPoints: user.points,
      currentStreak: Math.floor(Math.random() * 10),
      bestStreak: Math.floor(Math.random() * 15) + 5,
      rank: index + 1,
      accuracy: Math.random() * 40 + 60,
    }));
  };

  // Gérer le pronostic
  const handlePrediction = (match: Match) => {
    setSelectedMatch(match);
    const existingPrediction = userPredictions.find(p => p.matchId === match.id);
    if (existingPrediction) {
      setPrediction({
        homeScore: existingPrediction.homeScore,
        awayScore: existingPrediction.awayScore,
      });
    } else {
      setPrediction({ homeScore: 0, awayScore: 0 });
    }
    setShowPredictionModal(true);
  };

  // Sauvegarder le pronostic
  const savePrediction = async () => {
    if (!selectedMatch) return;

    try {
      const newPrediction: Prediction = {
        id: `pred_${Date.now()}`,
        userId: 'current_user_id',
        matchId: selectedMatch.id,
        homeScore: prediction.homeScore,
        awayScore: prediction.awayScore,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Sauvegarder dans Firebase
      await firebaseService.savePrediction(newPrediction);

      // Recharger les données
      await loadData();
      setShowPredictionModal(false);

      Alert.alert('Succès', 'Votre pronostic a été sauvegardé !');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du pronostic:', error);
      Alert.alert('Erreur', 'Impossible de sauvegarder le pronostic.');
    }
  };

  // Charger les données au montage
  useEffect(() => {
    loadData();
  }, []);

  // Données pour les filtres
  const upcomingMatches = matches.filter(match => match.status === 'scheduled');
  const liveMatches = matches.filter(match => match.status === 'live');
  const finishedMatches = matches.filter(match => match.status === 'finished');

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={can2025Colors.primary} />
        <Text style={styles.loadingText}>Chargement des pronostics...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* En-tête avec statistiques utilisateur */}
      {userStats && (
        <View style={styles.userStatsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userStats.totalPoints}</Text>
            <Text style={styles.statLabel}>Points</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userStats.rank}</Text>
            <Text style={styles.statLabel}>Rang</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{Math.round(userStats.accuracy)}%</Text>
            <Text style={styles.statLabel}>Précision</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userStats.currentStreak}</Text>
            <Text style={styles.statLabel}>Série</Text>
          </View>
        </View>
      )}

      {/* Onglets */}
      <View style={styles.tabsContainer}>
        {[
          { id: 'my_predictions', label: 'Mes pronos', icon: 'person' },
          { id: 'upcoming', label: 'À venir', icon: 'schedule' },
          { id: 'leaderboard', label: 'Classement', icon: 'leaderboard' },
        ].map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.activeTab]}
            onPress={() => setActiveTab(tab.id as any)}
          >
            <Icon
              name={tab.icon}
              size={20}
              color={activeTab === tab.id ? can2025Colors.surface : can2025Colors.textSecondary}
            />
            <Text style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Contenu des onglets */}
      <View style={styles.tabContent}>
        {activeTab === 'my_predictions' && (
          <FlatList
            data={userPredictions}
            renderItem={({ item }) => {
              const match = matches.find(m => m.id === item.matchId);
              if (!match) return null;

              const isFinished = match.status === 'finished';
              const isLive = match.status === 'live';

              return (
                <PredictionCard
                  match={match}
                  userPrediction={item}
                  onPredict={handlePrediction}
                  isLive={isLive}
                  isFinished={isFinished}
                />
              );
            }}
            keyExtractor={item => item.id}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={refreshData}
                colors={[can2025Colors.primary]}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Icon name="analytics" size={64} color={can2025Colors.textSecondary} />
                <Text style={styles.emptyText}>Aucun pronostic</Text>
                <Text style={styles.emptySubtext}>
                  Commencez à faire des pronostics pour voir vos résultats ici
                </Text>
              </View>
            }
          />
        )}

        {activeTab === 'upcoming' && (
          <FlatList
            data={upcomingMatches}
            renderItem={({ item }) => (
              <PredictionCard
                match={item}
                userPrediction={userPredictions.find(p => p.matchId === item.id)}
                onPredict={handlePrediction}
              />
            )}
            keyExtractor={item => item.id}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={refreshData}
                colors={[can2025Colors.primary]}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Icon name="schedule" size={64} color={can2025Colors.textSecondary} />
                <Text style={styles.emptyText}>Aucun match à venir</Text>
                <Text style={styles.emptySubtext}>
                  Tous les pronostics ont été faits ou les matchs sont terminés
                </Text>
              </View>
            }
          />
        )}

        {activeTab === 'leaderboard' && (
          <FlatList
            data={leaderboard}
            renderItem={({ item, index }) => (
              <View style={[styles.leaderboardItem, index < 3 && styles.topThreeItem]}>
                <View style={styles.rankContainer}>
                  <Text style={[styles.rank, index < 3 && styles.topThreeRank]}>
                    #{item.rank}
                  </Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>
                    {index === 0 ? 'Vous' : `Joueur ${item.rank}`}
                  </Text>
                  <Text style={styles.userStats}>
                    {item.totalPoints} points • {Math.round(item.accuracy)}% précision
                  </Text>
                </View>
                <View style={styles.pointsContainer}>
                  <Text style={styles.points}>{item.totalPoints}</Text>
                  <Text style={styles.pointsLabel}>PTS</Text>
                </View>
              </View>
            )}
            keyExtractor={item => item.userId}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={refreshData}
                colors={[can2025Colors.primary]}
              />
            }
          />
        )}
      </View>

      {/* Modal de pronostic */}
      <Modal
        visible={showPredictionModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPredictionModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Votre pronostic</Text>
              <TouchableOpacity onPress={() => setShowPredictionModal(false)}>
                <Icon name="close" size={24} color={can2025Colors.text} />
              </TouchableOpacity>
            </View>

            {selectedMatch && (
              <View style={styles.predictionModalContent}>
                {/* Match info */}
                <View style={styles.matchInfoModal}>
                  <Text style={styles.matchTitle}>
                    {selectedMatch.homeTeam.name} vs {selectedMatch.awayTeam.name}
                  </Text>
                  <Text style={styles.matchDateTime}>
                    {new Date(selectedMatch.date).toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>

                {/* Sélecteur de score */}
                <View style={styles.scoreSelector}>
                  <View style={styles.teamScoreSelector}>
                    <Text style={styles.teamNameModal}>{selectedMatch.homeTeam.name}</Text>
                    <View style={styles.scoreControls}>
                      <TouchableOpacity
                        style={styles.scoreButton}
                        onPress={() => setPrediction(prev => ({ ...prev, homeScore: Math.max(0, prev.homeScore - 1) }))}
                      >
                        <Icon name="remove" size={20} color={can2025Colors.surface} />
                      </TouchableOpacity>
                      <Text style={styles.scoreText}>{prediction.homeScore}</Text>
                      <TouchableOpacity
                        style={styles.scoreButton}
                        onPress={() => setPrediction(prev => ({ ...prev, homeScore: prev.homeScore + 1 }))}
                      >
                        <Icon name="add" size={20} color={can2025Colors.surface} />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <Text style={styles.scoreSeparatorModal}>-</Text>

                  <View style={styles.teamScoreSelector}>
                    <Text style={styles.teamNameModal}>{selectedMatch.awayTeam.name}</Text>
                    <View style={styles.scoreControls}>
                      <TouchableOpacity
                        style={styles.scoreButton}
                        onPress={() => setPrediction(prev => ({ ...prev, awayScore: Math.max(0, prev.awayScore - 1) }))}
                      >
                        <Icon name="remove" size={20} color={can2025Colors.surface} />
                      </TouchableOpacity>
                      <Text style={styles.scoreText}>{prediction.awayScore}</Text>
                      <TouchableOpacity
                        style={styles.scoreButton}
                        onPress={() => setPrediction(prev => ({ ...prev, awayScore: prev.awayScore + 1 }))}
                      >
                        <Icon name="add" size={20} color={can2025Colors.surface} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {/* Informations sur les points */}
                <View style={styles.pointsInfo}>
                  <Text style={styles.pointsInfoTitle}>Système de points:</Text>
                  <Text style={styles.pointsInfoText}>• Score exact: 3 points</Text>
                  <Text style={styles.pointsInfoText}>• Résultat correct: 1 point</Text>
                  <Text style={styles.pointsInfoText}>• Maximum {predictionConfig.maxPredictionsPerDay} pronostics par jour</Text>
                </View>

                {/* Actions */}
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => setShowPredictionModal(false)}
                  >
                    <Text style={styles.cancelButtonText}>Annuler</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.saveButton}
                    onPress={savePrediction}
                  >
                    <Text style={styles.saveButtonText}>Sauvegarder</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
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
  userStatsContainer: {
    flexDirection: 'row',
    backgroundColor: can2025Colors.primary,
    padding: 16,
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.surface,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.surface,
    opacity: 0.8,
    marginTop: 4,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: can2025Colors.surface,
    marginHorizontal: 20,
    marginVertical: 16,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: can2025Colors.primary,
  },
  tabText: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.textSecondary,
    marginLeft: 4,
  },
  activeTabText: {
    color: can2025Colors.surface,
  },
  tabContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  predictionCard: {
    backgroundColor: can2025Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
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
    marginTop: 2,
  },
  matchDateTime: {
    alignItems: 'flex-end',
  },
  matchDate: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.textSecondary,
  },
  matchTime: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginTop: 2,
  },
  teamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  teamInfo: {
    flex: 1,
    alignItems: 'center',
  },
  teamFlag: {
    fontSize: 24,
    marginBottom: 4,
  },
  teamName: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    textAlign: 'center',
  },
  scoreContainer: {
    paddingHorizontal: 16,
  },
  predictionDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  predictionScore: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.primary,
  },
  actualScore: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginTop: 4,
  },
  noPrediction: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.textSecondary,
  },
  scoreSeparator: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.textSecondary,
    marginHorizontal: 8,
  },
  predictionResult: {
    backgroundColor: can2025Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  accuracyText: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
  },
  predictButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: can2025Colors.accent,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  predictButtonText: {
    color: can2025Colors.surface,
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    marginLeft: 6,
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: can2025Colors.surface,
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
  },
  topThreeItem: {
    borderLeftWidth: 4,
    borderLeftColor: can2025Colors.accent,
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rank: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.textSecondary,
  },
  topThreeRank: {
    color: can2025Colors.accent,
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
  },
  userName: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
  },
  userStats: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginTop: 2,
  },
  pointsContainer: {
    alignItems: 'center',
  },
  points: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.primary,
  },
  pointsLabel: {
    fontSize: 10,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.textSecondary,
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
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: can2025Colors.surface,
    borderRadius: 16,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
  },
  predictionModalContent: {
    alignItems: 'center',
  },
  matchInfoModal: {
    alignItems: 'center',
    marginBottom: 24,
  },
  matchTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  matchDateTime: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    textAlign: 'center',
  },
  scoreSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  teamScoreSelector: {
    flex: 1,
    alignItems: 'center',
  },
  teamNameModal: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  scoreControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: can2025Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  scoreText: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    minWidth: 30,
    textAlign: 'center',
  },
  scoreSeparatorModal: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.textSecondary,
    marginHorizontal: 16,
  },
  pointsInfo: {
    backgroundColor: can2025Colors.background,
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  pointsInfoTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 8,
  },
  pointsInfoText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
    marginBottom: 4,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    marginRight: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: can2025Colors.textSecondary,
  },
  cancelButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.text,
  },
  saveButton: {
    flex: 1,
    marginLeft: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: can2025Colors.primary,
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.surface,
  },
});

export default PredictionsScreen;
</content>
