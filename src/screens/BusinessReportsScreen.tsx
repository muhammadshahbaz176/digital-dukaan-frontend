import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppCard, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import {
  financeService,
  reportsService,
  type DailySalesReportRow,
  type ExpenseCategoryReportRow,
  type InventoryReportRow,
} from '../services';
import { palette, useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

const PERIODS = ['Today', 'This Week', 'This Month', 'Custom'] as const;

const DEMO_BRANCHES = [
  { name: 'Saddar Main Branch', amount: 198200, ratio: 0.72, color: palette.primary },
  { name: 'Gulshan Branch', amount: 96300, ratio: 0.36, color: palette.primaryEmerald },
];

const DEMO_TOP_PRODUCTS = [
  { name: 'Tapal Danedar 900g', subtitle: '48 packs sold', revenue: 69600 },
  { name: 'Dalda Cooking Oil 5L', subtitle: '22 tins sold', revenue: 60500 },
  { name: 'Guard Basmati Rice 5kg', subtitle: '19 bags sold', revenue: 37620 },
];

function getPeriodFromIso(period: (typeof PERIODS)[number]): string | undefined {
  const now = new Date();
  if (period === 'Today') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return start.toISOString();
  }
  if (period === 'This Week') {
    const start = new Date(now);
    start.setDate(now.getDate() - 7);
    return start.toISOString();
  }
  if (period === 'This Month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return start.toISOString();
  }
  return undefined;
}

export interface BusinessReportsScreenProps {
  onBack?: () => void;
}

