import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Services
import { firebaseService } from '@/services/firebase';

// Constants
import { can2025Colors, appConfig } from '@/constants/firebase';

// Types
import { RootStackParamList } from '@/types/navigation';

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;
type LoginScreenRouteProp = RouteProp<RootStackParamList, 'Login'>;

interface Props {
  navigation: LoginScreenNavigationProp;
  route: LoginScreenRouteProp;
}

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      const user = await firebaseService.signInWithGoogle();
      if (user) {
        // L'utilisateur est automatiquement redirigé vers l'écran principal
        console.log('Connexion réussie avec Google');
      }
    } catch (error: any) {
      console.error('Erreur de connexion Google:', error);
      Alert.alert(
        'Erreur de connexion',
        'Impossible de se connecter avec Google. Veuillez réessayer.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Erreur', 'Veuillez saisir votre email et mot de passe.');
      return;
    }

    try {
      setIsLoading(true);
      // TODO: Implémenter la connexion par email avec Firebase Auth
      Alert.alert('Info', 'Connexion par email sera bientôt disponible.');
    } catch (error: any) {
      console.error('Erreur de connexion email:', error);
      Alert.alert('Erreur', 'Email ou mot de passe incorrect.');
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToRegister = () => {
    navigation.navigate('Register');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Logo et titre */}
        <View style={styles.headerContainer}>
          <View style={styles.logoContainer}>
            <Icon name="sports-soccer" size={80} color={can2025Colors.primary} />
          </View>
          <Text style={styles.title}>{appConfig.name}</Text>
          <Text style={styles.subtitle}>Coupe d'Afrique des Nations 2025</Text>
          <Text style={styles.description}>
            Votre guide complet pour la CAN Maroc 2025
          </Text>
        </View>

        {/* Formulaire de connexion */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Connexion</Text>

          {/* Bouton Google */}
          <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGoogleSignIn}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={can2025Colors.surface} />
            ) : (
              <>
                <Icon name="email" size={20} color={can2025Colors.surface} />
                <Text style={styles.googleButtonText}>
                  Continuer avec Gmail
                </Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Champs email et mot de passe */}
          <View style={styles.inputContainer}>
            <Icon name="email" size={20} color={can2025Colors.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={can2025Colors.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Icon name="lock" size={20} color={can2025Colors.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Mot de passe"
              placeholderTextColor={can2025Colors.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeIcon}
            >
              <Icon
                name={showPassword ? 'visibility-off' : 'visibility'}
                size={20}
                color={can2025Colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.signInButton}
            onPress={handleEmailSignIn}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={can2025Colors.surface} />
            ) : (
              <Text style={styles.signInButtonText}>Se connecter</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.forgotPasswordContainer}>
            <Text style={styles.forgotPasswordText}>
              Mot de passe oublié ?
            </Text>
          </TouchableOpacity>
        </View>

        {/* Inscription */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>
            Pas encore de compte ?{' '}
            <Text style={styles.registerText} onPress={navigateToRegister}>
              S'inscrire
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: can2025Colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: can2025Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    fontFamily: 'Poppins-Medium',
    color: can2025Colors.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  formContainer: {
    backgroundColor: can2025Colors.surface,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  formTitle: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: can2025Colors.text,
    textAlign: 'center',
    marginBottom: 24,
  },
  googleButton: {
    backgroundColor: can2025Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: can2025Colors.primary,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  googleButtonText: {
    color: can2025Colors.surface,
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    marginLeft: 12,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: can2025Colors.textSecondary,
    opacity: 0.3,
  },
  dividerText: {
    color: can2025Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    marginHorizontal: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: can2025Colors.textSecondary,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    backgroundColor: can2025Colors.background,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: can2025Colors.text,
  },
  eyeIcon: {
    padding: 4,
  },
  signInButton: {
    backgroundColor: can2025Colors.accent,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  signInButtonText: {
    color: can2025Colors.surface,
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
  },
  forgotPasswordContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  forgotPasswordText: {
    color: can2025Colors.primary,
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    color: can2025Colors.textSecondary,
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
  },
  registerText: {
    color: can2025Colors.primary,
    fontFamily: 'Poppins-Bold',
  },
});

export default LoginScreen;