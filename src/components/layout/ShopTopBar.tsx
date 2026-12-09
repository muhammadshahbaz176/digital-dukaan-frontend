import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppBadge } from '../ui/AppBadge';
import { AppText } from '../ui/AppText';
import { BrandLogo } from '../ui/BrandLogo';

export interface ShopTopBarProps {
  shopName?: string;
  branchName?: string;
  syncLabel?: string;
}

export function ShopTopBar({
  shopName = 'Al-Madina Kiryana',
  branchName = 'Saddar Branch',
  syncLabel = 'Synced',
}: ShopTopBarProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, spacing, toggleTheme } = useTheme();

  return (
    <View
      style={[
        styles.topBar,
        {
          paddingTop: insets.top + 8,
          paddingHorizontal: spacing.pageMargin,
          paddingBottom: 12,
          backgroundColor: colors.surfaceContainer,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.shopSelector}>
        <BrandLogo size={36} variant="roundedSquare" />
        <View style={styles.shopTextWrap}>
          <AppText variant="labelLg" color="primary" numberOfLines={1}>
            {shopName} ⌄
          </AppText>
          <AppText variant="labelSm" color="secondary" numberOfLines={1}>
            {branchName}
          </AppText>
        </View>
      </View>

      <View style={styles.actions}>
        <AppBadge variant="paid" label={syncLabel} />
        <Pressable
          onPress={toggleTheme}
          accessibilityRole="button"
          accessibilityLabel="Toggle theme"
          style={[styles.iconCircle, { backgroundColor: colors.surface }]}
        >
          <AppText variant="bodyMd">{isDark ? '☀' : '☾'}</AppText>
        </Pressable>
        <View style={[styles.iconCircle, { backgroundColor: colors.surface }]}>
          <AppText variant="bodyMd">🔔</AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  shopSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  shopTextWrap: {
    marginLeft: 10,
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
