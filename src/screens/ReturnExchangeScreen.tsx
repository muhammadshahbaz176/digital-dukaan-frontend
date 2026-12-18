import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppInput, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { salesService } from '../services';
import { useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

interface ReturnableItem {
  id: string;
  variantId: string;
  name: string;
  boughtQty: number;
  unitPrice: number;
}

const DEMO_INVOICE_ITEMS: ReturnableItem[] = [
  { id: '1', variantId: '1', name: 'Tapal Danedar 900g', boughtQty: 2, unitPrice: 1450 },
  { id: '2', variantId: '2', name: 'Dalda Cooking Oil 5L', boughtQty: 1, unitPrice: 2750 },
];

export interface ReturnExchangeScreenProps {
  saleId?: string;
  invoiceNumber?: string;
  onBack?: () => void;
  onConfirmReturn?: () => void;
}

export function ReturnExchangeScreen({
  saleId,
  invoiceNumber = 'INV-1042',
  onBack,
  onConfirmReturn,
}: ReturnExchangeScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();
  const auth = useOptionalAuth();
  const [items, setItems] = useState<ReturnableItem[]>(
    auth?.isAuthenticated && saleId ? [] : DEMO_INVOICE_ITEMS,
  );
  const [returnQty, setReturnQty] = useState<Record<string, number>>(
    auth?.isAuthenticated && saleId ? {} : { '1': 1, '2': 0 },
  );
  const [refundMethod, setRefundMethod] = useState<'Cash refund' | 'Adjust in Khata'>(
    'Cash refund',
  );
  const [reason, setReason] = useState('Damaged outer pack');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!auth?.isAuthenticated || !saleId) return;
    void salesService
      .getSaleById(saleId)
      .then((res) => {
        setItems(
          res.items.map((item) => ({
            id: item.id,
            variantId: item.variantId,
            name: item.productNameSnapshot,
            boughtQty: Number(item.quantity),
            unitPrice: Number(item.unitPrice),
          })),
        );
      })
      .catch((err) => {
        setErrorMsg(err instanceof Error ? err.message : 'Could not load invoice items');
      });
  }, [auth?.isAuthenticated, saleId]);

  const refundAmount = useMemo(() => {
    return items.reduce((sum, item) => {
      const qty = returnQty[item.id] ?? 0;
      return sum + qty * item.unitPrice;
    }, 0);
  }, [items, returnQty]);

  const handleConfirm = async () => {
    setErrorMsg(null);
    if (!auth?.isAuthenticated || !saleId) {
      onConfirmReturn?.();
      return;
    }
    const itemsToReturn = items
      .filter((item) => (returnQty[item.id] ?? 0) > 0)
      .map((item) => ({ variantId: item.variantId, quantity: returnQty[item.id] ?? 0 }));
    if (itemsToReturn.length === 0) return;

    try {
      setSubmitting(true);
      await salesService.createReturn(saleId, itemsToReturn, `${refundMethod}: ${reason}`.trim());
      onConfirmReturn?.();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to process return');
    } finally {
      setSubmitting(false);
    }
  };

  const cycleQty = (id: string, maxQty: number) => {
    setReturnQty((prev) => {
      const current = prev[id] ?? 0;
      const next = current >= maxQty ? 0 : current + 1;
      return { ...prev, [id]: next };
    });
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
            Return & Exchange
          </AppText>
          <AppText variant="labelSm" color="secondary">
            From Invoice #{invoiceNumber}
          </AppText>
        </View>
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
        <AppText variant="titleMd" color="primary">
          Select items to return
        </AppText>

        <AppCard variant="outlined" padding={0}>
          {items.length === 0 ? (
            <View style={styles.itemRow}>
              <AppText variant="bodyMd" color="secondary">
                No returnable items found for this invoice.
              </AppText>
            </View>
          ) : (
            items.map((item, idx) => {
              const qty = returnQty[item.id] ?? 0;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => cycleQty(item.id, item.boughtQty)}
                  style={[
                    styles.itemRow,
                    {
                      borderBottomWidth: idx < items.length - 1 ? 1 : 0,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.flex1}>
                    <AppText variant="titleMd" color="primary">
                      {item.name}
                    </AppText>
                    <AppText variant="labelSm" color="secondary" tabularNums style={{ marginTop: 2 }}>
                      Bought: {item.boughtQty} × {formatPKR(item.unitPrice)}
                    </AppText>
                  </View>

                  <AppBadge
                    variant={qty > 0 ? 'udhaar' : 'neutral'}
                    label={`Return ${qty}`}
                  />
                </Pressable>
              );
            })
          )}
        </AppCard>

        {errorMsg ? (
          <AppText variant="labelMd" color="error">
            {errorMsg}
          </AppText>
        ) : null}

        <AppCard variant="outlined">
          <AppText variant="titleMd" color="primary">
            Refund method
          </AppText>

          <View style={[styles.methodRow, { marginTop: spacing.gutterMd - 4 }]}>
            {(['Cash refund', 'Adjust in Khata'] as const).map((method) => {
              const active = refundMethod === method;
              return (
                <Pressable
                  key={method}
                  onPress={() => setRefundMethod(method)}
                  style={[
                    styles.methodBtn,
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
                    {method}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          <AppInput
            label="Reason (Optional)"
            value={reason}
            onChangeText={setReason}
            placeholder="e.g. Damaged outer pack"
            containerStyle={{ marginTop: spacing.gutterMd }}
          />
        </AppCard>
      </ScrollView>

      {/* Bottom Confirm Return Bar */}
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
            Refund amount
          </AppText>
          <AppText variant="headlineMd" color="error" tabularNums>
            {formatPKR(refundAmount)}
          </AppText>
        </View>
        <AppButton
          label={submitting ? 'Processing...' : 'Confirm return'}
          variant="destructive"
          disabled={refundAmount === 0 || submitting}
          onPress={() => void handleConfirm()}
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
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  methodRow: {
    flexDirection: 'row',
    gap: 10,
  },
  methodBtn: {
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
