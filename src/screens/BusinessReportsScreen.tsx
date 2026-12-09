import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppCard, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { reportsService } from '../services';
import { palette, useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

const PERIODS = ['Today', 'This Week', 'This Month', 'Custom'] as const;

const BRANCHES = [
  { name: 'Saddar Main Branch', amount: 198200, ratio: 0.72, color: palette.primary },
  { name: 'Gulshan Branch', amount: 96300, ratio: 0.36, color: palette.primaryEmerald },
];

const TOP_PRODUCTS = [
  { name: 'Tapal Danedar 900g', subtitle: '48 packs sold', revenue: 69600 },
  { name: 'Dalda Cooking Oil 5L', subtitle: '22 tins sold', revenue: 60500 },
  { name: 'Guard Basmati Rice 5kg', subtitle: '19 bags sold', revenue: 37620 },
];

export interface BusinessReportsScreenProps {
  onBack?: () => void;
}

export function BusinessReportsScreen({ onBack }: BusinessReportsScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();
  const auth = useOptionalAuth();
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('This Week');
  const [profitSummary, setProfitSummary] = useState({
    netProfit: 42900,
    revenue: 294500,
    grossProfit: 57100,
    expenses: 14200,
  });

  useEffect(() => {
    if (!auth?.isAuthenticated) return;
    void reportsService
      .getProfit()
      .then((res) => {
        setProfitSummary({
          netProfit: Number(res.netProfit),
          revenue: Number(res.revenue),
          grossProfit: Number(res.grossProfit),
          expenses: Number(res.operatingExpenses),
        });
      })
      .catch(() => {
        // Keep preview numbers if offline
      });
  }, [auth?.isAuthenticated]);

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
            <AppBadge variant="paid" label="+14.6% margin" />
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

        {/* Branch Comparison */}
        <AppCard variant="outlined">
          <AppText variant="titleMd" color="primary" style={{ marginBottom: spacing.gutterMd - 4 }}>
            Branch comparison
          </AppText>

          <View style={styles.branchList}>
            {BRANCHES.map((branch) => (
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
        </AppCard>

        {/* Top Products */}
        <AppCard variant="outlined">
          <AppText variant="titleMd" color="primary" style={{ marginBottom: spacing.gutterSm }}>
            Top products
          </AppText>

          {TOP_PRODUCTS.map((item, idx) => (
            <View
              key={item.name}
              style={[
                styles.topProductRow,
                {
                  borderBottomWidth: idx < TOP_PRODUCTS.length - 1 ? 1 : 0,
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
          ))}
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
