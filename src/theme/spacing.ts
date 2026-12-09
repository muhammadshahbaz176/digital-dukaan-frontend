import { Platform, type ViewStyle } from 'react-native';

export const spacing = {
  gutterXs: 4,
  gutterSm: 8,
  gutterMd: 16,
  pageMargin: 16,
  gutterLg: 24,
  section: 24,
  gutterXl: 32,
  touchMin: 48,
} as const;

export const radius = {
  sm: 4,
  default: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const shadows: Record<'none' | 'card' | 'elevated', ViewStyle> = {
  none: {},
  card: Platform.select({
    ios: {
      shadowColor: '#102A27',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
    },
    android: {
      elevation: 1,
    },
    default: {},
  }) as ViewStyle,
  elevated: Platform.select({
    ios: {
      shadowColor: '#102A27',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
    },
    android: {
      elevation: 3,
    },
    default: {},
  }) as ViewStyle,
};
