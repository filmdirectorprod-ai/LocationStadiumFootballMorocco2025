import { initializeApp } from '@react-native-firebase/app';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import messaging from '@react-native-firebase/messaging';
import storage from '@react-native-firebase/storage';
import { firebaseConfig, googleSignInConfig } from '@/constants/firebase';
import { User } from '@/types';

// Initialiser Firebase
const app = initializeApp(firebaseConfig);

// Initialiser Google Sign-In
GoogleSignin.configure({
  webClientId: googleSignInConfig.webClientId,
  iosClientId: googleSignInConfig.iosClientId,
  androidClientId: googleSignInConfig.androidClientId,
  offlineAccess: true,
  forceCodeForRefreshToken: true,
});

export class FirebaseService {
  private static instance: FirebaseService;

  public static getInstance(): FirebaseService {
    if (!FirebaseService.instance) {
      FirebaseService.instance = new FirebaseService();
    }
    return FirebaseService.instance;
  }

  // Authentification avec Gmail
  async signInWithGoogle(): Promise<User | null> {
    try {
      // Vérifier si l'appareil supporte Google Play
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

      // Obtenir les tokens de l'utilisateur
      const { idToken, accessToken } = await GoogleSignin.signIn();

      // Créer une credential Firebase
      const googleCredential = auth.GoogleAuthProvider.credential(idToken, accessToken);

      // Connecter l'utilisateur
      const userCredential = await auth().signInWithCredential(googleCredential);

      if (userCredential.user) {
        // Sauvegarder les informations utilisateur dans Firestore
        await this.saveUserData(userCredential.user);
        return this.transformFirebaseUser(userCredential.user);
      }

      return null;
    } catch (error) {
      console.error('Erreur lors de la connexion Google:', error);
      throw error;
    }
  }

  // Déconnexion
  async signOut(): Promise<void> {
    try {
      await GoogleSignin.revokeAccess();
      await GoogleSignin.signOut();
      await auth().signOut();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      throw error;
    }
  }

