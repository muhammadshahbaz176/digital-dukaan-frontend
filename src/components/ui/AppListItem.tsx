import React from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export interface AppListItemProps {
  title: string;
  subtitle?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  onPress?: () => void;
  showDivider?: boolean;
  style?: ViewStyle;
}

export function AppListItem({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  showDivider = false,
  style,
}: AppListItemProps) {
  const { colors, spacing } = useTheme();

  const content = (
    <View
      style={[
        styles.row,
        {
          minHeight: spacing.touchMin,
          paddingHorizontal: spacing.gutterMd,
          paddingVertical: spacing.gutterSm + 4,
          borderBottomWidth: showDivider ? 1 : 0,
          borderBottomColor: colors.border,
        },
        style,
      ]}
    >
      {leading ? <View style={styles.leading}>{leading}</View> : null}

      <View style={styles.textBlock}>
        <AppText variant="titleMd" color="primary" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="bodyMd" color="secondary" numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [
          pressed ? { backgroundColor: colors.surfaceContainerHigh } : undefined,
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  leading: {
    marginRight: 12,
  },
  textBlock: {
    flex: 1,
    justifyContent: 'center',
  },
  subtitle: {
    marginTop: 2,
  },
  trailing: {
    marginLeft: 12,
  },
});
