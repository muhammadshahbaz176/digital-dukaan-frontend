import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ScreenContainer } from '../components/layout/ScreenContainer';
import {
  AppBadge,
  AppButton,
  AppCard,
  AppInput,
  AppListItem,
  AppText,
} from '../components/ui';
import { useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

export function DesignSystemShowcaseScreen() {
  const { isDark, spacing, toggleTheme } = useTheme();
  const [shopName, setShopName] = useState('');

  return (
    <ScreenContainer scrollable>
      <View style={[styles.headerRow, { marginBottom: spacing.gutterLg }]}>
        <View style={styles.headerText}>
          <AppText variant="headlineLg" color="primary">
            Digital Dukaan
          </AppText>
          <AppText variant="bodyMd" color="secondary">
            Design System & Core Components
          </AppText>
        </View>
        <AppButton
          label={isDark ? 'Light mode' : 'Dark mode'}
          variant="secondary"
          onPress={toggleTheme}
        />
      </View>

      {/* KPI Card */}
      <AppText variant="titleMd" color="primary" style={{ marginBottom: spacing.gutterSm }}>
        Card (KPI & Elevated)
      </AppText>
      <AppCard variant="elevated" style={{ marginBottom: spacing.section }}>
        <View style={styles.kpiTop}>
          <AppText variant="bodyMd" color="secondary">
            Today's sales
          </AppText>
          <AppText variant="labelMd" color="success">
            ↗
          </AppText>
        </View>
        <AppText
          variant="headlineLg"
          color="primary"
          tabularNums
          style={{ marginVertical: spacing.gutterXs }}
        >
          {formatPKR(48650)}
        </AppText>
        <AppText variant="labelMd" color="brand">
          +12.4% vs yesterday
        </AppText>
      </AppCard>

      {/* Badges */}
      <AppText variant="titleMd" color="primary" style={{ marginBottom: spacing.gutterSm }}>
        Badges (Feedback)
      </AppText>
      <AppCard variant="outlined" style={{ marginBottom: spacing.section }}>
        <View style={styles.badgeRow}>
          <AppBadge variant="numeric" label={3} />
          <AppBadge variant="paid" label="Paid" />
          <AppBadge variant="partial" label="Partial" />
          <AppBadge variant="udhaar" label="Udhaar" />
          <AppBadge variant="dot" />
        </View>
      </AppCard>

      {/* Buttons */}
      <AppText variant="titleMd" color="primary" style={{ marginBottom: spacing.gutterSm }}>
        Buttons (Actions)
      </AppText>
      <AppCard variant="outlined" style={{ marginBottom: spacing.section }}>
        <View style={styles.buttonGrid}>
          <AppButton label="Create invoice" variant="primary" />
          <AppButton label="Save draft" variant="secondary" />
          <AppButton label="Delete item" variant="destructive" />
          <AppButton label="Complete sale" variant="primary" disabled />
        </View>
      </AppCard>

      {/* Input */}
      <AppText variant="titleMd" color="primary" style={{ marginBottom: spacing.gutterSm }}>
        Input Field (Forms)
      </AppText>
      <AppCard variant="outlined" style={{ marginBottom: spacing.section }}>
        <AppInput
          label="Shop name"
          placeholder="e.g. Bismillah Kiryana Store"
          helperText="Shown on customer receipts and invoices"
          value={shopName}
          onChangeText={setShopName}
        />
      </AppCard>

      {/* List Items */}
      <AppText variant="titleMd" color="primary" style={{ marginBottom: spacing.gutterSm }}>
        List Items
      </AppText>
      <AppCard variant="outlined" padding={0}>
        <AppListItem
          title="Beverages & Tea"
          subtitle="24 products in stock"
          trailing={<AppBadge variant="numeric" label={24} />}
          onPress={() => undefined}
          showDivider
        />
        <AppListItem
          title="Kiryana & Staples"
          subtitle="Saved offline • Will sync"
          trailing={<AppBadge variant="paid" label="Synced" />}
          onPress={() => undefined}
        />
      </AppCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  kpiTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
});
