import React, { createContext, useContext, ReactNode } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { can2025Colors } from '@/constants/firebase';
import { theme } from '@/styles/theme';

// Contexte du thème
const ThemeContext = createContext(theme);

// Provider du thème
interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  return (
    <ThemeContext.Provider value={theme}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={theme.colors.primary}
      />
      {children}
    </ThemeContext.Provider>
  );
};

// Hook pour utiliser le thème
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Hook pour les couleurs
export const useThemeColors = () => {
  return useTheme().colors;
};

// Hook pour la typographie
export const useThemeTypography = () => {
  return useTheme().typography;
};

// Hook pour l'espacement
export const useThemeSpacing = () => {
  return useTheme().spacing;
};

// Hook pour les animations
export const useThemeAnimation = () => {
  return useTheme().animation;
};

// Hook pour les ombres
export const useThemeShadows = () => {
  return useTheme().shadows;
};

// Hook pour les états
export const useThemeStates = () => {
  return useTheme().states;
};

// Composant de conteneur thématique
interface ThemedViewProps {
  children: ReactNode;
  style?: any;
  variant?: 'primary' | 'secondary' | 'surface' | 'background';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  margin?: 'none' | 'sm' | 'md' | 'lg';
}

export const ThemedView: React.FC<ThemedViewProps> = ({
  children,
  style,
  variant = 'background',
  padding = 'none',
  margin = 'none',
}) => {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();

  const getVariantStyle = () => {
    switch (variant) {
      case 'primary':
        return { backgroundColor: colors.primary };
      case 'secondary':
        return { backgroundColor: colors.secondary };
      case 'surface':
        return { backgroundColor: colors.surface };
      case 'background':
      default:
        return { backgroundColor: colors.background };
    }
  };

  const getPaddingStyle = () => {
    switch (padding) {
      case 'sm':
        return { padding: spacing.sm };
      case 'md':
        return { padding: spacing.md };
      case 'lg':
        return { padding: spacing.lg };
      case 'none':
      default:
        return { padding: 0 };
    }
  };

  const getMarginStyle = () => {
    switch (margin) {
      case 'sm':
        return { margin: spacing.sm };
      case 'md':
        return { margin: spacing.md };
      case 'lg':
        return { margin: spacing.lg };
      case 'none':
      default:
        return { margin: 0 };
    }
  };

  return (
    <View
      style={[
        getVariantStyle(),
        getPaddingStyle(),
        getMarginStyle(),
        style,
      ]}
    >
      {children}
    </View>
  );
};

// Composant de texte thématique
interface ThemedTextProps {
  children: ReactNode;
  style?: any;
  variant?: 'primary' | 'secondary' | 'accent' | 'text' | 'textSecondary';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'huge';
  weight?: 'regular' | 'medium' | 'semiBold' | 'bold';
  align?: 'left' | 'center' | 'right';
  numberOfLines?: number;
}

export const ThemedText: React.FC<ThemedTextProps> = ({
  children,
  style,
  variant = 'text',
  size = 'md',
  weight = 'regular',
  align = 'left',
  numberOfLines,
}) => {
  const colors = useThemeColors();
  const typography = useThemeTypography();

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
    return { textAlign: align };
  };

  return (
    <Text
      style={[
        getVariantColor(),
        getSizeStyle(),
        getWeightStyle(),
        getAlignStyle(),
        style,
      ]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
};

// Composant de bouton thématique
interface ThemedButtonProps {
  title: string;
  onPress: () => void;
  style?: any;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
}

export const ThemedButton: React.FC<ThemedButtonProps> = ({
  title,
  onPress,
  style,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
}) => {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  const shadows = useThemeShadows();

  const getVariantStyle = () => {
    const baseStyle = {
      borderRadius: theme.borderRadius.md,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      flexDirection: 'row' as const,
      ...shadows.md,
    };

    switch (variant) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: disabled ? colors.textSecondary : colors.primary,
        };
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: disabled ? colors.textSecondary : colors.secondary,
        };
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderColor: disabled ? colors.textSecondary : colors.primary,
        };
      case 'ghost':
        return {
          ...baseStyle,
          backgroundColor: 'transparent',
          borderWidth: 0,
        };
      default:
        return baseStyle;
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return {
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          minHeight: 36,
        };
      case 'large':
        return {
          paddingHorizontal: spacing.xl,
          paddingVertical: spacing.lg,
          minHeight: 56,
        };
      case 'medium':
      default:
        return {
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          minHeight: 44,
        };
    }
  };

  const getTextColor = () => {
    if (disabled) return colors.surface;

    switch (variant) {
      case 'outline':
      case 'ghost':
        return colors.primary;
      default:
        return colors.surface;
    }
  };

  return (
    <TouchableOpacity
      onPress={disabled || loading ? undefined : onPress}
      activeOpacity={0.8}
      style={[getVariantStyle(), getSizeStyle(), style]}
    >
      {icon && !loading && (
        <Icon name={icon} size={20} color={getTextColor()} style={{ marginRight: 8 }} />
      )}

      {loading && (
        <ActivityIndicator size="small" color={getTextColor()} style={{ marginRight: 8 }} />
      )}

      <ThemedText
        variant={variant === 'outline' || variant === 'ghost' ? 'primary' : 'text'}
        size={size === 'small' ? 'sm' : size === 'large' ? 'lg' : 'md'}
        weight="semiBold"
        style={{ color: getTextColor() }}
      >
        {loading ? 'Chargement...' : title}
      </ThemedText>
    </TouchableOpacity>
  );
};

// Composant de carte thématique
interface ThemedCardProps {
  children: ReactNode;
  style?: any;
  variant?: 'elevated' | 'outlined' | 'filled';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const ThemedCard: React.FC<ThemedCardProps> = ({
  children,
  style,
  variant = 'elevated',
  padding = 'md',
}) => {
  const colors = useThemeColors();
  const spacing = useThemeSpacing();
  const shadows = useThemeShadows();

  const getVariantStyle = () => {
    const baseStyle = {
      borderRadius: theme.borderRadius.lg,
      ...spacing[padding],
    };

    switch (variant) {
      case 'elevated':
        return {
          ...baseStyle,
          backgroundColor: colors.surface,
          ...shadows.md,
        };
      case 'outlined':
        return {
          ...baseStyle,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.textSecondary + '20',
        };
      case 'filled':
        return {
          ...baseStyle,
          backgroundColor: colors.background,
        };
      default:
        return baseStyle;
    }
  };

  return (
    <View style={[getVariantStyle(), style]}>
      {children}
    </View>
  );
};

export default ThemeProvider;