import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export type BadgeVariant = 'numeric' | 'paid' | 'partial' | 'udhaar' | 'neutral' | 'dot';

export interface AppBadgeProps {
  variant?: BadgeVariant;
  label?: string | number;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export function AppBadge({
  variant = 'neutral',
  label,
  icon,
  style,
}: AppBadgeProps) {
  const { colors, radius, spacing } = useTheme();

  if (variant === 'dot') {
    return (
      <View
        style={[
          styles.dot,
          { backgroundColor: colors.primary, borderRadius: radius.full },
          style,
        ]}
      />
    );
  }

  const configMap: Record<
    Exclude<BadgeVariant, 'dot'>,
    { bg: string; fg: string; prefix?: string }
  > = {
    numeric: { bg: colors.primary, fg: colors.onPrimary },
    paid: { bg: colors.successContainer, fg: colors.onSuccessContainer, prefix: '✓' },
    partial: { bg: colors.warningContainer, fg: colors.onWarningContainer, prefix: '◔' },
    udhaar: { bg: colors.errorContainer, fg: colors.onErrorContainer, prefix: '!' },
    neutral: { bg: colors.surfaceContainerHigh, fg: colors.textPrimary },
  };

  const config = configMap[variant];
  const isNumeric = variant === 'numeric';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: config.bg,
          borderRadius: radius.full,
          paddingHorizontal: isNumeric ? spacing.gutterSm : 10,
          paddingVertical: isNumeric ? 2 : 4,
          minWidth: isNumeric ? 24 : undefined,
        },
        style,
      ]}
    >
      {icon ? (
        <View style={styles.iconSlot}>{icon}</View>
      ) : config.prefix ? (
        <AppText variant="labelSm" style={{ color: config.fg, marginRight: 4 }}>
          {config.prefix}
        </AppText>
      ) : null}
      {label !== undefined && (
        <AppText variant="labelMd" tabularNums={isNumeric} style={{ color: config.fg }}>
          {String(label)}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  iconSlot: {
    marginRight: 4,
  },
  dot: {
    width: 8,
    height: 8,
  },
});
