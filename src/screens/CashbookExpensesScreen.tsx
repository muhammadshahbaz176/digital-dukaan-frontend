import React from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppText } from '../components/ui';
import { palette, useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

const ENTRIES = [
  {
    id: '1',
    title: 'Shop Electricity Bill (LESCO)',
    meta: 'Utilities • 1:15 PM',
    amount: -3800,
  },
  {
    id: '2',
    title: 'Counter Cash Sales',
    meta: 'POS Auto-entry • 2:15 PM',
    amount: 37450,
  },
  {
    id: '3',
    title: 'Rickshaw Delivery Freight',
    meta: 'Transport • 11:40 AM',
    amount: -650,
  },
  {
    id: '4',
    title: 'Staff Tea & Lunch',
    meta: 'Daily Expense • 10:30 AM',
    amount: -400,
  },
];

export interface CashbookExpensesScreenProps {
  onBack?: () => void;
}

export function CashbookExpensesScreen({ onBack }: CashbookExpensesScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();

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
            Cashbook & Expenses
          </AppText>
          <AppText variant="labelSm" color="secondary">
            Today • 02 Dec 2026
          </AppText>
        </View>

        <AppBadge variant="paid" label="Reconcile" />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: insets.bottom + spacing.gutterLg,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Deep Forest Closing Cash Hero */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: palette.primaryDarkForest,
              borderRadius: radius.lg,
              padding: spacing.gutterMd + 4,
            },
          ]}
        >
          <View style={styles.heroTop}>
            <AppText variant="bodyMd" style={{ color: palette.primary90 }}>
              Expected closing cash
            </AppText>
            <View
              style={[
                styles.openingPill,
                { backgroundColor: palette.primary20, borderRadius: radius.full },
              ]}
            >
              <AppText variant="labelSm" tabularNums style={{ color: palette.primary95 }}>
                Opening: {formatPKR(12000)}
              </AppText>
            </View>
          </View>

          <AppText
            variant="displayLg"
            tabularNums
            style={[styles.heroAmount, { marginVertical: spacing.gutterSm }]}
          >
            {formatPKR(49600)}
          </AppText>

          <View style={styles.dividerLine} />

          <View style={styles.cashSummaryRow}>
            <View style={styles.flex1}>
              <AppText variant="labelSm" style={{ color: '#B8CBC4' }}>
                Total Cash In
              </AppText>
              <AppText variant="titleMd" tabularNums style={{ color: palette.primary90, marginTop: 2 }}>
                + {formatPKR(42450)}
              </AppText>
            </View>

            <View style={styles.flex1}>
              <AppText variant="labelSm" style={{ color: '#B8CBC4' }}>
                Cash Out / Expenses
              </AppText>
              <AppText variant="titleMd" tabularNums style={{ color: '#FF9E9D', marginTop: 2 }}>
                - {formatPKR(4850)}
              </AppText>
            </View>
          </View>
        </View>

        {/* Action Row */}
        <View style={[styles.actionRow, { marginTop: spacing.gutterMd }]}>
          <AppButton label="+  Cash In" variant="primary" style={styles.flex1} />
          <AppButton label="−  Add expense" variant="secondary" style={styles.flex1} />
        </View>

        {/* Entries List */}
        <View
          style={[
            styles.sectionHeader,
            { marginTop: spacing.gutterLg, marginBottom: spacing.gutterSm },
          ]}
        >
          <AppText variant="titleMd" color="primary">
            Today's entries
          </AppText>
          <AppText variant="labelMd" color="secondary">
            4 entries
          </AppText>
        </View>

        <AppCard variant="outlined" padding={0}>
          {ENTRIES.map((item, idx) => {
            const isPositive = item.amount >= 0;
            return (
              <View
                key={item.id}
                style={[
                  styles.entryRow,
                  {
                    borderBottomWidth: idx < ENTRIES.length - 1 ? 1 : 0,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={styles.flex1}>
                  <AppText variant="titleMd" color="primary">
                    {item.title}
                  </AppText>
                  <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                    {item.meta}
                  </AppText>
                </View>

                <AppText
                  variant="titleMd"
                  color={isPositive ? 'brand' : 'error'}
                  tabularNums
                >
                  {isPositive ? '+ ' : '- '}
                  {formatPKR(Math.abs(item.amount))}
                </AppText>
              </View>
            );
          })}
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
  heroCard: {
    width: '100%',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  openingPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  heroAmount: {
    color: palette.white,
  },
  dividerLine: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    marginVertical: 10,
  },
  cashSummaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    gap: 10,
  },
});
