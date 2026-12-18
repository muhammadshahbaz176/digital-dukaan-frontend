import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppListItem, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { financeService, offlineQueueService, type QueuedOfflineOperation } from '../services';
import { useTheme } from '../theme';

const DEMO_EMPLOYEES = [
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
  onSignOut?: () => void;
}

export function SettingsSyncScreen({
  onBack,
  onOpenEmployees,
  onSignOut,
}: SettingsSyncScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, spacing, toggleTheme } = useTheme();
  const auth = useOptionalAuth();
  const isLive = Boolean(auth?.isAuthenticated);
  const [queue, setQueue] = useState<QueuedOfflineOperation[]>([]);
  const [showQueue, setShowQueue] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [employees, setEmployees] = useState<
    Array<{ name: string; meta: string; role: string; variant: 'paid' | 'neutral' }>
  >(isLive ? [] : DEMO_EMPLOYEES);

  const pendingCount = queue.length;

  useEffect(() => {
    void offlineQueueService.getQueue().then((q) => setQueue(q));
    if (auth?.isAuthenticated) {
      void financeService
        .listEmployees()
        .then((list) => {
          setEmployees(
            list.map((emp) => ({
              name: emp.fullName,
              meta: emp.phone ?? emp.email ?? emp.status,
              role: emp.role.name,
              variant: emp.status === 'active' ? ('paid' as const) : ('neutral' as const),
            })),
          );
        })
        .catch(() => {});
    }
  }, [auth?.isAuthenticated]);

  const handleSyncNow = async () => {
    try {
      setSyncing(true);
      await offlineQueueService.syncNow();
      const updated = await offlineQueueService.getQueue();
      setQueue(updated);
    } catch {
      // Keep queued items intact if still offline
    } finally {
      setSyncing(false);
    }
  };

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
            <AppBadge
              variant={pendingCount > 0 ? 'partial' : 'paid'}
              label={pendingCount > 0 ? `${pendingCount} pending` : 'All synced'}
            />
          </View>
          <AppText variant="bodyMd" color="secondary" style={{ marginTop: spacing.gutterSm }}>
            {pendingCount > 0
              ? `${pendingCount} offline operations saved on this phone. Tap Sync now when internet is stable.`
              : 'All local operations are synced with the Digital Dukaan cloud.'}
          </AppText>
          <View style={[styles.syncActions, { marginTop: spacing.gutterMd }]}>
            <AppButton
              label="🔄  Sync now"
              variant="primary"
              loading={syncing}
              onPress={() => {
                void handleSyncNow();
              }}
              style={styles.flex1}
            />
            <AppButton
              label={showQueue ? 'Hide queue' : 'View queue'}
              variant="secondary"
              onPress={() => setShowQueue((prev) => !prev)}
            />
          </View>
          {showQueue ? (
            <View style={{ marginTop: 12, gap: 6 }}>
              {queue.length === 0 ? (
                <AppText variant="labelSm" color="secondary">
                  Queue is empty.
                </AppText>
              ) : (
                queue.map((op) => (
                  <AppText key={op.operationId} variant="labelSm" color="secondary">
                    • {op.entityType.toUpperCase()} ({new Date(op.createdAt).toLocaleTimeString()})
                  </AppText>
                ))
              )}
            </View>
          ) : null}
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
          {employees.length === 0 ? (
            <AppListItem
              title="No employees added yet"
              subtitle="Tap Manage / + Invite to add staff"
              onPress={onOpenEmployees}
            />
          ) : (
            employees.map((emp, idx) => (
              <AppListItem
                key={`${emp.name}-${idx}`}
                title={emp.name}
                subtitle={emp.meta}
                trailing={<AppBadge variant={emp.variant} label={emp.role} />}
                onPress={onOpenEmployees}
                showDivider={idx < employees.length - 1}
              />
            ))
          )}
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

        {onSignOut ? (
          <AppButton
            label="Sign out"
            variant="destructive"
            fullWidth
            onPress={onSignOut}
          />
        ) : null}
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
