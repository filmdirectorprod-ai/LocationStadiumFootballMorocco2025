import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { I18nManager, View, Text } from 'react-native';
import { MMKV } from 'react-native-mmkv';
import { languageConfig } from '@/constants/firebase';

// Configuration MMKV pour le stockage local
const storage = new MMKV();

// Contexte RTL
interface RTLContextType {
  isRTL: boolean;
  language: 'fr' | 'ar' | 'en';
  setLanguage: (lang: 'fr' | 'ar' | 'en') => void;
  toggleRTL: () => void;
}

const RTLContext = createContext<RTLContextType | undefined>(undefined);

// Provider RTL
interface RTLProviderProps {
  children: ReactNode;
}

export const RTLProvider: React.FC<RTLProviderProps> = ({ children }) => {
  const [isRTL, setIsRTL] = useState(I18nManager.isRTL);
  const [language, setLanguageState] = useState<'fr' | 'ar' | 'en'>('fr');

  // Charger la langue sauvegardée
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const savedLanguage = storage.getString('user_language');
        if (savedLanguage && ['fr', 'ar', 'en'].includes(savedLanguage)) {
          setLanguageState(savedLanguage as 'fr' | 'ar' | 'en');
          const rtl = savedLanguage === 'ar';
          setIsRTL(rtl);

          if (I18nManager.isRTL !== rtl) {
            I18nManager.forceRTL(rtl);
            // Note: Dans une vraie app, il faudrait redémarrer l'app pour appliquer le RTL
          }
        }
      } catch (error) {
        console.error('Erreur lors du chargement de la langue:', error);
      }
    };

    loadLanguage();
  }, []);

  // Sauvegarder la langue
  const setLanguage = async (lang: 'fr' | 'ar' | 'en') => {
    try {
      storage.set('user_language', lang);
      setLanguageState(lang);

      const rtl = lang === 'ar';
      setIsRTL(rtl);

      if (I18nManager.isRTL !== rtl) {
        I18nManager.forceRTL(rtl);
        // Dans une vraie app, redémarrer l'application
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde de la langue:', error);
    }
  };

  // Basculer entre RTL et LTR
  const toggleRTL = () => {
    const newRTL = !isRTL;
    setIsRTL(newRTL);

    if (newRTL) {
      setLanguage('ar');
    } else {
      setLanguage('fr');
    }
  };

  const value: RTLContextType = {
    isRTL,
    language,
    setLanguage,
    toggleRTL,
  };

  return (
    <RTLContext.Provider value={value}>
      <View style={{ flex: 1, flexDirection: isRTL ? 'row-reverse' : 'row' }}>
        {children}
      </View>
    </RTLContext.Provider>
  );
};

// Hook pour utiliser le contexte RTL
export const useRTL = () => {
  const context = useContext(RTLContext);
  if (!context) {
    throw new Error('useRTL must be used within an RTLProvider');
  }
  return context;
};

// Composant de texte avec support RTL
interface RTLTextProps {
  children: ReactNode;
  style?: any;
  variant?: 'primary' | 'secondary' | 'accent' | 'text' | 'textSecondary';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'huge';
  weight?: 'regular' | 'medium' | 'semiBold' | 'bold';
  align?: 'left' | 'center' | 'right' | 'auto';
  numberOfLines?: number;
}

