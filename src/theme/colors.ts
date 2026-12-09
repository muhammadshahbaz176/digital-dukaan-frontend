export const palette = {
  // Primary tonal scale
  primary10: '#002116',
  primary20: '#003828',
  primary30: '#005138',
  primary40: '#006C50',
  primary50: '#008865',
  primary60: '#18A47C',
  primary70: '#42BF95',
  primary90: '#80F8CB',
  primary95: '#BCFFE1',

  // Brand accents
  primary: '#006C50',
  primaryContainer: '#BCFFE1',
  primaryEmerald: '#16A37B',
  primaryDarkForest: '#102A27',
  secondary: '#102A27',
  secondaryContainer: '#DAF7F1',

  // Neutrals & surfaces
  surface: '#F5F7F5',
  mainBackground: '#F5F7F5',
  surfaceContainer: '#FFFFFF',
  cardBackground: '#FFFFFF',
  surfaceContainerHigh: '#E7F4ED',
  primaryText: '#17231F',
  secondaryText: '#75817C',
  outline: '#75817C',
  outlineVariant: '#E5EBE7',
  border: '#E5EBE7',

  // Warning
  warning: '#F0A64A',
  warning95: '#FFEEDF',
  warningText: '#8A4B08',

  // Error / Udhaar
  error: '#AC3231',
  errorBrand: '#D9534F',
  error10: '#410002',
  error90: '#FFDAD7',
  error95: '#FFEDEB',
  errorContainer: '#FFEDEB',

  // Pure
  white: '#FFFFFF',
  black: '#000000',
} as const;

export interface ThemeColors {
  primary: string;
  primaryEmerald: string;
  primaryContainer: string;
  onPrimary: string;
  onPrimaryContainer: string;

  secondary: string;
  secondaryContainer: string;
  onSecondary: string;
  onSecondaryContainer: string;

  background: string;
  surface: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;

  textPrimary: string;
  textSecondary: string;
  textInverse: string;

  border: string;
  outline: string;

  success: string;
  successContainer: string;
  onSuccessContainer: string;

  warning: string;
  warningContainer: string;
  onWarningContainer: string;

  error: string;
  errorBrand: string;
  errorContainer: string;
  onErrorContainer: string;

  disabledBg: string;
  disabledText: string;
}

export const lightColors: ThemeColors = {
  primary: palette.primary,
  primaryEmerald: palette.primaryEmerald,
  primaryContainer: palette.primaryContainer,
  onPrimary: palette.white,
  onPrimaryContainer: palette.primary30,

  secondary: palette.secondary,
  secondaryContainer: palette.secondaryContainer,
  onSecondary: palette.white,
  onSecondaryContainer: palette.primaryDarkForest,

  background: palette.mainBackground,
  surface: palette.surface,
  surfaceContainer: palette.surfaceContainer,
  surfaceContainerHigh: palette.surfaceContainerHigh,

  textPrimary: palette.primaryText,
  textSecondary: palette.secondaryText,
  textInverse: palette.white,

  border: palette.border,
  outline: palette.outline,

  success: palette.primaryEmerald,
  successContainer: palette.primary95,
  onSuccessContainer: palette.primary30,

  warning: palette.warning,
  warningContainer: palette.warning95,
  onWarningContainer: palette.warningText,

  error: palette.error,
  errorBrand: palette.errorBrand,
  errorContainer: palette.errorContainer,
  onErrorContainer: palette.error,

  disabledBg: '#9AC0B5',
  disabledText: palette.white,
};

export const darkColors: ThemeColors = {
  primary: palette.primary70,
  primaryEmerald: palette.primaryEmerald,
  primaryContainer: palette.primary20,
  onPrimary: palette.primary10,
  onPrimaryContainer: palette.primary95,

  secondary: palette.primary90,
  secondaryContainer: '#153631',
  onSecondary: palette.primary10,
  onSecondaryContainer: palette.secondaryContainer,

  background: '#0B1412',
  surface: '#0F1B18',
  surfaceContainer: '#152421',
  surfaceContainerHigh: '#1C302B',

  textPrimary: '#F0F5F2',
  textSecondary: '#9BA8A3',
  textInverse: palette.primary10,

  border: '#253833',
  outline: '#86948F',

  success: palette.primary70,
  successContainer: '#113A2D',
  onSuccessContainer: palette.primary90,

  warning: palette.warning,
  warningContainer: '#3B2710',
  onWarningContainer: '#FFD59E',

  error: '#F26B6A',
  errorBrand: palette.errorBrand,
  errorContainer: '#411313',
  onErrorContainer: palette.error90,

  disabledBg: '#26443B',
  disabledText: '#7D968E',
};