  // Obtenir l'utilisateur actuel
  async getCurrentUser(): Promise<User | null> {
    try {
      const firebaseUser = auth().currentUser;
      if (firebaseUser) {
        return this.transformFirebaseUser(firebaseUser);
      }
      return null;
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'utilisateur:', error);
      return null;
    }
  }

  // Écouter les changements d'état d'authentification
  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    return auth().onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        const user = await this.transformFirebaseUser(firebaseUser);
        callback(user);
      } else {
        callback(null);
      }
    });
  }

  // Sauvegarder les données utilisateur dans Firestore
  private async saveUserData(firebaseUser: FirebaseAuthTypes.User): Promise<void> {
    try {
      const userData = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        photoURL: firebaseUser.photoURL,
        phoneNumber: firebaseUser.phoneNumber,
        emailVerified: firebaseUser.emailVerified,
        lastSignInTime: new Date(),
        preferences: {
          favoriteTeams: [],
          favoriteStadiums: [],
          language: 'fr',
          notifications: {
            matchReminders: true,
            transportAlerts: true,
            socialNotifications: true,
            newsUpdates: true,
          },
          transportMode: 'all',
          theme: 'auto',
        },
        stats: {
          totalPredictions: 0,
          correctPredictions: 0,
          totalPoints: 0,
          currentStreak: 0,
          bestStreak: 0,
          joinDate: new Date(),
        },
        location: {
          lastKnownLocation: null,
          locationSharing: false,
        },
      };

      await firestore()
        .collection('users')
        .doc(firebaseUser.uid)
        .set(userData, { merge: true });
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des données utilisateur:', error);
      throw error;
    }
  }

  // Transformer un utilisateur Firebase en utilisateur de l'app
  private async transformFirebaseUser(firebaseUser: FirebaseAuthTypes.User): Promise<User> {
    try {
      // Récupérer les données supplémentaires depuis Firestore
      const userDoc = await firestore()
        .collection('users')
        .doc(firebaseUser.uid)
        .get();

      const userData = userDoc.data();

      return {
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || userData?.displayName || '',
        photoURL: firebaseUser.photoURL || userData?.photoURL,
        phoneNumber: firebaseUser.phoneNumber || userData?.phoneNumber,
        emailVerified: firebaseUser.emailVerified,
        isAnonymous: firebaseUser.isAnonymous,
        metadata: {
          creationTime: firebaseUser.metadata.creationTime,
          lastSignInTime: firebaseUser.metadata.lastSignInTime,
        },
        providerData: firebaseUser.providerData.map(provider => ({
          providerId: provider.providerId,
          uid: provider.uid,
          displayName: provider.displayName || '',
          email: provider.email || '',
          phoneNumber: provider.phoneNumber || undefined,
          photoURL: provider.photoURL || undefined,
        })),
        refreshToken: firebaseUser.refreshToken,
        tenantId: firebaseUser.tenantId,
      };
    } catch (error) {
      console.error('Erreur lors de la transformation de l\'utilisateur:', error);
      // Retourner les données de base en cas d'erreur
      return {
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || '',
        photoURL: firebaseUser.photoURL,
        phoneNumber: firebaseUser.phoneNumber,
        emailVerified: firebaseUser.emailVerified,
        isAnonymous: firebaseUser.isAnonymous,
        metadata: {
          creationTime: firebaseUser.metadata.creationTime,
          lastSignInTime: firebaseUser.metadata.lastSignInTime,
        },
        providerData: firebaseUser.providerData.map(provider => ({
          providerId: provider.providerId,
          uid: provider.uid,
          displayName: provider.displayName || '',
          email: provider.email || '',
          phoneNumber: provider.phoneNumber || undefined,
          photoURL: provider.photoURL || undefined,
        })),
        refreshToken: firebaseUser.refreshToken,
        tenantId: firebaseUser.tenantId,
      };
    }
  }

  // Mettre à jour les préférences utilisateur
  async updateUserPreferences(userId: string, preferences: any): Promise<void> {
    try {
      await firestore()
        .collection('users')
        .doc(userId)
        .update({
          preferences: preferences,
          updatedAt: new Date(),
        });
    } catch (error) {
      console.error('Erreur lors de la mise à jour des préférences:', error);
      throw error;
    }
  }

  // Obtenir les préférences utilisateur
  async getUserPreferences(userId: string): Promise<any> {
    try {
      const userDoc = await firestore()
        .collection('users')
        .doc(userId)
        .get();

      return userDoc.data()?.preferences || {};
    } catch (error) {
      console.error('Erreur lors de la récupération des préférences:', error);
      return {};
    }
  }

  // Demander la permission pour les notifications push
  async requestNotificationPermission(): Promise<boolean> {
    try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        const token = await messaging().getToken();
        console.log('Token FCM:', token);
        // Sauvegarder le token dans Firestore
        if (auth().currentUser) {
          await firestore()
            .collection('users')
            .doc(auth().currentUser.uid)
            .update({
              fcmToken: token,
              updatedAt: new Date(),
            });
        }
      }

      return enabled;
    } catch (error) {
      console.error('Erreur lors de la demande de permission de notifications:', error);
      return false;
    }
  }

  // Écouter les notifications push
  onMessage(callback: (message: any) => void): () => void {
    return messaging().onMessage(async (remoteMessage) => {
      callback(remoteMessage);
    });
  }

  // Écouter les notifications en arrière-plan
  onBackgroundMessage(callback: (message: any) => Promise<void>): void {
    messaging().setBackgroundMessageHandler(callback);
  }

  // Obtenir le token FCM
  async getFCMToken(): Promise<string | null> {
    try {
      return await messaging().getToken();
    } catch (error) {
      console.error('Erreur lors de la récupération du token FCM:', error);
      return null;
    }
  }

  // Sauvegarder un pronostic
  async savePrediction(prediction: any): Promise<void> {
    try {
      if (!auth().currentUser) throw new Error('Utilisateur non authentifié');

      await firestore()
        .collection('predictions')
        .doc(prediction.id)
        .set({
          ...prediction,
          userId: auth().currentUser.uid,
          createdAt: new Date(),
        });
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du pronostic:', error);
      throw error;
    }
  }

  // Récupérer les pronostics d'un utilisateur
  async getUserPredictions(userId: string): Promise<any[]> {
    try {
      const predictionsSnapshot = await firestore()
        .collection('predictions')
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .get();

      return predictionsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des pronostics:', error);
      return [];
    }
  }

  // Sauvegarder un post social
  async saveSocialPost(post: any): Promise<void> {
    try {
      if (!auth().currentUser) throw new Error('Utilisateur non authentifié');

      await firestore()
        .collection('social_posts')
        .doc(post.id)
        .set({
          ...post,
          userId: auth().currentUser.uid,
          createdAt: new Date(),
        });
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du post social:', error);
      throw error;
    }
  }

  // Récupérer les posts sociaux
  async getSocialPosts(limit: number = 20): Promise<any[]> {
    try {
      const postsSnapshot = await firestore()
        .collection('social_posts')
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .get();

      return postsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des posts sociaux:', error);
      return [];
    }
  }

  // Télécharger une image
  async uploadImage(uri: string, path: string): Promise<string> {
    try {
      const reference = storage().ref(path);
      await reference.putFile(uri);
      return await reference.getDownloadURL();
    } catch (error) {
      console.error('Erreur lors du téléchargement de l\'image:', error);
      throw error;
    }
  }

  // Supprimer une image
  async deleteImage(path: string): Promise<void> {
    try {
      const reference = storage().ref(path);
      await reference.delete();
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'image:', error);
      throw error;
    }
  }

  // Écouter les changements en temps réel d'une collection
  onCollectionSnapshot<T>(
    collection: string,
    callback: (data: T[]) => void,
    query?: (ref: any) => any
  ): () => void {
    let collectionRef = firestore().collection(collection);

    if (query) {
      collectionRef = query(collectionRef);
    }

    return collectionRef.onSnapshot((snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as T[];
      callback(data);
    });
  }

  // Écouter les changements en temps réel d'un document
  onDocumentSnapshot<T>(
    collection: string,
    docId: string,
    callback: (data: T | null) => void
  ): () => void {
    return firestore()
      .collection(collection)
      .doc(docId)
      .onSnapshot((doc) => {
        if (doc.exists) {
          callback({
            id: doc.id,
            ...doc.data(),
          } as T);
        } else {
          callback(null);
        }
      });
  }
}

// Exporter une instance singleton
export const firebaseService = FirebaseService.getInstance();
export default firebaseService;