export function BusinessReportsScreen({ onBack }: BusinessReportsScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();
  const auth = useOptionalAuth();
  const isLive = Boolean(auth?.isAuthenticated);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('This Week');
  const [profitSummary, setProfitSummary] = useState({
    netProfit: isLive ? 0 : 42900,
    revenue: isLive ? 0 : 294500,
    grossProfit: isLive ? 0 : 57100,
    expenses: isLive ? 0 : 14200,
  });
  const [dailySales, setDailySales] = useState<DailySalesReportRow[]>([]);
  const [inventorySummary, setInventorySummary] = useState<InventoryReportRow | null>(null);
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategoryReportRow[]>([]);

  useEffect(() => {
    if (!auth?.isAuthenticated) return;
    const fromIso = getPeriodFromIso(period);
    void Promise.all([
      reportsService.getProfit().catch(() => null),
      reportsService.getSalesReport(fromIso).catch(() => []),
      reportsService.getInventoryReport().catch(() => []),
      reportsService.getExpensesReport().catch(() => []),
    ]).then(([profit, sales, inv, exp]) => {
      if (profit) {
        setProfitSummary({
          netProfit: Number(profit.netProfit),
          revenue: Number(profit.revenue),
          grossProfit: Number(profit.grossProfit),
          expenses: Number(profit.operatingExpenses),
        });
      }
      setDailySales(sales);
      setInventorySummary(inv[0] ?? null);
      setExpenseCategories(exp);
    });
  }, [auth?.isAuthenticated, period]);

  const marginPct =
    profitSummary.revenue > 0
      ? ((profitSummary.netProfit / profitSummary.revenue) * 100).toFixed(1)
      : '0.0';

  const handleExport = async () => {
    if (auth?.isAuthenticated) {
      void financeService.createExport('sales_report', 'pdf').catch(() => {});
    }
    const msg = [
      `${auth?.shopName ?? 'Digital Dukaan'} - Business Report (${period})`,
      `Gross Sales: ${formatPKR(profitSummary.revenue)}`,
      `Gross Profit: ${formatPKR(profitSummary.grossProfit)}`,
      `Expenses: ${formatPKR(profitSummary.expenses)}`,
      `Net Profit: ${formatPKR(profitSummary.netProfit)}`,
      inventorySummary
        ? `Stock Valuation: ${formatPKR(Number(inventorySummary.stockValuation))} (${inventorySummary.skuCount} SKUs)`
        : '',
    ]
      .filter(Boolean)
      .join('\n');
    await Share.share({ message: msg }).catch(() => {});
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
            Business Reports
          </AppText>
          <AppText variant="labelSm" color="secondary">
            All Branches • PKR
          </AppText>
        </View>

        <Pressable
          onPress={() => void handleExport()}
          accessibilityRole="button"
          style={[
            styles.exportBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.default,
            },
          ]}
        >
          <AppText variant="titleMd" color="primary">
            ⤓
          </AppText>
        </Pressable>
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
        {/* Period Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.periodRow}
        >
          {PERIODS.map((p) => {
            const active = p === period;
            return (
              <Pressable
                key={p}
                onPress={() => setPeriod(p)}
                style={[
                  styles.periodChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceContainer,
                    borderColor: active ? colors.primary : colors.border,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText
                  variant="labelMd"
                  style={{ color: active ? colors.onPrimary : colors.textPrimary }}
                >
                  {p}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Net Profit Summary */}
        <AppCard variant="outlined">
          <View style={styles.profitHeader}>
            <AppText variant="bodyMd" color="secondary">
              Net profit summary
            </AppText>
            <AppBadge
              variant={profitSummary.netProfit >= 0 ? 'paid' : 'udhaar'}
              label={`${marginPct}% margin`}
            />
          </View>

          <AppText
            variant="displayLg"
            color="brand"
            tabularNums
            style={{ marginVertical: spacing.gutterXs }}
          >
            {formatPKR(profitSummary.netProfit)}
          </AppText>

          <View style={styles.breakdownRow}>
            <View style={styles.flex1}>
              <AppText variant="labelSm" color="secondary">
                Gross Sales
              </AppText>
              <AppText variant="labelLg" color="primary" tabularNums>
                {formatPKR(profitSummary.revenue)}
              </AppText>
            </View>
            <View style={styles.flex1}>
              <AppText variant="labelSm" color="secondary">
                Gross Profit
              </AppText>
              <AppText variant="labelLg" color="primary" tabularNums>
                {formatPKR(profitSummary.grossProfit)}
              </AppText>
            </View>
            <View style={styles.flex1}>
              <AppText variant="labelSm" color="secondary">
                Expenses
              </AppText>
              <AppText variant="labelLg" color="error" tabularNums>
                {formatPKR(profitSummary.expenses)}
              </AppText>
            </View>
          </View>
        </AppCard>

        {/* Daily Sales / Branch Summary */}
        <AppCard variant="outlined">
          <AppText variant="titleMd" color="primary" style={{ marginBottom: spacing.gutterMd - 4 }}>
            {isLive ? 'Daily sales breakdown' : 'Branch comparison'}
          </AppText>

          {isLive ? (
            dailySales.length === 0 ? (
              <AppText variant="bodyMd" color="secondary">
                No sales recorded for {period.toLowerCase()} yet.
              </AppText>
            ) : (
              <View style={styles.branchList}>
                {dailySales.slice(0, 5).map((row) => {
                  const total = Number(row.totalSales);
                  const maxTotal = Math.max(
                    ...dailySales.slice(0, 5).map((r) => Number(r.totalSales)),
                    1,
                  );
                  return (
                    <View key={row.day}>
                      <View style={styles.branchRow}>
                        <AppText variant="bodyMd" color="primary">
                          {new Date(row.day).toLocaleDateString()} ({row.saleCount} sales)
                        </AppText>
                        <AppText variant="labelLg" color="primary" tabularNums>
                          {formatPKR(total)}
                        </AppText>
                      </View>
                      <View
                        style={[
                          styles.track,
                          { backgroundColor: colors.surfaceContainerHigh, borderRadius: radius.full },
                        ]}
                      >
                        <View
                          style={[
                            styles.fill,
                            {
                              width: `${Math.max(8, Math.round((total / maxTotal) * 100))}%`,
                              backgroundColor: palette.primary,
                              borderRadius: radius.full,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            )
          ) : (
            <View style={styles.branchList}>
              {DEMO_BRANCHES.map((branch) => (
                <View key={branch.name}>
                  <View style={styles.branchRow}>
                    <AppText variant="bodyMd" color="primary">
                      {branch.name}
                    </AppText>
                    <AppText variant="labelLg" color="primary" tabularNums>
                      {formatPKR(branch.amount)}
                    </AppText>
                  </View>
                  <View
                    style={[
                      styles.track,
                      { backgroundColor: colors.surfaceContainerHigh, borderRadius: radius.full },
                    ]}
                  >
                    <View
                      style={[
                        styles.fill,
                        {
                          width: `${Math.round(branch.ratio * 100)}%`,
                          backgroundColor: branch.color,
                          borderRadius: radius.full,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}
        </AppCard>

        {/* Inventory & Expense Breakdown / Top Products */}
        <AppCard variant="outlined">
          <AppText variant="titleMd" color="primary" style={{ marginBottom: spacing.gutterSm }}>
            {isLive ? 'Stock & expense breakdown' : 'Top products'}
          </AppText>

          {isLive ? (
            <>
              <View
                style={[
                  styles.topProductRow,
                  { borderBottomWidth: expenseCategories.length > 0 ? 1 : 0, borderBottomColor: colors.border },
                ]}
              >
                <View style={styles.flex1}>
                  <AppText variant="titleMd" color="primary">
                    Inventory valuation
                  </AppText>
                  <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                    {inventorySummary?.skuCount ?? 0} SKUs • {Number(inventorySummary?.totalUnits ?? 0)} units
                  </AppText>
                </View>
                <AppText variant="titleMd" color="brand" tabularNums>
                  {formatPKR(Number(inventorySummary?.stockValuation ?? 0))}
                </AppText>
              </View>
              {expenseCategories.map((exp, idx) => (
                <View
                  key={exp.category}
                  style={[
                    styles.topProductRow,
                    {
                      borderBottomWidth: idx < expenseCategories.length - 1 ? 1 : 0,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.flex1}>
                    <AppText variant="titleMd" color="primary">
                      {exp.category}
                    </AppText>
                    <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                      {exp.count} expense entries
                    </AppText>
                  </View>
                  <AppText variant="titleMd" color="error" tabularNums>
                    {formatPKR(Number(exp.total))}
                  </AppText>
                </View>
              ))}
            </>
          ) : (
            DEMO_TOP_PRODUCTS.map((item, idx) => (
              <View
                key={item.name}
                style={[
                  styles.topProductRow,
                  {
                    borderBottomWidth: idx < DEMO_TOP_PRODUCTS.length - 1 ? 1 : 0,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={styles.flex1}>
                  <AppText variant="titleMd" color="primary">
                    {item.name}
                  </AppText>
                  <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                    {item.subtitle}
                  </AppText>
                </View>
                <AppText variant="titleMd" color="brand" tabularNums>
                  {formatPKR(item.revenue)}
                </AppText>
              </View>
            ))
          )}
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
  exportBtn: {
    width: 40,
    height: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  periodChip: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  profitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  breakdownRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  branchList: {
    gap: 12,
  },
  branchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  track: {
    height: 8,
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
  topProductRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
});