export const RTLText: React.FC<RTLTextProps> = ({
  children,
  style,
  variant = 'text',
  size = 'md',
  weight = 'regular',
  align = 'auto',
  numberOfLines,
}) => {
  const { isRTL } = useRTL();
  const colors = {
    primary: '#D4AF37',
    secondary: '#228B22',
    accent: '#DC143C',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    text: '#1C1C1C',
    textSecondary: '#666666',
    success: '#28A745',
    warning: '#FFC107',
    error: '#DC3545',
    info: '#17A2B8',
  };

  const typography = {
    fontFamily: {
      regular: 'Poppins-Regular',
      medium: 'Poppins-Medium',
      semiBold: 'Poppins-SemiBold',
      bold: 'Poppins-Bold',
    },
    fontSize: {
      xs: 10,
      sm: 12,
      md: 14,
      lg: 16,
      xl: 18,
      xxl: 20,
      xxxl: 24,
      huge: 32,
      massive: 48,
    },
  };

  const getVariantColor = () => {
    switch (variant) {
      case 'primary':
        return { color: colors.primary };
      case 'secondary':
        return { color: colors.secondary };
      case 'accent':
        return { color: colors.accent };
      case 'textSecondary':
        return { color: colors.textSecondary };
      case 'text':
      default:
        return { color: colors.text };
    }
  };

  const getSizeStyle = () => {
    return { fontSize: typography.fontSize[size] };
  };

  const getWeightStyle = () => {
    return { fontFamily: typography.fontFamily[weight] };
  };

  const getAlignStyle = () => {
    if (align === 'auto') {
      return { textAlign: isRTL ? 'right' : 'left' };
    }
    return { textAlign: align };
  };

  return (
    <Text
      style={[
        getVariantColor(),
        getSizeStyle(),
        getWeightStyle(),
        getAlignStyle(),
        isRTL && { writingDirection: 'rtl' as any },
        style,
      ]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
};

// Composant de conteneur avec support RTL
interface RTLViewProps {
  children: ReactNode;
  style?: any;
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
}

export const RTLView: React.FC<RTLViewProps> = ({
  children,
  style,
  direction = 'row',
}) => {
  const { isRTL } = useRTL();

  const getDirectionStyle = () => {
    if (direction === 'row' && isRTL) {
      return { flexDirection: 'row-reverse' as const };
    }
    if (direction === 'row-reverse' && !isRTL) {
      return { flexDirection: 'row' as const };
    }
    return { flexDirection: direction as any };
  };

  return (
    <View style={[getDirectionStyle(), style]}>
      {children}
    </View>
  );
};

// Utilitaires de traduction
export const translate = (key: string, language: 'fr' | 'ar' | 'en'): string => {
  const translations: Record<string, Record<string, string>> = {
    // Navigation
    'nav.home': { fr: 'Accueil', ar: 'الرئيسية', en: 'Home' },
    'nav.matches': { fr: 'Matchs', ar: 'المباريات', en: 'Matches' },
    'nav.map': { fr: 'Carte', ar: 'الخريطة', en: 'Map' },
    'nav.predictions': { fr: 'Pronostics', ar: 'التوقعات', en: 'Predictions' },
    'nav.social': { fr: 'Social', ar: 'اجتماعي', en: 'Social' },
    'nav.profile': { fr: 'Profil', ar: 'الملف الشخصي', en: 'Profile' },

    // Actions communes
    'common.save': { fr: 'Sauvegarder', ar: 'حفظ', en: 'Save' },
    'common.cancel': { fr: 'Annuler', ar: 'إلغاء', en: 'Cancel' },
    'common.delete': { fr: 'Supprimer', ar: 'حذف', en: 'Delete' },
    'common.edit': { fr: 'Modifier', ar: 'تعديل', en: 'Edit' },
    'common.share': { fr: 'Partager', ar: 'مشاركة', en: 'Share' },
    'common.loading': { fr: 'Chargement...', ar: 'جار التحميل...', en: 'Loading...' },

    // Matchs
    'match.live': { fr: 'En direct', ar: 'مباشر', en: 'Live' },
    'match.finished': { fr: 'Terminé', ar: 'انتهى', en: 'Finished' },
    'match.scheduled': { fr: 'Programmé', ar: 'مجدول', en: 'Scheduled' },
    'match.group': { fr: 'Groupe', ar: 'مجموعة', en: 'Group' },
    'match.quarter_final': { fr: 'Quart de finale', ar: 'ربع النهائي', en: 'Quarter Final' },
    'match.semi_final': { fr: 'Demi-finale', ar: 'نصف النهائي', en: 'Semi Final' },
    'match.final': { fr: 'Finale', ar: 'النهائي', en: 'Final' },

    // Transport
    'transport.bus': { fr: 'Bus', ar: 'حافلة', en: 'Bus' },
    'transport.tram': { fr: 'Tramway', ar: 'ترام', en: 'Tram' },
    'transport.train': { fr: 'Train', ar: 'قطار', en: 'Train' },
    'transport.taxi': { fr: 'Taxi', ar: 'سيارة أجرة', en: 'Taxi' },

    // Tourisme
    'tourism.hotel': { fr: 'Hôtel', ar: 'فندق', en: 'Hotel' },
    'tourism.restaurant': { fr: 'Restaurant', ar: 'مطعم', en: 'Restaurant' },
    'tourism.fanzone': { fr: 'Fan Zone', ar: 'منطقة المشجعين', en: 'Fan Zone' },

    // Pronostics
    'predictions.points': { fr: 'Points', ar: 'نقاط', en: 'Points' },
    'predictions.accuracy': { fr: 'Précision', ar: 'الدقة', en: 'Accuracy' },
    'predictions.rank': { fr: 'Rang', ar: 'الترتيب', en: 'Rank' },
  };

  return translations[key]?.[language] || key;
};

// Hook pour les traductions
export const useTranslation = () => {
  const { language } = useRTL();

  return {
    t: (key: string) => translate(key, language),
    language,
    isRTL: language === 'ar',
  };
};

export default RTLProvider;