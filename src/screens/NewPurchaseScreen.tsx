import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppInput, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import {
  catalogService,
  financeService,
  khataService,
  type InventoryStockItem,
  type SupplierRecord,
} from '../services';
import { useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

interface PurchaseLine {
  id: string;
  variantId: string;
  name: string;
  quantity: number;
  unitCost: number;
}

const DEMO_PURCHASE_ITEMS: PurchaseLine[] = [
  { id: '1', variantId: '1', name: 'Tapal Danedar 900g', quantity: 20, unitCost: 1280 },
  { id: '2', variantId: '2', name: 'Dalda Cooking Oil 5L', quantity: 12, unitCost: 2520 },
];

export interface NewPurchaseScreenProps {
  onBack?: () => void;
  onReceiveStock?: () => void;
}

export function NewPurchaseScreen({ onBack, onReceiveStock }: NewPurchaseScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();
  const auth = useOptionalAuth();
  const isLive = Boolean(auth?.isAuthenticated);

  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(null);
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [newSupplierName, setNewSupplierName] = useState('');
  const [newSupplierPhone, setNewSupplierPhone] = useState('');

  const [catalog, setCatalog] = useState<InventoryStockItem[]>([]);
  const [items, setItems] = useState<PurchaseLine[]>(isLive ? [] : DEMO_PURCHASE_ITEMS);
  const [showAddItem, setShowAddItem] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [itemQty, setItemQty] = useState('10');
  const [itemCost, setItemCost] = useState('');

  const [paymentMode, setPaymentMode] = useState<'Paid' | 'Partial' | 'On Credit'>('Partial');
  const [paidNow, setPaidNow] = useState('0');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!auth?.isAuthenticated) return;
    void Promise.all([
      khataService.listSuppliers().catch(() => ({ items: [] })),
      catalogService.listInventory(1, 50).catch(() => ({ items: [] })),
    ]).then(([supRes, invRes]) => {
      setSuppliers(supRes.items);
      if (supRes.items[0]) {
        setSelectedSupplierId(supRes.items[0].id);
      }
      setCatalog(invRes.items);
      if (invRes.items[0]) {
        setSelectedVariantId(invRes.items[0].variantId);
        setItemCost(String(Math.round(Number(invRes.items[0].averageCost) || 100)));
      }
    });
  }, [auth?.isAuthenticated]);

  const selectedSupplier = suppliers.find((s) => s.id === selectedSupplierId);
  const billTotal = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0),
    [items],
  );
  const remainingPayable = useMemo(() => {
    if (paymentMode === 'Paid') return 0;
    if (paymentMode === 'On Credit') return billTotal;
    const paid = Number(paidNow) || 0;
    return Math.max(0, billTotal - paid);
  }, [billTotal, paidNow, paymentMode]);

  const handleCreateSupplier = async () => {
    if (!newSupplierName.trim()) return;
    setErrorMsg(null);
    try {
      const created = await khataService.createSupplier({
        name: newSupplierName.trim(),
        phone: newSupplierPhone.trim() || undefined,
      });
      setSuppliers((prev) => [created, ...prev]);
      setSelectedSupplierId(created.id);
      setNewSupplierName('');
      setNewSupplierPhone('');
      setShowSupplierForm(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to add supplier');
    }
  };

  const handleAddLineItem = () => {
    const prod = catalog.find((c) => c.variantId === selectedVariantId);
    const qty = Number(itemQty) || 0;
    const cost = Number(itemCost) || 0;
    if (!prod || qty <= 0 || cost < 0) return;

    setItems((prev) => [
      ...prev,
      {
        id: `${prod.variantId}-${Date.now()}`,
        variantId: prod.variantId,
        name: prod.productName,
        quantity: qty,
        unitCost: cost,
      },
    ]);
    setShowAddItem(false);
  };

  const handleReceiveStock = async () => {
    setErrorMsg(null);
    if (!isLive) {
      onReceiveStock?.();
      return;
    }
    if (!selectedSupplierId) {
      setErrorMsg('Please select or add a supplier first.');
      return;
    }
    if (items.length === 0) {
      setErrorMsg('Please add at least one product to receive.');
      return;
    }
    const paidAmount =
      paymentMode === 'Paid' ? billTotal : paymentMode === 'On Credit' ? 0 : Number(paidNow) || 0;
    try {
      setSubmitting(true);
      await financeService.createPurchase({
        supplierId: selectedSupplierId,
        paidAmount,
        receiveImmediately: true,
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
          unitCost: item.unitCost,
        })),
      });
      onReceiveStock?.();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to receive purchase');
    } finally {
      setSubmitting(false);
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
            New purchase
          </AppText>
          <AppText variant="labelSm" color="secondary">
            {auth?.branchName ?? 'Main Branch'} • Stock Receiving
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
                {isLive
                  ? selectedSupplier?.name ?? 'No supplier selected'
                  : 'Al-Noor Wholesale Traders'}
              </AppText>
            </View>
            <Pressable onPress={() => setShowSupplierForm((prev) => !prev)}>
              <AppText variant="labelLg" color="brand">
                {showSupplierForm ? 'Close' : suppliers.length > 0 ? 'Switch / Add' : '+ Add'}
              </AppText>
            </Pressable>
          </View>

          {showSupplierForm ? (
            <View style={{ marginTop: spacing.gutterMd, gap: 10 }}>
              {suppliers.length > 0 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.paymentRow}>
                    {suppliers.map((sup) => {
                      const active = sup.id === selectedSupplierId;
                      return (
                        <Pressable
                          key={sup.id}
                          onPress={() => {
                            setSelectedSupplierId(sup.id);
                            setShowSupplierForm(false);
                          }}
                          style={[
                            styles.supplierChip,
                            {
                              backgroundColor: active ? colors.primaryContainer : colors.surface,
                              borderColor: active ? colors.primary : colors.border,
                              borderRadius: radius.default,
                            },
                          ]}
                        >
                          <AppText variant="labelMd" color="primary">
                            {sup.name}
                          </AppText>
                        </Pressable>
                      );
                    })}
                  </View>
                </ScrollView>
              ) : null}
              <AppInput
                label="New supplier name"
                value={newSupplierName}
                onChangeText={setNewSupplierName}
                placeholder="e.g. Al-Noor Traders"
              />
              <AppInput
                label="Phone (Optional)"
                value={newSupplierPhone}
                onChangeText={setNewSupplierPhone}
                placeholder="03001234567"
                keyboardType="phone-pad"
              />
              <AppButton
                label="Save supplier"
                variant="secondary"
                onPress={() => void handleCreateSupplier()}
              />
            </View>
          ) : null}
        </AppCard>

        {/* Purchase Items */}
        <View style={styles.rowBetween}>
          <AppText variant="titleMd" color="primary">
            Purchase items ({items.length})
          </AppText>
          <Pressable onPress={() => setShowAddItem((prev) => !prev)}>
            <AppText variant="labelLg" color="brand">
              {showAddItem ? 'Close' : '+ Add item'}
            </AppText>
          </Pressable>
        </View>

        {showAddItem && isLive ? (
          <AppCard variant="outlined">
            <AppText variant="labelMd" color="secondary">
              Select product
            </AppText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginVertical: 8 }}
            >
              <View style={styles.paymentRow}>
                {catalog.map((prod) => {
                  const active = prod.variantId === selectedVariantId;
                  return (
                    <Pressable
                      key={prod.variantId}
                      onPress={() => {
                        setSelectedVariantId(prod.variantId);
                        setItemCost(String(Math.round(Number(prod.averageCost) || 100)));
                      }}
                      style={[
                        styles.supplierChip,
                        {
                          backgroundColor: active ? colors.primaryContainer : colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                          borderRadius: radius.default,
                        },
                      ]}
                    >
                      <AppText variant="labelMd" color="primary">
                        {prod.productName}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
            <View style={styles.paymentRow}>
              <AppInput
                label="Quantity"
                value={itemQty}
                onChangeText={setItemQty}
                keyboardType="numeric"
                containerStyle={styles.flex1}
              />
              <AppInput
                label="Unit cost (Rs.)"
                value={itemCost}
                onChangeText={setItemCost}
                keyboardType="numeric"
                containerStyle={styles.flex1}
              />
            </View>
            <AppButton
              label="Add to bill"
              variant="secondary"
              onPress={handleAddLineItem}
              style={{ marginTop: 10 }}
            />
          </AppCard>
        ) : null}

        <AppCard variant="outlined" padding={0}>
          {items.length === 0 ? (
            <View style={styles.itemRow}>
              <AppText variant="bodyMd" color="secondary">
                Tap "+ Add item" to add products to this purchase.
              </AppText>
            </View>
          ) : (
            items.map((item, idx) => (
              <View
                key={item.id}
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
                    {item.quantity} × {formatPKR(item.unitCost)}
                  </AppText>
                </View>
                <AppText variant="titleMd" color="primary" tabularNums>
                  {formatPKR(item.quantity * item.unitCost)}
                </AppText>
              </View>
            ))
          )}
        </AppCard>

        {errorMsg ? (
          <AppText variant="labelMd" color="error">
            {errorMsg}
          </AppText>
        ) : null}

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
          label={submitting ? 'Receiving...' : '☑  Receive stock'}
          variant="primary"
          disabled={submitting}
          onPress={() => void handleReceiveStock()}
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
  supplierChip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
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
