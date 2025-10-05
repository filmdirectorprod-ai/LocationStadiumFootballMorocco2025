import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Image,
  Share,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// Services
import { dataService } from '@/services/dataService';
import { firebaseService } from '@/services/firebase';

// Constants
import { can2025Colors } from '@/constants/firebase';

// Types
import { MainTabParamList } from '@/types/navigation';
import { NewsArticle } from '@/types';

type NewsScreenProps = BottomTabScreenProps<MainTabParamList, 'Social'>;

interface NewsCardProps {
  article: NewsArticle;
  onPress: (article: NewsArticle) => void;
  isBookmarked?: boolean;
  onBookmark?: (article: NewsArticle) => void;
  onShare?: (article: NewsArticle) => void;
}

const NewsCard: React.FC<NewsCardProps> = ({
  article,
  onPress,
  isBookmarked = false,
  onBookmark,
  onShare
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'À l\'instant';
    if (diffInHours < 24) return `Il y a ${diffInHours}h`;
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      match: can2025Colors.primary,
      team: can2025Colors.accent,
      stadium: can2025Colors.success,
      can_2025: can2025Colors.warning,
      morocco: can2025Colors.primary,
      africa: can2025Colors.success,
      world: can2025Colors.textSecondary,
    };
    return colors[category as keyof typeof colors] || can2025Colors.primary;
  };

  return (
    <TouchableOpacity style={styles.newsCard} onPress={() => onPress(article)}>
      {/* Image */}
      {article.images && article.images.length > 0 && (
        <Image source={{ uri: article.images[0] }} style={styles.newsImage} />
      )}

      {/* Contenu */}
      <View style={styles.newsContent}>
        {/* Catégorie et date */}
        <View style={styles.newsHeader}>
          <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(article.category) }]}>
            <Text style={styles.categoryText}>
              {article.category === 'can_2025' ? 'CAN 2025' :
               article.category === 'match' ? 'Match' :
               article.category === 'team' ? 'Équipe' :
               article.category === 'stadium' ? 'Stade' :
               article.category === 'morocco' ? 'Maroc' :
               article.category === 'africa' ? 'Afrique' : 'Monde'}
            </Text>
          </View>
          <Text style={styles.newsDate}>{formatDate(article.publishedAt)}</Text>
        </View>

        {/* Titre */}
        <Text style={styles.newsTitle} numberOfLines={3}>
          {article.title}
        </Text>

        {/* Extrait */}
        <Text style={styles.newsExcerpt} numberOfLines={2}>
          {article.excerpt}
        </Text>

        {/* Auteur et statistiques */}
        <View style={styles.newsFooter}>
          <Text style={styles.newsAuthor}>Par {article.author}</Text>
          <View style={styles.newsStats}>
            <View style={styles.statItem}>
              <Icon name="visibility" size={14} color={can2025Colors.textSecondary} />
              <Text style={styles.statText}>{article.views}</Text>
            </View>
            <View style={styles.statItem}>
              <Icon name="favorite" size={14} color={can2025Colors.textSecondary} />
              <Text style={styles.statText}>{article.likes}</Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.newsActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onShare?.(article)}
          >
            <Icon name="share" size={20} color={can2025Colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onBookmark?.(article)}
          >
            <Icon
              name={isBookmarked ? "bookmark" : "bookmark-border"}
              size={20}
              color={isBookmarked ? can2025Colors.accent : can2025Colors.primary}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const NewsScreen: React.FC<NewsScreenProps> = ({ navigation }) => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<NewsArticle[]>([]);
  const [bookmarkedArticles, setBookmarkedArticles] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [showArticleModal, setShowArticleModal] = useState(false);

  // Charger les actualités
  const loadNews = async () => {
    try {
      setIsLoading(true);

      // Données fictives d'actualités CAN 2025
      const newsData: NewsArticle[] = [
        {
          id: 'news_1',
          title: 'Le Maroc prêt à accueillir la CAN 2025',
          titleAr: 'المغرب مستعد لاستضافة كأس أفريقيا 2025',
          content: 'Le royaume chérifien a finalisé tous les préparatifs pour organiser la plus grande compétition footballistique africaine...',
          contentAr: 'أكمل المملكة الشريفة جميع الاستعدادات لتنظيم أكبر مسابقة كروية أفريقية...',
          excerpt: 'Le Maroc a finalisé tous les préparatifs pour la CAN 2025 avec des stades modernes et des infrastructures de qualité.',
          excerptAr: 'أكمل المغرب جميع الاستعدادات لكأس أفريقيا 2025 بملاعب حديثة وبنية تحتية عالية الجودة.',
          author: 'Ahmed Bennani',
          category: 'can_2025',
          tags: ['CAN2025', 'Maroc', 'Préparatifs'],
          images: ['news_can2025.jpg'],
          publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // -2h
          views: 15420,
          likes: 342,
          shares: 89,
          isLiked: false,
          isBookmarked: false,
        },
        {
          id: 'news_2',
          title: 'Les Lions de l\'Atlas en préparation intensive',
          titleAr: 'أسود الأطلس في إعداد مكثف',
          content: 'L\'équipe nationale marocaine multiplie les stages de préparation...',
          contentAr: 'المنتخب الوطني المغربي يكثر من مراحل الإعداد...',
          excerpt: 'Les joueurs marocains s\'entraînent dur pour défendre leur titre continental.',
          excerptAr: 'لاعبو المغرب يتدربون بقوة للدفاع عن لقبهم القاري.',
          author: 'Fatima Alaoui',
          category: 'team',
          tags: ['Maroc', 'LionsAtlas', 'Préparation'],
          images: ['news_lions.jpg'],
          publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // -4h
          views: 12890,
          likes: 567,
          shares: 123,
          isLiked: false,
          isBookmarked: false,
        },
        {
          id: 'news_3',
          title: 'Stade Mohammed V : Une rénovation exceptionnelle',
          titleAr: 'ملعب محمد الخامس: تجديد استثنائي',
          content: 'Le stade historique de Casablanca a bénéficié d\'une modernisation complète...',
          contentAr: 'استفاد الملعب التاريخي للدار البيضاء من تحديث كامل...',
          excerpt: 'Le Stade Mohammed V brille de mille feux avec ses nouvelles installations.',
          excerptAr: 'يبرق ملعب محمد الخامس بأضواء جديدة مع منشآته الحديثة.',
          author: 'Youssef Tazi',
          category: 'stadium',
          tags: ['StadeMohammedV', 'Casablanca', 'Rénovation'],
          images: ['news_stadium.jpg'],
          publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // -6h
          views: 9876,
          likes: 234,
          shares: 67,
          isLiked: false,
          isBookmarked: false,
        },
        {
          id: 'news_4',
          title: 'Le Sénégal arrive au Maroc pour la CAN',
          titleAr: 'السنغال يصل إلى المغرب لكأس أفريقيا',
          content: 'L\'équipe championne en titre a atterri à Rabat...',
          contentAr: 'وصل الفريق البطل إلى الرباط...',
          excerpt: 'Les Lions de la Teranga sont prêts à défendre leur couronne.',
          excerptAr: 'أسود التيرانغا مستعدون للدفاع عن تاجهم.',
          author: 'Aïcha Diop',
          category: 'team',
          tags: ['Sénégal', 'Arrivée', 'DéfenseTitre'],
          images: ['news_senegal.jpg'],
          publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // -8h
          views: 7654,
          likes: 189,
          shares: 45,
          isLiked: false,
          isBookmarked: false,
        },
        {
          id: 'news_5',
          title: 'L\'Algérie dévoile sa liste pour la CAN 2025',
          titleAr: 'الجزائر تكشف قائمتها لكأس أفريقيا 2025',
          content: 'Le sélectionneur algérien a annoncé les 23 joueurs...',
          contentAr: 'أعلن مدرب الجزائر عن 23 لاعباً...',
          excerpt: 'Les Fennecs comptent sur leur expérience pour briller au Maroc.',
          excerptAr: 'يعتمد الثعالب على خبرتهم للتألق في المغرب.',
          author: 'Karim Belkadi',
          category: 'team',
          tags: ['Algérie', 'Liste', 'Fennecs'],
          images: ['news_algeria.jpg'],
          publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // -12h
          views: 11234,
          likes: 298,
          shares: 78,
          isLiked: false,
          isBookmarked: false,
        },
      ];

      setArticles(newsData);
      setFilteredArticles(newsData);

      // Charger les articles sauvegardés
      const saved = await firebaseService.getUserPreferences('current_user_id');
      setBookmarkedArticles(saved.bookmarkedArticles || []);

    } catch (error) {
      console.error('Erreur lors du chargement des actualités:', error);
      Alert.alert('Erreur', 'Impossible de charger les actualités.');
    } finally {
      setIsLoading(false);
    }
  };

  // Actualiser les actualités
  const refreshNews = async () => {
    try {
      setIsRefreshing(true);
      await loadNews();
    } catch (error) {
      console.error('Erreur lors de l\'actualisation:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Filtrer les actualités par catégorie
  const filterNews = (category: string) => {
    setSelectedCategory(category);
    if (category === 'all') {
      setFilteredArticles(articles);
    } else if (category === 'bookmarked') {
      setFilteredArticles(articles.filter(article => bookmarkedArticles.includes(article.id)));
    } else {
      setFilteredArticles(articles.filter(article => article.category === category));
    }
  };

  // Gérer le clic sur un article
  const handleArticlePress = (article: NewsArticle) => {
    setSelectedArticle(article);
    setShowArticleModal(true);
  };

  // Sauvegarder un article
  const handleBookmark = async (article: NewsArticle) => {
    try {
      const isCurrentlyBookmarked = bookmarkedArticles.includes(article.id);
      const newBookmarks = isCurrentlyBookmarked
        ? bookmarkedArticles.filter(id => id !== article.id)
        : [...bookmarkedArticles, article.id];

      setBookmarkedArticles(newBookmarks);

      // Sauvegarder dans Firebase
      await firebaseService.updateUserPreferences('current_user_id', {
        bookmarkedArticles: newBookmarks,
      });

    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      Alert.alert('Erreur', 'Impossible de sauvegarder l\'article.');
    }
  };

  // Partager un article
  const handleShare = async (article: NewsArticle) => {
    try {
      await Share.share({
        message: `${article.title}\n\n${article.excerpt}\n\n#CAN2025 #Football`,
        title: article.title,
      });
    } catch (error) {
      console.error('Erreur lors du partage:', error);
    }
  };

  // Charger les données au montage
  useEffect(() => {
    loadNews();
  }, []);

  // Catégories d'actualités
  const categories = [
    { id: 'all', name: 'Toutes', nameAr: 'الكل', icon: 'article' },
    { id: 'can_2025', name: 'CAN 2025', nameAr: 'كأس أفريقيا 2025', icon: 'emoji-events' },
    { id: 'match', name: 'Matchs', nameAr: 'المباريات', icon: 'sports-soccer' },
    { id: 'team', name: 'Équipes', nameAr: 'الفرق', icon: 'groups' },
    { id: 'stadium', name: 'Stades', nameAr: 'الملاعب', icon: 'stadium' },
    { id: 'morocco', name: 'Maroc', nameAr: 'المغرب', icon: 'flag' },
    { id: 'bookmarked', name: 'Sauvegardés', nameAr: 'المحفوظة', icon: 'bookmark' },
  ];

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={can2025Colors.primary} />
        <Text style={styles.loadingText}>Chargement des actualités...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Actualités CAN 2025</Text>
        <TouchableOpacity style={styles.filterButton}>
          <Icon name="search" size={24} color={can2025Colors.surface} />
        </TouchableOpacity>
      </View>

      {/* Filtres par catégorie */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map(category => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryChip,
              selectedCategory === category.id && styles.categoryChipActive
            ]}
            onPress={() => filterNews(category.id)}
          >
            <Icon
              name={category.icon}
              size={16}
              color={selectedCategory === category.id ? can2025Colors.surface : can2025Colors.primary}
            />
            <Text style={[
              styles.categoryText,
              selectedCategory === category.id && styles.categoryTextActive
            ]}>
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Liste des actualités */}
      <FlatList
        data={filteredArticles}
        renderItem={({ item }) => (
          <NewsCard
            article={item}
            onPress={handleArticlePress}
            isBookmarked={bookmarkedArticles.includes(item.id)}
            onBookmark={handleBookmark}
            onShare={handleShare}
          />
        )}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshNews}
            colors={[can2025Colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="article" size={64} color={can2025Colors.textSecondary} />
            <Text style={styles.emptyText}>Aucune actualité</Text>
            <Text style={styles.emptySubtext}>
              {selectedCategory === 'bookmarked'
                ? 'Vous n\'avez sauvegardé aucune actualité'
                : 'Aucune actualité dans cette catégorie'}
            </Text>
            {selectedCategory !== 'all' && (
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => filterNews('all')}
              >
                <Text style={styles.emptyButtonText}>Voir toutes les actualités</Text>
              </TouchableOpacity>
            )}
          </View>
        }
        contentContainerStyle={filteredArticles.length === 0 ? styles.emptyListContainer : {}}
      />

      {/* Modal d'article complet */}
      <Modal
        visible={showArticleModal}
        animationType="slide"
        onRequestClose={() => setShowArticleModal(false)}
      >
        {selectedArticle && (
          <ScrollView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowArticleModal(false)}>
                <Icon name="arrow-back" size={24} color={can2025Colors.text} />
              </TouchableOpacity>
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalActionButton}
                  onPress={() => handleShare(selectedArticle)}
                >
                  <Icon name="share" size={20} color={can2025Colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalActionButton}
                  onPress={() => handleBookmark(selectedArticle)}
                >
                  <Icon
                    name={bookmarkedArticles.includes(selectedArticle.id) ? "bookmark" : "bookmark-border"}
                    size={20}
                    color={bookmarkedArticles.includes(selectedArticle.id) ? can2025Colors.accent : can2025Colors.primary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.articleContent}>
              {/* Images */}
              {selectedArticle.images && selectedArticle.images.length > 0 && (
                <Image source={{ uri: selectedArticle.images[0] }} style={styles.articleImage} />
              )}

              {/* Catégorie */}
              <View style={styles.articleCategory}>
                <Text style={styles.articleCategoryText}>
                  {selectedArticle.category === 'can_2025' ? 'CAN 2025' :
                   selectedArticle.category === 'match' ? 'Match' :
                   selectedArticle.category === 'team' ? 'Équipe' :
                   selectedArticle.category === 'stadium' ? 'Stade' :
                   selectedArticle.category === 'morocco' ? 'Maroc' :
                   selectedArticle.category === 'africa' ? 'Afrique' : 'Monde'}
                </Text>
              </View>

              {/* Titre */}
              <Text style={styles.articleTitle}>{selectedArticle.title}</Text>

              {/* Auteur et date */}
              <View style={styles.articleMeta}>
                <Text style={styles.articleAuthor}>Par {selectedArticle.author}</Text>
                <Text style={styles.articleDate}>
                  {new Date(selectedArticle.publishedAt).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>

              {/* Contenu */}
              <Text style={styles.articleContentText}>{selectedArticle.content}</Text>

              {/* Tags */}
              <View style={styles.tagsContainer}>
                {selectedArticle.tags.map(tag => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>#{tag}</Text>
                  </View>
                ))}
              </View>

              {/* Statistiques */}
              <View style={styles.articleStats}>
                <View style={styles.statItem}>
                  <Icon name="visibility" size={16} color={can2025Colors.textSecondary} />
                  <Text style={styles.statText}>{selectedArticle.views} vues</Text>
                </View>
                <View style={styles.statItem}>
                  <Icon name="favorite" size={16} color={can2025Colors.textSecondary} />
                  <Text style={styles.statText}>{selectedArticle.likes} likes</Text>
                </View>
                <View style={styles.statItem}>
                  <Icon name="share" size={16} color={can2025Colors.textSecondary} />
                  <Text style={styles.statText}>{selectedArticle.shares} partages</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        )}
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
  categoriesContainer: {
    backgroundColor: can2025Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: can2025Colors.background,
  },
  categoriesContent: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: can2025Colors.background,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: can2025Colors.primary,
  },
  categoryChipActive: {
    backgroundColor: can2025Colors.primary,
  },
  categoryText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.primary,
    marginLeft: 6,
  },
  categoryTextActive: {
    color: can2025Colors.surface,
  },
  newsCard: {
    backgroundColor: can2025Colors.surface,
    marginHorizontal: 20,
    marginVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  newsImage: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },
  newsContent: {
    padding: 16,
  },
  newsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: 10,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.surface,
    textTransform: 'uppercase',
  },
  newsDate: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
  },
  newsTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    lineHeight: 22,
    marginBottom: 8,
  },
  newsExcerpt: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  newsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  newsAuthor: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.textSecondary,
  },
  newsStats: {
    flexDirection: 'row',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  statText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginLeft: 4,
  },
  newsActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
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
    backgroundColor: can2025Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: can2025Colors.surface,
  },
  modalActions: {
    flexDirection: 'row',
  },
  modalActionButton: {
    padding: 8,
    marginLeft: 8,
  },
  articleContent: {
    padding: 20,
  },
  articleImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  articleCategory: {
    alignSelf: 'flex-start',
    backgroundColor: can2025Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginBottom: 12,
  },
  articleCategoryText: {
    fontSize: 12,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.surface,
    textTransform: 'uppercase',
  },
  articleTitle: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    lineHeight: 32,
    marginBottom: 12,
  },
  articleMeta: {
    marginBottom: 20,
  },
  articleAuthor: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.textSecondary,
    marginBottom: 4,
  },
  articleDate: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
  },
  articleContentText: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
    lineHeight: 26,
    marginBottom: 20,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  tag: {
    backgroundColor: can2025Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.primary,
  },
  articleStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: can2025Colors.background,
  },
});

export default NewsScreen;
</content>