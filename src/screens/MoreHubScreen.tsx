import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { BottomTabBar, type MainTab } from '../components/layout/BottomTabBar';
import { ShopTopBar } from '../components/layout/ShopTopBar';
import { AppCard, AppListItem, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { authService, financeService } from '../services';
import { palette, useTheme } from '../theme';

export interface MoreHubScreenProps {
  shopName?: string;
  branchName?: string;
  showTabBar?: boolean;
  onSelectTab?: (tab: MainTab) => void;
  onOpenCashbook?: () => void;
  onOpenReports?: () => void;
  onOpenPurchases?: () => void;
  onOpenEmployees?: () => void;
  onOpenSettingsSync?: () => void;
}

export function MoreHubScreen({
  shopName,
  branchName,
  showTabBar = true,
  onSelectTab,
  onOpenCashbook,
  onOpenReports,
  onOpenPurchases,
  onOpenEmployees,
  onOpenSettingsSync,
}: MoreHubScreenProps) {
  const { colors, isDark, radius, spacing } = useTheme();
  const auth = useOptionalAuth();
  const isLive = Boolean(auth?.isAuthenticated);
  const [experienceMode, setExperienceMode] = useState<'Simple Mode' | 'Advanced Mode'>(
    'Simple Mode',
  );
  const [branchCount, setBranchCount] = useState<number>(isLive ? 1 : 2);
  const [staffCount, setStaffCount] = useState<number>(isLive ? 1 : 3);

  useEffect(() => {
    if (!auth?.isAuthenticated) return;
    void Promise.all([
      authService.listShops().catch(() => []),
      financeService.listEmployees().catch(() => []),
    ]).then(([shops, emps]) => {
      if (shops.length > 0) setBranchCount(shops.length);
      if (emps.length > 0) setStaffCount(emps.length);
    });
  }, [auth?.isAuthenticated]);

  const ownerFullName = auth?.user?.fullName || (isLive ? 'Shop Owner' : 'Tariq Mahmood');
  const initials = ownerFullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ShopTopBar shopName={shopName} branchName={branchName} />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: spacing.gutterLg,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Dark Forest Owner Card */}
        <View
          style={[
            styles.ownerCard,
            {
              backgroundColor: palette.primaryDarkForest,
              borderRadius: radius.lg,
              padding: spacing.gutterMd,
            },
          ]}
        >
          <View
            style={[
              styles.ownerAvatar,
              { backgroundColor: palette.primaryEmerald, borderRadius: radius.full },
            ]}
          >
            <AppText variant="titleMd" style={{ color: palette.white }}>
              {initials || 'DD'}
            </AppText>
          </View>

          <View style={styles.flex1}>
            <AppText variant="titleMd" style={{ color: palette.white }}>
              {ownerFullName}
            </AppText>
            <AppText variant="labelSm" style={{ color: palette.primary90, marginTop: 2 }}>
              Owner • {branchCount} {branchCount === 1 ? 'Active Branch' : 'Active Branches'}
            </AppText>
          </View>

          <Pressable
            style={[
              styles.editCircle,
              { backgroundColor: palette.primary20, borderRadius: radius.default },
            ]}
          >
            <AppText variant="bodyMd" style={{ color: palette.primary95 }}>
              ✎
            </AppText>
          </Pressable>
        </View>

        {/* Experience Mode Card */}
        <AppCard variant="outlined" style={{ marginTop: spacing.gutterMd }}>
          <AppText variant="titleMd" color="primary">
            Experience mode
          </AppText>
          <AppText variant="bodyMd" color="secondary" style={{ marginTop: 2 }}>
            {experienceMode === 'Simple Mode'
              ? 'Simple Mode: Fast billing, basic stock & khata'
              : 'Advanced Mode: Multi-branch, ledger & tax controls'}
          </AppText>

          <View
            style={[
              styles.modeSwitch,
              {
                backgroundColor: colors.surfaceContainerHigh,
                borderRadius: radius.default,
                marginTop: spacing.gutterMd - 4,
              },
            ]}
          >
            {(['Simple Mode', 'Advanced Mode'] as const).map((mode) => {
              const active = experienceMode === mode;
              return (
                <Pressable
                  key={mode}
                  onPress={() => setExperienceMode(mode)}
                  style={[
                    styles.modeOption,
                    {
                      backgroundColor: active ? colors.surfaceContainer : 'transparent',
                      borderRadius: radius.default,
                    },
                  ]}
                >
                  <AppText
                    variant="labelMd"
                    color={active ? 'primary' : 'secondary'}
                  >
                    {mode}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </AppCard>

        {/* Operations */}
        <AppText
          variant="labelLg"
          color="secondary"
          style={{ marginTop: spacing.gutterLg, marginBottom: spacing.gutterSm }}
        >
          Operations
        </AppText>
        <AppCard variant="outlined" padding={0}>
          <AppListItem
            title="Expenses & Cashbook"
            subtitle="Daily drawer, cash in/out, reconciliation"
            leading={
              <View style={[styles.menuIcon, { backgroundColor: colors.primaryContainer, borderRadius: radius.default }]}>
                <AppText variant="titleMd">💵</AppText>
              </View>
            }
            trailing={<AppText variant="titleMd" color="secondary">›</AppText>}
            onPress={onOpenCashbook}
            showDivider
          />
          <AppListItem
            title="Reports & Analytics"
            subtitle="Net profit, branch comparison, stock value"
            leading={
              <View style={[styles.menuIcon, { backgroundColor: colors.primaryContainer, borderRadius: radius.default }]}>
                <AppText variant="titleMd">📊</AppText>
              </View>
            }
            trailing={<AppText variant="titleMd" color="secondary">›</AppText>}
            onPress={onOpenReports}
            showDivider
          />
          <AppListItem
            title="Purchases & Suppliers"
            subtitle="Receive stock, supplier bills & payments"
            leading={
              <View style={[styles.menuIcon, { backgroundColor: colors.surfaceContainerHigh, borderRadius: radius.default }]}>
                <AppText variant="titleMd">🚚</AppText>
              </View>
            }
            trailing={<AppText variant="titleMd" color="secondary">›</AppText>}
            onPress={onOpenPurchases}
          />
        </AppCard>

        {/* Team & System */}
        <AppText
          variant="labelLg"
          color="secondary"
          style={{ marginTop: spacing.gutterLg, marginBottom: spacing.gutterSm }}
        >
          Team & System
        </AppText>
        <AppCard variant="outlined" padding={0}>
          <AppListItem
            title="Employees & Permissions"
            subtitle={`${staffCount} ${staffCount === 1 ? 'staff member' : 'staff members'} • Roles & devices`}
            leading={
              <View style={[styles.menuIcon, { backgroundColor: colors.surfaceContainerHigh, borderRadius: radius.default }]}>
                <AppText variant="titleMd">👥</AppText>
              </View>
            }
            trailing={<AppText variant="titleMd" color="secondary">›</AppText>}
            onPress={onOpenEmployees}
            showDivider
          />
          <AppListItem
            title="Offline Sync & Settings"
            subtitle="Backup status, tax, language & theme"
            leading={
              <View style={[styles.menuIcon, { backgroundColor: colors.warningContainer, borderRadius: radius.default }]}>
                <AppText variant="titleMd">🔄</AppText>
              </View>
            }
            trailing={<AppText variant="titleMd" color="secondary">›</AppText>}
            onPress={onOpenSettingsSync}
          />
        </AppCard>
      </ScrollView>

      {showTabBar ? (
        <BottomTabBar activeTab="More" onSelectTab={(tab) => onSelectTab?.(tab)} />
      ) : null}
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
  ownerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ownerAvatar: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editCircle: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeSwitch: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  modeOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  menuIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
