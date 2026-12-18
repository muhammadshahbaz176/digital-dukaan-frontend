import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppInput, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { financeService } from '../services';
import { palette, useTheme } from '../theme';
import { formatDisplayDate, formatPKR } from '../utils/formatters';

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
  const auth = useOptionalAuth();
  const isLive = Boolean(auth?.isAuthenticated);
  const [entries, setEntries] = useState(isLive ? [] : ENTRIES);
  const [cashAccountId, setCashAccountId] = useState<string | null>(null);
  const [closingCash, setClosingCash] = useState<number>(isLive ? 0 : 49600);
  const [cashInModal, setCashInModal] = useState(false);
  const [cashInAmount, setCashInAmount] = useState('');
  const [cashInNotes, setCashInNotes] = useState('');
  const [expenseModal, setExpenseModal] = useState(false);
  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const loadExpenses = useCallback(async () => {
    if (!auth?.isAuthenticated) return;
    try {
      const [expRes, accounts] = await Promise.all([
        financeService.listExpenses(1, 30),
        financeService.listCashAccounts().catch(() => []),
      ]);
      setEntries(
        expRes.items.map((e) => ({
          id: e.id,
          title: e.title,
          meta: `${e.paymentMethod} • ${formatDisplayDate(e.expenseDate)}`,
          amount: -Number(e.amount),
        })),
      );
      if (accounts[0]) {
        setCashAccountId(accounts[0].id);
        setClosingCash(accounts.reduce((sum, a) => sum + Number(a.currentBalance), 0));
      } else {
        setClosingCash(0);
      }
    } catch {
      // Keep current list if offline
    }
  }, [auth?.isAuthenticated]);

  useEffect(() => {
    void loadExpenses();
  }, [loadExpenses]);

  const handleCashIn = async () => {
    const amt = Number(cashInAmount);
    if (!Number.isFinite(amt) || amt <= 0) return;
    try {
      setSaving(true);
      if (auth?.isAuthenticated) {
        let acctId = cashAccountId;
        if (!acctId) {
          const created = await financeService.createCashAccount('Main Cash Drawer');
          acctId = created.id;
          setCashAccountId(acctId);
        }
        await financeService.createCashTransaction({
          cashAccountId: acctId,
          direction: 'in',
          amount: amt,
          notes: cashInNotes.trim() || 'Day-end / Counter Cash In',
        });
        await loadExpenses();
      } else {
        setEntries((prev) => [
          {
            id: String(Date.now()),
            title: cashInNotes.trim() || 'Cash In',
            meta: 'Today',
            amount: amt,
          },
          ...prev,
        ]);
      }
      setCashInAmount('');
      setCashInNotes('');
      setCashInModal(false);
    } finally {
      setSaving(false);
    }
  };

  const handleAddExpense = async () => {
    const amt = Number(expAmount);
    if (!expTitle.trim() || !Number.isFinite(amt) || amt <= 0) return;
    try {
      setSaving(true);
      if (auth?.isAuthenticated) {
        await financeService.createExpense({ title: expTitle.trim(), amount: amt });
        await loadExpenses();
      } else {
        setEntries((prev) => [
          { id: String(Date.now()), title: expTitle.trim(), meta: 'Today', amount: -amt },
          ...prev,
        ]);
      }
      setExpTitle('');
      setExpAmount('');
      setExpenseModal(false);
    } finally {
      setSaving(false);
    }
  };

  const totalCashIn = isLive
    ? entries.filter((e) => e.amount > 0).reduce((s, e) => s + e.amount, 0)
    : 42450;
  const totalExpenses = isLive
    ? entries.filter((e) => e.amount < 0).reduce((s, e) => s + Math.abs(e.amount), 0)
    : 4850;
  const todayStr = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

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
            Today • {isLive ? todayStr : '02 Dec 2026'}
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
                {isLive ? 'Drawer Live' : `Opening: ${formatPKR(12000)}`}
              </AppText>
            </View>
          </View>

          <AppText
            variant="displayLg"
            tabularNums
            style={[styles.heroAmount, { marginVertical: spacing.gutterSm }]}
          >
            {formatPKR(closingCash)}
          </AppText>

          <View style={styles.dividerLine} />

          <View style={styles.cashSummaryRow}>
            <View style={styles.flex1}>
              <AppText variant="labelSm" style={{ color: '#B8CBC4' }}>
                Total Cash In
              </AppText>
              <AppText variant="titleMd" tabularNums style={{ color: palette.primary90, marginTop: 2 }}>
                + {formatPKR(totalCashIn)}
              </AppText>
            </View>

            <View style={styles.flex1}>
              <AppText variant="labelSm" style={{ color: '#B8CBC4' }}>
                Cash Out / Expenses
              </AppText>
              <AppText variant="titleMd" tabularNums style={{ color: '#FF9E9D', marginTop: 2 }}>
                - {formatPKR(totalExpenses)}
              </AppText>
            </View>
          </View>
        </View>

        {/* Action Row */}
        <View style={[styles.actionRow, { marginTop: spacing.gutterMd }]}>
          <AppButton
            label="+  Cash In"
            variant="primary"
            onPress={() => setCashInModal(true)}
            style={styles.flex1}
          />
          <AppButton
            label="−  Add expense"
            variant="secondary"
            onPress={() => setExpenseModal(true)}
            style={styles.flex1}
          />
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
            {entries.length} entries
          </AppText>
        </View>

        <AppCard variant="outlined" padding={0}>
          {entries.map((item, idx) => {
            const isPositive = item.amount >= 0;
            return (
              <View
                key={item.id}
                style={[
                  styles.entryRow,
                  {
                    borderBottomWidth: idx < entries.length - 1 ? 1 : 0,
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

      <Modal visible={cashInModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <AppCard variant="elevated">
            <AppText variant="titleLg" color="primary">
              Record Cash In
            </AppText>
            <AppInput
              label="Amount (PKR)"
              value={cashInAmount}
              onChangeText={setCashInAmount}
              keyboardType="numeric"
              placeholder="e.g. 15000"
              containerStyle={{ marginTop: 12 }}
            />
            <AppInput
              label="Notes (Optional)"
              value={cashInNotes}
              onChangeText={setCashInNotes}
              placeholder="e.g. Day-end counter cash"
              containerStyle={{ marginTop: 12 }}
            />
            <View style={[styles.modalBtns, { marginTop: 16 }]}>
              <AppButton
                label="Cancel"
                variant="secondary"
                onPress={() => setCashInModal(false)}
                style={styles.flex1}
              />
              <AppButton
                label="Save cash in"
                variant="primary"
                loading={saving}
                onPress={() => {
                  void handleCashIn();
                }}
                style={styles.flex1}
              />
            </View>
          </AppCard>
        </View>
      </Modal>

      <Modal visible={expenseModal} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <AppCard variant="elevated">
            <AppText variant="titleLg" color="primary">
              Add shop expense
            </AppText>
            <AppInput
              label="Expense title"
              value={expTitle}
              onChangeText={setExpTitle}
              placeholder="e.g. Electricity Bill"
              containerStyle={{ marginTop: 12 }}
            />
            <AppInput
              label="Amount (PKR)"
              value={expAmount}
              onChangeText={setExpAmount}
              keyboardType="numeric"
              placeholder="e.g. 3800"
              containerStyle={{ marginTop: 12 }}
            />
            <View style={[styles.modalBtns, { marginTop: 16 }]}>
              <AppButton
                label="Cancel"
                variant="secondary"
                onPress={() => setExpenseModal(false)}
                style={styles.flex1}
              />
              <AppButton
                label="Save expense"
                variant="primary"
                loading={saving}
                onPress={() => {
                  void handleAddExpense();
                }}
                style={styles.flex1}
              />
            </View>
          </AppCard>
        </View>
      </Modal>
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalBtns: {
    flexDirection: 'row',
    gap: 10,
  },
});
