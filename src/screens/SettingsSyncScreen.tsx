import React from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppListItem, AppText } from '../components/ui';
import { useTheme } from '../theme';

const EMPLOYEES = [
  {
    name: 'Tariq Mahmood',
    meta: 'Samsung A54 • Full access',
    role: 'Owner',
    variant: 'paid' as const,
  },
  {
    name: 'Usman Ali',
    meta: 'POS & Khata receive only',
    role: 'Cashier',
    variant: 'paid' as const,
  },
  {
    name: 'Bilal Khan',
    meta: 'Stock, Purchases & Expiry',
    role: 'Inventory',
    variant: 'neutral' as const,
  },
];

export interface SettingsSyncScreenProps {
  onBack?: () => void;
  onOpenEmployees?: () => void;
}

export function SettingsSyncScreen({ onBack, onOpenEmployees }: SettingsSyncScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, spacing, toggleTheme } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 8,
            paddingHorizontal: spacing.pageMargin,
            paddingBottom: 12,
            backgroundColor: colors.surfaceContainer,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          style={[styles.backBtn, { minWidth: spacing.touchMin, minHeight: spacing.touchMin }]}
        >
          <AppText variant="headlineMd" color="primary">
            ←
          </AppText>
        </Pressable>

        <View style={styles.flex1}>
          <AppText variant="titleLg" color="primary">
            Settings & Sync
          </AppText>
          <AppText variant="labelSm" color="secondary">
            Team, offline queue & preferences
          </AppText>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: insets.bottom + spacing.gutterLg,
          gap: spacing.gutterMd,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Offline Sync Card */}
        <AppCard variant="outlined">
          <View style={styles.rowBetween}>
            <AppText variant="titleMd" color="primary">
              🔄 Offline sync status
            </AppText>
            <AppBadge variant="partial" label="2 pending" />
          </View>
          <AppText variant="bodyMd" color="secondary" style={{ marginTop: spacing.gutterSm }}>
            2 offline invoices saved on this phone. Tap Sync now when internet is stable.
          </AppText>
          <View style={[styles.syncActions, { marginTop: spacing.gutterMd }]}>
            <AppButton label="🔄  Sync now" variant="primary" style={styles.flex1} />
            <AppButton label="View queue" variant="secondary" />
          </View>
        </AppCard>

        {/* Employees & Roles */}
        <View style={styles.rowBetween}>
          <AppText variant="titleMd" color="primary">
            Employees & roles
          </AppText>
          <Pressable onPress={onOpenEmployees}>
            <AppText variant="labelLg" color="brand">
              Manage / + Invite
            </AppText>
          </Pressable>
        </View>

        <AppCard variant="outlined" padding={0}>
          {EMPLOYEES.map((emp, idx) => (
            <AppListItem
              key={emp.name}
              title={emp.name}
              subtitle={emp.meta}
              trailing={<AppBadge variant={emp.variant} label={emp.role} />}
              onPress={onOpenEmployees}
              showDivider={idx < EMPLOYEES.length - 1}
            />
          ))}
        </AppCard>

        {/* Preferences */}
        <AppText variant="titleMd" color="primary">
          Preferences
        </AppText>
        <AppCard variant="outlined" padding={0}>
          <AppListItem
            title="Language"
            subtitle="English (Pakistan)"
            trailing={<AppText variant="labelLg" color="brand">Change</AppText>}
            onPress={() => undefined}
            showDivider
          />
          <AppListItem
            title="Theme"
            subtitle={isDark ? 'Dark (Night Counter)' : 'Light (Daylight Counter)'}
            trailing={
              <AppText variant="labelLg" color="brand">
                {isDark ? 'Preview Light' : 'Preview Dark'}
              </AppText>
            }
            onPress={toggleTheme}
            showDivider
          />
          <AppListItem
            title="Subscription"
            subtitle="Pro Multi-Branch • Active"
            trailing={<AppText variant="titleMd" color="secondary">›</AppText>}
            onPress={() => undefined}
          />
        </AppCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex1: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    gap: 8,
  },
  backBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  syncActions: {
    flexDirection: 'row',
    gap: 10,
  },
});
