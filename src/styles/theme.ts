import { can2025Colors, fontConfig, dimensionConfig, animationConfig } from '@/constants/firebase';

// Système de thème complet pour The Location Stadium Football Morocco 2025
export const theme = {
  // Couleurs principales CAN 2025
  colors: {
    primary: can2025Colors.primary,      // Or
    secondary: can2025Colors.secondary,  // Vert
    accent: can2025Colors.accent,        // Rouge
    background: can2025Colors.background, // Blanc cassé
    surface: can2025Colors.surface,      // Blanc
    text: can2025Colors.text,            // Noir
    textSecondary: can2025Colors.textSecondary, // Gris
    success: can2025Colors.success,      // Vert succès
    warning: can2025Colors.warning,      // Jaune d'alerte
    error: can2025Colors.error,          // Rouge erreur
    info: can2025Colors.info,            // Bleu info

    // Variations pour les interfaces
    primaryLight: can2025Colors.primary + '20',  // Or avec opacité
    primaryDark: can2025Colors.primary + '80',   // Or foncé
    secondaryLight: can2025Colors.secondary + '20', // Vert avec opacité
    accentLight: can2025Colors.accent + '20',     // Rouge avec opacité

    // Couleurs spécifiques aux fonctionnalités
    matchLive: can2025Colors.accent,      // Rouge pour matchs en direct
    matchFinished: can2025Colors.success, // Vert pour matchs terminés
    matchScheduled: can2025Colors.primary, // Or pour matchs programmés

    // Couleurs de fond dégradé
    gradientStart: can2025Colors.primary,
    gradientMiddle: can2025Colors.secondary,
    gradientEnd: can2025Colors.accent,
  },

  // Typographie
  typography: {
    fontFamily: {
      regular: fontConfig.primary.regular,
      medium: fontConfig.primary.medium,
      semiBold: fontConfig.primary.semiBold,
      bold: fontConfig.primary.bold,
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
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.8,
    },
  },

  // Espacement
  spacing: {
    xs: dimensionConfig.spacing.xs,
    sm: dimensionConfig.spacing.sm,
    md: dimensionConfig.spacing.md,
    lg: dimensionConfig.spacing.lg,
    xl: dimensionConfig.spacing.xl,
    xxl: dimensionConfig.spacing.xxl,
  },

  // Bordures et rayons
  borderRadius: {
    none: 0,
    sm: dimensionConfig.borderRadius.small,
    md: dimensionConfig.borderRadius.medium,
    lg: dimensionConfig.borderRadius.large,
    xl: dimensionConfig.borderRadius.extraLarge,
    full: dimensionConfig.borderRadius.round,
  },

  // Ombres
  shadows: {
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 6,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 10,
    },
  },

  // Animations
  animation: {
    duration: animationConfig.duration,
    easing: animationConfig.easing,
  },

  // Layout
  layout: {
    screenPadding: 16,
    cardPadding: 16,
    sectionMargin: 24,
    maxWidth: 500,
    minHeight: 44, // Accessibilité minimum
  },

  // Z-index
  zIndex: {
    base: 0,
    dropdown: 100,
    modal: 200,
    overlay: 300,
    toast: 400,
    tooltip: 500,
  },

  // États des composants
  states: {
    active: {
      opacity: 1,
    },
    inactive: {
      opacity: 0.5,
    },
    disabled: {
      opacity: 0.3,
    },
    loading: {
      opacity: 0.7,
    },
    error: {
      borderColor: can2025Colors.error,
      backgroundColor: can2025Colors.error + '10',
    },
    success: {
      borderColor: can2025Colors.success,
      backgroundColor: can2025Colors.success + '10',
    },
  },

  // Thèmes spécifiques aux fonctionnalités
  match: {
    live: {
      backgroundColor: can2025Colors.accent + '15',
      borderColor: can2025Colors.accent,
      textColor: can2025Colors.accent,
    },
    finished: {
      backgroundColor: can2025Colors.success + '15',
      borderColor: can2025Colors.success,
      textColor: can2025Colors.success,
    },
    scheduled: {
      backgroundColor: can2025Colors.primary + '15',
      borderColor: can2025Colors.primary,
      textColor: can2025Colors.primary,
    },
  },

  transport: {
    bus: {
      color: '#FF6B35',
      icon: 'directions-bus',
    },
    tram: {
      color: '#00A650',
      icon: 'tram',
    },
    train: {
      color: '#1E88E5',
      icon: 'train',
    },
    taxi: {
      color: '#FFC107',
      icon: 'local-taxi',
    },
  },

  tourism: {
    hotel: {
      color: can2025Colors.primary,
      icon: 'hotel',
    },
    restaurant: {
      color: can2025Colors.accent,
      icon: 'restaurant',
    },
    fanzone: {
      color: can2025Colors.secondary,
      icon: 'celebration',
    },
  },
};

// Utilitaires de thème
export const useTheme = () => theme;

export const createThemedStyles = <T extends Record<string, any>>(styles: T) => styles;

// Hook pour les couleurs adaptatives
export const useThemeColors = () => {
  return {
    // Couleurs principales
    primary: theme.colors.primary,
    secondary: theme.colors.secondary,
    accent: theme.colors.accent,
    background: theme.colors.background,
    surface: theme.colors.surface,
    text: theme.colors.text,
    textSecondary: theme.colors.textSecondary,

    // Couleurs d'état
    success: theme.colors.success,
    warning: theme.colors.warning,
    error: theme.colors.error,
    info: theme.colors.info,

    // Variations
    primaryLight: theme.colors.primaryLight,
    primaryDark: theme.colors.primaryDark,
    secondaryLight: theme.colors.secondaryLight,
    accentLight: theme.colors.accentLight,
  };
};

// Hook pour la typographie
export const useThemeTypography = () => {
  return {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSize,
    lineHeight: theme.typography.lineHeight,
  };
};

// Hook pour l'espacement
export const useThemeSpacing = () => {
  return theme.spacing;
};

// Hook pour les animations
export const useThemeAnimation = () => {
  return theme.animation;
};

export default theme;