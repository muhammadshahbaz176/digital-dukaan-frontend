import React from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

export type CardVariant = 'outlined' | 'elevated' | 'filled';

export interface AppCardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  onPress?: () => void;
  padding?: number;
  style?: ViewStyle;
}

export function AppCard({
  children,
  variant = 'outlined',
  onPress,
  padding,
  style,
}: AppCardProps) {
  const { colors, radius, shadows, spacing } = useTheme();
  const cardPadding = padding ?? spacing.gutterMd;

  const baseStyle: ViewStyle = {
    backgroundColor:
      variant === 'filled' ? colors.surfaceContainerHigh : colors.surfaceContainer,
    borderRadius: radius.md,
    padding: cardPadding,
    borderWidth: variant === 'outlined' ? 1 : 0,
    borderColor: variant === 'outlined' ? colors.border : 'transparent',
    ...(variant === 'elevated' ? shadows.elevated : shadows.none),
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.card,
          baseStyle,
          pressed ? { opacity: 0.92 } : undefined,
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[styles.card, baseStyle, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
});
