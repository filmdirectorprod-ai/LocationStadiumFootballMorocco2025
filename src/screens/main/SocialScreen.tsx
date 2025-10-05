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
  Image,
  Dimensions,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { can2025Colors } from '@/constants/firebase';
import { MainTabParamList } from '@/types/navigation';
import { SocialPost, Comment, User } from '@/types';

type SocialScreenProps = BottomTabScreenProps<MainTabParamList, 'Social'>;

interface PostCardProps {
  post: SocialPost;
  onLike: (postId: string) => void;
  onComment: (post: SocialPost) => void;
  onShare: (post: SocialPost) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onLike, onComment, onShare }) => {
  const [showComments, setShowComments] = useState(false);

  return (
    <View style={styles.postCard}>
      {/* En-tête du post */}
      <View style={styles.postHeader}>
        <View style={styles.userInfo}>
          <View style={styles.userAvatar}>
            <Text style={styles.userInitials}>
              {post.user.displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{post.user.displayName}</Text>
            <Text style={styles.postTime}>
              {new Date(post.createdAt).toLocaleDateString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit',
                day: 'numeric',
                month: 'short',
              })}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.postMenu}>
          <Icon name="more-vert" size={24} color={can2025Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Contenu du post */}
      <View style={styles.postContent}>
        <Text style={styles.postText}>{post.content}</Text>

        {post.images && post.images.length > 0 && (
          <View style={styles.postImages}>
            {post.images.slice(0, 2).map((image, index) => (
              <View key={index} style={styles.postImagePlaceholder}>
                <Icon name="image" size={40} color={can2025Colors.primary} />
              </View>
            ))}
          </View>
        )}

        {/* Informations de localisation si disponible */}
        {post.stadiumId && (
          <View style={styles.postLocation}>
            <Icon name="location-on" size={16} color={can2025Colors.primary} />
            <Text style={styles.locationText}>Près d'un stade CAN 2025</Text>
          </View>
        )}
      </View>

      {/* Actions du post */}
      <View style={styles.postActions}>
        <TouchableOpacity
          style={[styles.actionButton, post.isLiked && styles.actionButtonActive]}
          onPress={() => onLike(post.id)}
        >
          <Icon
            name={post.isLiked ? "favorite" : "favorite-border"}
            size={20}
            color={post.isLiked ? can2025Colors.accent : can2025Colors.textSecondary}
          />
          <Text style={[styles.actionText, post.isLiked && styles.actionTextActive]}>
            {post.likes}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowComments(!showComments)}
        >
          <Icon name="chat-bubble-outline" size={20} color={can2025Colors.textSecondary} />
          <Text style={styles.actionText}>{post.comments}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onShare(post)}
        >
          <Icon name="share" size={20} color={can2025Colors.textSecondary} />
          <Text style={styles.actionText}>{post.shares}</Text>
        </TouchableOpacity>
      </View>

      {/* Commentaires (si affichés) */}
      {showComments && (
        <View style={styles.commentsSection}>
          <View style={styles.commentInputContainer}>
            <TextInput
              style={styles.commentInput}
              placeholder="Écrire un commentaire..."
              placeholderTextColor={can2025Colors.textSecondary}
            />
            <TouchableOpacity style={styles.commentSendButton}>
              <Icon name="send" size={20} color={can2025Colors.primary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.commentsHeader}>Commentaires récents</Text>

          {/* Commentaires simulés */}
          <View style={styles.comment}>
            <Text style={styles.commentAuthor}>Ahmed Benali</Text>
            <Text style={styles.commentText}>Super ambiance au stade ! 🇲🇦⚽</Text>
            <Text style={styles.commentTime}>2h</Text>
          </View>

          <View style={styles.comment}>
            <Text style={styles.commentAuthor}>Fatima Zahra</Text>
            <Text style={styles.commentText}>Allez les Lions de l'Atlas ! 🦁</Text>
            <Text style={styles.commentTime}>1h</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const SocialScreen: React.FC<SocialScreenProps> = ({ navigation }) => {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [newPostText, setNewPostText] = useState('');
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'feed' | 'trending' | 'teams'>('feed');

  // Charger les posts sociaux (simulés pour l'instant)
  const loadPosts = async () => {
    try {
      setIsLoading(true);

      // Simulation de posts sociaux
      const mockPosts: SocialPost[] = [
        {
          id: '1',
          userId: 'user1',
          user: {
            uid: 'user1',
            email: 'ahmed@example.com',
            displayName: 'Ahmed Benali',
            photoURL: '',
            emailVerified: true,
            isAnonymous: false,
            metadata: {
              creationTime: new Date().toISOString(),
              lastSignInTime: new Date().toISOString(),
            },
            providerData: [],
          },
          content: 'Incroyable ambiance au Stade Mohammed V ! Les supporters marocains sont les meilleurs du monde ! 🇲🇦⚽ #CAN2025 #Maroc',
          contentAr: 'أجواء رائعة في ملعب محمد الخامس! المشجعون المغاربة أفضل مشجعي العالم! 🇲🇦⚽ #كأس_أفريقيا_2025 #المغرب',
          images: [],
          type: 'text',
          likes: 45,
          comments: 12,
          shares: 8,
          isLiked: false,
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2h ago
          updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          stadiumId: '1',
        },
        {
          id: '2',
          userId: 'user2',
          user: {
            uid: 'user2',
            email: 'fatima@example.com',
            displayName: 'Fatima Zahra',
            photoURL: '',
            emailVerified: true,
            isAnonymous: false,
            metadata: {
              creationTime: new Date().toISOString(),
              lastSignInTime: new Date().toISOString(),
            },
            providerData: [],
          },
          content: 'Qui sera champion de la CAN 2025 ? Mon pronostic : Maroc 🇲🇦 ou Sénégal 🇸🇳 ! Les Lions de l\'Atlas sont prêts ! 🦁',
          contentAr: 'من سيكون بطلاً لكأس أفريقيا 2025؟ توقعي: المغرب 🇲🇦 أو السنغال 🇸🇳! أسود الأطلس جاهزون! 🦁',
          images: [],
          type: 'text',
          likes: 32,
          comments: 18,
          shares: 5,
          isLiked: true,
          createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4h ago
          updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '3',
          userId: 'user3',
          user: {
            uid: 'user3',
            email: 'youssef@example.com',
            displayName: 'Youssef Alaoui',
            photoURL: '',
            emailVerified: true,
            isAnonymous: false,
            metadata: {
              creationTime: new Date().toISOString(),
              lastSignInTime: new Date().toISOString(),
            },
            providerData: [],
          },
          content: 'Le nouveau système de transport pour la CAN 2025 est génial ! Tramway direct jusqu\'au stade. Très pratique pour les supporters ! 🚊',
          contentAr: 'نظام النقل الجديد لكأس أفريقيا 2025 رائع! الترام مباشرة إلى الملعب. مريح جداً للمشجعين! 🚊',
          images: [],
          type: 'text',
          likes: 28,
          comments: 7,
          shares: 12,
          isLiked: false,
          createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6h ago
          updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        },
      ];

      setPosts(mockPosts);
    } catch (error) {
      console.error('Erreur lors du chargement des posts:', error);
      Alert.alert('Erreur', 'Impossible de charger le fil d\'actualité.');
    } finally {
      setIsLoading(false);
    }
  };

  // Actualiser les posts
  const refreshPosts = async () => {
    try {
      setIsRefreshing(true);
      await loadPosts();
    } catch (error) {
      console.error('Erreur lors de l\'actualisation:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Créer un nouveau post
  const createPost = async () => {
    if (!newPostText.trim()) {
      Alert.alert('Erreur', 'Veuillez écrire quelque chose.');
      return;
    }

    try {
      const newPost: SocialPost = {
        id: `post_${Date.now()}`,
        userId: 'current_user_id',
        user: {
          uid: 'current_user_id',
          email: 'user@example.com',
          displayName: 'Utilisateur Actuel',
          photoURL: '',
          emailVerified: true,
          isAnonymous: false,
          metadata: {
            creationTime: new Date().toISOString(),
            lastSignInTime: new Date().toISOString(),
          },
          providerData: [],
        },
        content: newPostText,
        contentAr: newPostText, // Même contenu en arabe pour l'instant
        images: [],
        type: 'text',
        likes: 0,
        comments: 0,
        shares: 0,
        isLiked: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setPosts([newPost, ...posts]);
      setNewPostText('');
      setShowNewPostModal(false);

      Alert.alert('Succès', 'Votre post a été publié !');
    } catch (error) {
      console.error('Erreur lors de la création du post:', error);
      Alert.alert('Erreur', 'Impossible de publier le post.');
    }
  };

  // Gérer le like d'un post
  const handleLike = (postId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          isLiked: !post.isLiked,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1,
        };
      }
      return post;
    }));
  };

  // Gérer les commentaires
  const handleComment = (post: SocialPost) => {
    // Ouvrir la section commentaires du post
    console.log('Commenter le post:', post.id);
  };

  // Partager un post
  const handleShare = (post: SocialPost) => {
    Alert.alert('Partager', `Partager ce post : "${post.content.substring(0, 50)}..."`);
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // Rendu d'un post vide pour encourager l'engagement
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Icon name="forum" size={64} color={can2025Colors.textSecondary} />
      <Text style={styles.emptyTitle}>Aucun post pour l'instant</Text>
      <Text style={styles.emptyText}>
        Soyez le premier à partager votre expérience de la CAN 2025 !
      </Text>
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={() => setShowNewPostModal(true)}
      >
        <Text style={styles.emptyButtonText}>Créer le premier post</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Icon name="hourglass-empty" size={40} color={can2025Colors.primary} />
        <Text style={styles.loadingText}>Chargement du fil d'actualité...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* En-tête avec bouton de nouveau post */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Communauté CAN 2025</Text>
        <TouchableOpacity
          style={styles.newPostButton}
          onPress={() => setShowNewPostModal(true)}
        >
          <Icon name="add" size={24} color={can2025Colors.surface} />
        </TouchableOpacity>
      </View>

      {/* Onglets */}
      <View style={styles.tabsContainer}>
        {[
          { id: 'feed', label: 'Fil d\'actualité', icon: 'home' },
          { id: 'trending', label: 'Tendance', icon: 'trending-up' },
          { id: 'teams', label: 'Équipes', icon: 'groups' },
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

      {/* Liste des posts */}
      <FlatList
        data={posts}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onLike={handleLike}
            onComment={handleComment}
            onShare={handleShare}
          />
        )}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshPosts}
            colors={[can2025Colors.primary]}
          />
        }
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={posts.length === 0 ? styles.emptyListContainer : {}}
      />

      {/* Modal de création de post */}
      <Modal
        visible={showNewPostModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowNewPostModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nouveau post</Text>
              <TouchableOpacity onPress={() => setShowNewPostModal(false)}>
                <Icon name="close" size={24} color={can2025Colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.newPostContent}>
              <TextInput
                style={styles.newPostInput}
                placeholder="Partagez votre expérience de la CAN 2025..."
                placeholderTextColor={can2025Colors.textSecondary}
                value={newPostText}
                onChangeText={setNewPostText}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />

              <View style={styles.newPostActions}>
                <TouchableOpacity style={styles.addImageButton}>
                  <Icon name="image" size={20} color={can2025Colors.primary} />
                  <Text style={styles.addImageText}>Ajouter une photo</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.postButton, !newPostText.trim() && styles.postButtonDisabled]}
                  onPress={createPost}
                  disabled={!newPostText.trim()}
                >
                  <Text style={[styles.postButtonText, !newPostText.trim() && styles.postButtonTextDisabled]}>
                    Publier
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const { width } = Dimensions.get('window');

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
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: can2025Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: can2025Colors.background,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
  },
  newPostButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: can2025Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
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
    paddingVertical: 8,
    paddingHorizontal: 12,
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
  postCard: {
    backgroundColor: can2025Colors.surface,
    marginHorizontal: 20,
    marginVertical: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: can2025Colors.background,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: can2025Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userInitials: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.surface,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
  },
  postTime: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginTop: 2,
  },
  postMenu: {
    padding: 4,
  },
  postContent: {
    padding: 16,
  },
  postText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
    lineHeight: 20,
    marginBottom: 12,
  },
  postImages: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  postImagePlaceholder: {
    width: (width - 64) / 2,
    height: 120,
    backgroundColor: can2025Colors.background,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  postLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  locationText: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.primary,
    marginLeft: 4,
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: can2025Colors.background,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  actionButtonActive: {
    backgroundColor: can2025Colors.accent + '20',
    borderRadius: 16,
  },
  actionText: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.textSecondary,
    marginLeft: 4,
  },
  actionTextActive: {
    color: can2025Colors.accent,
  },
  commentsSection: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: can2025Colors.background,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: can2025Colors.background,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  commentInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
    paddingVertical: 4,
  },
  commentSendButton: {
    padding: 4,
  },
  commentsHeader: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 8,
  },
  comment: {
    backgroundColor: can2025Colors.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  commentAuthor: {
    fontSize: 12,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginBottom: 2,
  },
  commentText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
    lineHeight: 16,
  },
  commentTime: {
    fontSize: 10,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginTop: 4,
    textAlign: 'right',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    marginTop: 16,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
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
  newPostContent: {
    padding: 20,
  },
  newPostInput: {
    backgroundColor: can2025Colors.background,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  newPostActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  addImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  addImageText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.primary,
    marginLeft: 8,
  },
  postButton: {
    backgroundColor: can2025Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  postButtonDisabled: {
    backgroundColor: can2025Colors.textSecondary,
    opacity: 0.5,
  },
  postButtonText: {
    color: can2025Colors.surface,
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
  },
  postButtonTextDisabled: {
    color: can2025Colors.surface,
  },
});

export default SocialScreen;
