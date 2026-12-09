import React from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppCard, AppText } from '../components/ui';
import { palette, useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

interface LedgerEntry {
  id: string;
  title: string;
  meta: string;
  balanceAfter: number;
  amount: number;
  isCreditAdded: boolean;
}

const LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: '1',
    title: 'Invoice #INV-1041',
    meta: '02 Dec, 1:40 PM • Rs. 2,000 paid',
    balanceAfter: 14200,
    amount: 4200,
    isCreditAdded: true,
  },
  {
    id: '2',
    title: 'Cash received',
    meta: '29 Nov, 5:10 PM • Receipt #RC-218',
    balanceAfter: 10000,
    amount: 5000,
    isCreditAdded: false,
  },
  {
    id: '3',
    title: 'Invoice #INV-0994',
    meta: '24 Nov, 11:05 AM • Grocery bulk',
    balanceAfter: 15000,
    amount: 15000,
    isCreditAdded: true,
  },
];

export interface CustomerLedgerScreenProps {
  customerName?: string;
  customerPhone?: string;
  netBalance?: number;
  onBack?: () => void;
  onReceivePayment?: () => void;
  onGiveCredit?: () => void;
}

export function CustomerLedgerScreen({
  customerName = 'Haji Abdul Rehman',
  customerPhone = '+92 300 4128950',
  netBalance = 14200,
  onBack,
  onReceivePayment,
  onGiveCredit,
}: CustomerLedgerScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Top Header */}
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
          <AppText variant="titleMd" color="primary" numberOfLines={1}>
            {customerName}
          </AppText>
          <AppText variant="labelSm" color="secondary" tabularNums>
            {customerPhone}
          </AppText>
        </View>

        <Pressable style={styles.phoneBtn}>
          <AppText variant="titleMd" color="primary">
            📞
          </AppText>
        </Pressable>

        <Pressable
          style={[
            styles.remindPill,
            {
              backgroundColor: colors.primaryContainer,
              borderRadius: radius.default,
            },
          ]}
        >
          <AppText variant="labelMd" style={{ color: colors.onPrimaryContainer }}>
            ➤ Remind
          </AppText>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: insets.bottom + spacing.gutterLg,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Dark Forest Balance Hero Card */}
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
          <View style={styles.heroTopRow}>
            <AppText variant="bodyMd" style={{ color: palette.primary90 }}>
              Net udhaar due
            </AppText>
            <AppBadge variant="udhaar" label="Overdue 3 days" />
          </View>

          <AppText
            variant="displayLg"
            tabularNums
            style={[styles.heroAmount, { marginVertical: spacing.gutterSm }]}
          >
            {formatPKR(netBalance)}
          </AppText>

          <View style={styles.heroActions}>
            <Pressable
              onPress={onReceivePayment}
              style={[
                styles.heroBtn,
                {
                  backgroundColor: palette.primaryEmerald,
                  borderRadius: radius.default,
                  minHeight: spacing.touchMin,
                },
              ]}
            >
              <AppText variant="labelLg" style={{ color: palette.white }}>
                ↓  Receive payment
              </AppText>
            </Pressable>

            <Pressable
              onPress={onGiveCredit}
              style={[
                styles.heroBtn,
                {
                  backgroundColor: palette.primary20,
                  borderColor: 'rgba(128, 248, 203, 0.25)',
                  borderWidth: 1,
                  borderRadius: radius.default,
                  minHeight: spacing.touchMin,
                },
              ]}
            >
              <AppText variant="labelLg" style={{ color: palette.white }}>
                ↑  Give credit
              </AppText>
            </Pressable>
          </View>
        </View>

        {/* Ledger Entries Header */}
        <View
          style={[
            styles.sectionHeader,
            { marginTop: spacing.gutterLg, marginBottom: spacing.gutterSm },
          ]}
        >
          <AppText variant="titleMd" color="primary">
            Ledger entries
          </AppText>
          <AppText variant="labelMd" color="secondary">
            Credit vs Debit
          </AppText>
        </View>

        {/* Ledger Entries List */}
        <AppCard variant="outlined" padding={0}>
          {LEDGER_ENTRIES.map((entry, idx) => (
            <View
              key={entry.id}
              style={[
                styles.entryRow,
                {
                  borderBottomWidth: idx < LEDGER_ENTRIES.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={styles.flex1}>
                <AppText variant="titleMd" color="primary">
                  {entry.title}
                </AppText>
                <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                  {entry.meta}
                </AppText>
                <AppText
                  variant="labelSm"
                  color="secondary"
                  tabularNums
                  style={{ marginTop: 4 }}
                >
                  Bal: {formatPKR(entry.balanceAfter)}
                </AppText>
              </View>

              <View style={styles.entryRight}>
                <AppText
                  variant="titleMd"
                  color={entry.isCreditAdded ? 'error' : 'brand'}
                  tabularNums
                >
                  {entry.isCreditAdded ? '+ ' : '- '}
                  {formatPKR(entry.amount)}
                </AppText>
                <AppText
                  variant="labelSm"
                  color={entry.isCreditAdded ? 'secondary' : 'brand'}
                  style={{ marginTop: 2 }}
                >
                  {entry.isCreditAdded ? 'Udhaar added' : 'Payment in'}
                </AppText>
              </View>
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
  phoneBtn: {
    padding: 8,
  },
  remindPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  heroCard: {
    width: '100%',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroAmount: {
    color: palette.white,
  },
  heroActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  heroBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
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
  entryRight: {
    alignItems: 'flex-end',
  },
});
