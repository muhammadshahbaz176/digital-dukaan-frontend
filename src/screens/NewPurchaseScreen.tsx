import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppInput, AppText } from '../components/ui';
import { useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

const PURCHASE_ITEMS = [
  {
    id: '1',
    name: 'Tapal Danedar 900g',
    meta: '20 packs × Rs. 1,280',
    lineTotal: 25600,
  },
  {
    id: '2',
    name: 'Dalda Cooking Oil 5L',
    meta: '12 tins × Rs. 2,520',
    lineTotal: 30240,
  },
];

export interface NewPurchaseScreenProps {
  onBack?: () => void;
  onReceiveStock?: () => void;
}

export function NewPurchaseScreen({ onBack, onReceiveStock }: NewPurchaseScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();
  const [paymentMode, setPaymentMode] = useState<'Paid' | 'Partial' | 'On Credit'>('Partial');
  const [paidNow, setPaidNow] = useState('30000');

  const billTotal = 55840;
  const remainingPayable = useMemo(() => {
    if (paymentMode === 'Paid') return 0;
    if (paymentMode === 'On Credit') return billTotal;
    const paid = Number(paidNow) || 0;
    return Math.max(0, billTotal - paid);
  }, [paidNow, paymentMode]);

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
            New purchase
          </AppText>
          <AppText variant="labelSm" color="secondary">
            PO-208 • Saddar Branch
          </AppText>
        </View>

        <AppBadge variant="paid" label="Receiving" />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: spacing.gutterLg,
          gap: spacing.gutterMd,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Supplier Card */}
        <AppCard variant="outlined">
          <View style={styles.supplierRow}>
            <View
              style={[
                styles.supplierIcon,
                { backgroundColor: colors.primaryContainer, borderRadius: radius.default },
              ]}
            >
              <AppText variant="titleMd">🚚</AppText>
            </View>
            <View style={styles.flex1}>
              <AppText variant="labelSm" color="secondary">
                Supplier
              </AppText>
              <AppText variant="titleMd" color="primary">
                Al-Noor Wholesale Traders
              </AppText>
            </View>
            <AppText variant="labelLg" color="brand">
              Change
            </AppText>
          </View>
        </AppCard>

        {/* Purchase Items */}
        <View style={styles.rowBetween}>
          <AppText variant="titleMd" color="primary">
            Purchase items (2)
          </AppText>
          <AppText variant="labelLg" color="brand">
            + Add item
          </AppText>
        </View>

        <AppCard variant="outlined" padding={0}>
          {PURCHASE_ITEMS.map((item, idx) => (
            <View
              key={item.id}
              style={[
                styles.itemRow,
                {
                  borderBottomWidth: idx < PURCHASE_ITEMS.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={styles.flex1}>
                <AppText variant="titleMd" color="primary">
                  {item.name}
                </AppText>
                <AppText variant="labelSm" color="secondary" tabularNums style={{ marginTop: 2 }}>
                  {item.meta}
                </AppText>
              </View>
              <AppText variant="titleMd" color="primary" tabularNums>
                {formatPKR(item.lineTotal)}
              </AppText>
            </View>
          ))}
        </AppCard>

        {/* Supplier Payment */}
        <AppCard variant="outlined">
          <AppText variant="titleMd" color="primary">
            Supplier payment
          </AppText>

          <View style={[styles.paymentRow, { marginTop: spacing.gutterMd - 4 }]}>
            {(['Paid', 'Partial', 'On Credit'] as const).map((mode) => {
              const active = paymentMode === mode;
              return (
                <Pressable
                  key={mode}
                  onPress={() => setPaymentMode(mode)}
                  style={[
                    styles.paymentBtn,
                    {
                      backgroundColor: active
                        ? colors.primaryContainer
                        : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                      borderRadius: radius.default,
                      minHeight: spacing.touchMin,
                    },
                  ]}
                >
                  <AppText
                    variant="labelMd"
                    style={{
                      color: active ? colors.onPrimaryContainer : colors.textPrimary,
                    }}
                  >
                    {mode}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          {paymentMode === 'Partial' ? (
            <AppInput
              label="Amount paid now (Rs.)"
              value={paidNow}
              onChangeText={setPaidNow}
              keyboardType="numeric"
              containerStyle={{ marginTop: spacing.gutterMd }}
            />
          ) : null}

          <View style={[styles.rowBetween, { marginTop: spacing.gutterMd }]}>
            <AppText variant="bodyMd" color="secondary">
              Remaining payable
            </AppText>
            <AppText variant="titleMd" color="error" tabularNums>
              {formatPKR(remainingPayable)}
            </AppText>
          </View>
        </AppCard>
      </ScrollView>

      {/* Bottom Receive Bar */}
      <View
        style={[
          styles.bottomBar,
          {
            paddingBottom: Math.max(insets.bottom, 12),
            paddingHorizontal: spacing.pageMargin,
            backgroundColor: colors.surfaceContainer,
            borderTopColor: colors.border,
          },
        ]}
      >
        <View>
          <AppText variant="labelSm" color="secondary">
            Bill total
          </AppText>
          <AppText variant="headlineMd" color="primary" tabularNums>
            {formatPKR(billTotal)}
          </AppText>
        </View>
        <AppButton
          label="☑  Receive stock"
          variant="primary"
          onPress={onReceiveStock}
        />
      </View>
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
  supplierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  supplierIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  paymentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  paymentBtn: {
    flex: 1,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 12,
  },
});
