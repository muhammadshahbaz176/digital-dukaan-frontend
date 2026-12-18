import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { BottomTabBar, type MainTab } from '../components/layout/BottomTabBar';
import { ShopTopBar } from '../components/layout/ShopTopBar';
import { AppBadge, AppButton, AppCard, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { type DashboardReport, reportsService, type SaleRecord, salesService } from '../services';
import { palette, useTheme } from '../theme';
import { formatDisplayDate, formatPKR } from '../utils/formatters';

const SALES_TREND = [
  { day: 'Thu', heightPct: 45 },
  { day: 'Fri', heightPct: 72 },
  { day: 'Sat', heightPct: 86 },
  { day: 'Sun', heightPct: 68 },
  { day: 'Mon', heightPct: 58 },
  { day: 'Tue', heightPct: 76 },
  { day: 'Today', heightPct: 92, isToday: true },
];

const RECENT_TX = [
  {
    id: '1',
    customer: 'Walk-in Customer',
    meta: 'INV-1042 • 2:15 PM • Cash',
    amount: 3450,
    status: 'paid' as const,
    statusLabel: 'Paid',
  },
  {
    id: '2',
    customer: 'Haji Abdul Rehman',
    meta: 'INV-1041 • 1:40 PM • Rs. 2,000 paid',
    amount: 6200,
    status: 'partial' as const,
    statusLabel: 'Partial',
  },
  {
    id: '3',
    customer: 'Bilal General Store',
    meta: 'INV-1040 • 11:20 AM • Added to Khata',
    amount: 11800,
    status: 'udhaar' as const,
    statusLabel: 'Udhaar',
  },
];

export interface HomeDashboardScreenProps {
  shopName?: string;
  branchName?: string;
  showTabBar?: boolean;
  onSelectTab?: (tab: MainTab) => void;
  onQuickNewSale?: () => void;
  onQuickAddProduct?: () => void;
  onQuickKhata?: () => void;
  onQuickExpense?: () => void;
  onViewReports?: () => void;
}

export function HomeDashboardScreen({
  shopName = 'Al-Madina Kiryana',
  branchName = 'Saddar Branch',
  showTabBar = true,
  onSelectTab,
  onQuickNewSale,
  onQuickAddProduct,
  onQuickKhata,
  onQuickExpense,
  onViewReports,
}: HomeDashboardScreenProps) {
  const { colors, isDark, radius, spacing } = useTheme();
  const auth = useOptionalAuth();
  const [simpleMode, setSimpleMode] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboard, setDashboard] = useState<DashboardReport | null>(null);
  const [grossProfit, setGrossProfit] = useState<string>('0');
  const [recentSales, setRecentSales] = useState<SaleRecord[] | null>(null);
  const [weeklyTrend, setWeeklyTrend] = useState<Array<{ day: string; heightPct: number; isToday?: boolean }>>(
    SALES_TREND,
  );
  const [weeklyTotal, setWeeklyTotal] = useState<number>(294500);

  const loadDashboard = useCallback(async () => {
    if (!auth?.isAuthenticated) return;
    try {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 6);
      const [dash, profit, sales, dailyReport] = await Promise.all([
        reportsService.getDashboard(),
        reportsService.getProfit(),
        salesService.listSales(1, 25),
        reportsService.getSalesReport(weekAgo.toISOString()).catch(() => []),
      ]);
      setDashboard(dash);
      setGrossProfit(profit.grossProfit);
      setRecentSales(sales.items);

      const total7d = dailyReport.reduce((acc, r) => acc + Number(r.totalSales), 0);
      setWeeklyTotal(total7d);
      const maxDay = Math.max(...dailyReport.map((r) => Number(r.totalSales)), 1);
      const todayKey = new Date().toDateString();
      const bars = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const match = dailyReport.find(
          (r) => new Date(r.day).toDateString() === d.toDateString(),
        );
        const amt = match ? Number(match.totalSales) : 0;
        const isToday = d.toDateString() === todayKey;
        return {
          day: isToday
            ? 'Today'
            : d.toLocaleDateString('en-US', { weekday: 'short' }),
          heightPct: amt > 0 ? Math.max(12, Math.round((amt / maxDay) * 100)) : 8,
          isToday,
        };
      });
      setWeeklyTrend(bars);
    } catch {
      // Keep current values if offline
    }
  }, [auth?.isAuthenticated]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  const isLive = Boolean(auth?.isAuthenticated);
  const displaySales = isLive ? Number(dashboard?.totalRevenue ?? 0) : 48650;
  const displayProfit = isLive ? Number(grossProfit) : 9420;
  const displayReceivables = isLive ? Number(dashboard?.totalReceivables ?? 0) : 32800;
  const displayPayables = isLive ? Number(dashboard?.totalPayables ?? 0) : 18500;
  const lowStockCount = isLive ? (dashboard?.lowStockItemsCount ?? 0) : 3;
  const ownerName = auth?.user?.fullName?.split(' ')[0] ?? 'Tariq';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ShopTopBar shopName={shopName} branchName={branchName} />

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { void onRefresh(); }} />
        }
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: spacing.gutterLg,
        }}
        showsVerticalScrollIndicator
      >
        {/* Greeting Row */}
        <View style={styles.greetingRow}>
          <View style={styles.flex1}>
            <AppText variant="headlineMd" color="primary">
              Assalam-o-Alaikum, {ownerName}
            </AppText>
            <AppText variant="bodyMd" color="secondary" style={{ marginTop: 2 }}>
              {formatDisplayDate(new Date())}
            </AppText>
          </View>

          <Pressable
            onPress={() => setSimpleMode((prev) => !prev)}
            style={[
              styles.modePill,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.border,
                borderRadius: radius.full,
              },
            ]}
          >
            <AppText variant="labelMd" color="primary">
              ⚡ {simpleMode ? 'Simple Mode' : 'Advanced'}
            </AppText>
          </Pressable>
        </View>

        {/* 2x2 KPI Grid */}
        <View style={[styles.kpiGrid, { marginTop: spacing.gutterMd }]}>
          <AppCard variant="outlined" style={styles.kpiCard}>
            <AppText variant="labelMd" color="secondary">
              Today's sales
            </AppText>
            <AppText variant="headlineMd" color="primary" tabularNums style={styles.kpiValue}>
              {formatPKR(displaySales)}
            </AppText>
            <AppText variant="labelSm" color="brand">
              {dashboard ? `${dashboard.salesCount} invoices` : '+12.4% vs yesterday'}
            </AppText>
          </AppCard>

          <AppCard variant="outlined" style={styles.kpiCard}>
            <AppText variant="labelMd" color="secondary">
              Gross profit
            </AppText>
            <AppText variant="headlineMd" color="primary" tabularNums style={styles.kpiValue}>
              {formatPKR(displayProfit)}
            </AppText>
            <AppText variant="labelSm" color="secondary">
              {isLive
                ? `${displaySales > 0 ? ((displayProfit / displaySales) * 100).toFixed(1) : '0.0'}% margin`
                : '19.4% margin'}
            </AppText>
          </AppCard>

          <AppCard variant="outlined" style={styles.kpiCard}>
            <AppText variant="labelMd" color="secondary">
              Receivables (Udhaar)
            </AppText>
            <AppText variant="titleLg" color="brand" tabularNums style={styles.kpiValue}>
              {formatPKR(displayReceivables)}
            </AppText>
          </AppCard>

          <AppCard variant="outlined" style={styles.kpiCard}>
            <AppText variant="labelMd" color="secondary">
              Payables (Suppliers)
            </AppText>
            <AppText variant="titleLg" color="error" tabularNums style={styles.kpiValue}>
              {formatPKR(displayPayables)}
            </AppText>
          </AppCard>
        </View>

        {/* Quick Actions */}
        <AppText
          variant="titleMd"
          color="primary"
          style={{ marginTop: spacing.gutterLg, marginBottom: spacing.gutterSm }}
        >
          Quick actions
        </AppText>
        <View style={styles.quickRow}>
          {[
            { label: 'New sale', icon: '🧾', primary: true, onPress: onQuickNewSale },
            { label: 'Add stock', icon: '＋', primary: false, onPress: onQuickAddProduct },
            { label: 'Khata in', icon: '📒', primary: false, onPress: onQuickKhata },
            { label: 'Expense', icon: '💸', primary: false, onPress: onQuickExpense },
          ].map((action) => (
            <Pressable
              key={action.label}
              onPress={action.onPress}
              style={[
                styles.quickBtn,
                {
                  backgroundColor: action.primary
                    ? colors.primary
                    : colors.surfaceContainer,
                  borderColor: action.primary ? colors.primary : colors.border,
                  borderRadius: radius.md,
                },
              ]}
            >
              <AppText variant="titleMd">{action.icon}</AppText>
              <AppText
                variant="labelMd"
                style={{
                  color: action.primary ? colors.onPrimary : colors.textPrimary,
                  marginTop: 6,
                }}
              >
                {action.label}
              </AppText>
            </Pressable>
          ))}
        </View>

        {/* Low Stock Alert */}
        {lowStockCount > 0 ? (
          <View
            style={[
              styles.alertBanner,
              {
                backgroundColor: colors.warningContainer,
                borderColor: colors.warning,
                borderRadius: radius.md,
                marginTop: spacing.gutterMd,
              },
            ]}
          >
            <View style={styles.flex1}>
              <AppText variant="labelLg" style={{ color: colors.onWarningContainer }}>
                ⚠ {lowStockCount} {lowStockCount === 1 ? 'item' : 'items'} low on stock
              </AppText>
              <AppText variant="bodyMd" color="secondary" style={{ marginTop: 2 }}>
                Tap Restock to review low stock items
              </AppText>
            </View>
            <AppButton label="Restock" variant="secondary" onPress={onQuickAddProduct} />
          </View>
        ) : null}

        {/* 7-day sales trend */}
        <AppCard variant="outlined" style={{ marginTop: spacing.gutterMd }}>
          <View style={styles.sectionHeader}>
            <View>
              <AppText variant="titleMd" color="primary">
                7-day sales trend
              </AppText>
              <AppText variant="bodyMd" color="secondary" tabularNums>
                Weekly total: {formatPKR(isLive ? weeklyTotal : 294500)}
              </AppText>
            </View>
            <Pressable onPress={onViewReports}>
              <AppText variant="labelMd" color="brand">
                View report
              </AppText>
            </Pressable>
          </View>

          <View style={styles.chartArea}>
            {(isLive ? weeklyTrend : SALES_TREND).map((bar) => (
              <View key={bar.day} style={styles.barColumn}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${bar.heightPct}%`,
                        backgroundColor: bar.isToday
                          ? colors.primary
                          : palette.primary90,
                        borderRadius: radius.sm,
                      },
                    ]}
                  />
                </View>
                <AppText
                  variant="labelSm"
                  color={bar.isToday ? 'primary' : 'secondary'}
                  style={{ marginTop: 6 }}
                >
                  {bar.day}
                </AppText>
              </View>
            ))}
          </View>
        </AppCard>

        {/* Recent Transactions */}
        <View style={[styles.sectionHeader, { marginTop: spacing.gutterLg, marginBottom: spacing.gutterSm }]}>
          <AppText variant="titleMd" color="primary">
            Recent transactions
          </AppText>
          <AppText variant="labelMd" color="brand">
            See all
          </AppText>
        </View>

        <AppCard variant="outlined" padding={0}>
          <ScrollView
            style={{ maxHeight: 260 }}
            nestedScrollEnabled
            showsVerticalScrollIndicator
            persistentScrollbar
          >
            {isLive && (recentSales ?? []).length === 0 ? (
              <View style={styles.txRow}>
                <AppText variant="bodyMd" color="secondary">
                  No sales recorded yet. Tap "New sale" above to create your first invoice.
                </AppText>
              </View>
            ) : (isLive
              ? (recentSales ?? []).map((s) => ({
                  id: s.id,
                  customer: s.invoiceNumber,
                  meta: `${formatDisplayDate(s.createdAt)} • ${s.status}`,
                  amount: Number(s.totalAmount),
                  status:
                    s.status === 'completed'
                      ? ('paid' as const)
                      : s.status === 'partially_paid'
                        ? ('partial' as const)
                        : ('udhaar' as const),
                  statusLabel:
                    s.status === 'completed'
                      ? 'Paid'
                      : s.status === 'partially_paid'
                        ? 'Partial'
                        : 'Udhaar',
                }))
              : RECENT_TX
            ).map((tx, idx, arr) => (
              <View
                key={tx.id}
                style={[
                  styles.txRow,
                  {
                    borderBottomWidth: idx < arr.length - 1 ? 1 : 0,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={styles.flex1}>
                  <AppText variant="titleMd" color="primary">
                    {tx.customer}
                  </AppText>
                  <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                    {tx.meta}
                  </AppText>
                </View>
                <View style={styles.txRight}>
                  <AppText variant="titleMd" color="primary" tabularNums>
                    {formatPKR(tx.amount)}
                  </AppText>
                  <AppBadge
                    variant={tx.status}
                    label={tx.statusLabel}
                    style={{ marginTop: 4 }}
                  />
                </View>
              </View>
            ))}
          </ScrollView>
        </AppCard>
      </ScrollView>

      {showTabBar ? (
        <BottomTabBar
          activeTab="Home"
          onSelectTab={(tab) => onSelectTab?.(tab)}
        />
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
  topRightActions: {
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
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  modePill: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiCard: {
    width: '48%',
  },
  kpiValue: {
    marginTop: 4,
    marginBottom: 2,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickBtn: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 70,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 110,
    marginTop: 16,
    gap: 8,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
  },
  barTrack: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  txRight: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
  },
});
