import React from 'react';
import { Text, type TextProps } from 'react-native';
import { tabularNumsStyle, type TypographyVariant, useTheme } from '../../theme';

export type TextColorRole =
  | 'primary'
  | 'secondary'
  | 'inverse'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: TextColorRole;
  tabularNums?: boolean;
}

export function AppText({
  variant = 'bodyMd',
  color = 'primary',
  tabularNums = false,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { colors, typography } = useTheme();

  const colorMap: Record<TextColorRole, string> = {
    primary: colors.textPrimary,
    secondary: colors.textSecondary,
    inverse: colors.textInverse,
    brand: colors.primary,
    success: colors.success,
    warning: colors.onWarningContainer,
    error: colors.error,
  };

  return (
    <Text
      style={[
        typography[variant],
        { color: colorMap[color] },
        tabularNums ? tabularNumsStyle : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
