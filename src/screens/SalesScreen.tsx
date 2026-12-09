import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { BottomTabBar, type MainTab } from '../components/layout/BottomTabBar';
import { ShopTopBar } from '../components/layout/ShopTopBar';
import { AppBadge, AppButton, AppCard, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import {
  ApiError,
  catalogService,
  offlineQueueService,
  salesService,
} from '../services';
import { palette, useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

interface PosProduct {
  id: string;
  name: string;
  price: number;
  stockLabel: string;
  isLowStock?: boolean;
  category: string;
}

const POS_PRODUCTS: PosProduct[] = [
  {
    id: '1',
    name: 'Tapal Danedar 900g',
    price: 1450,
    stockLabel: '4 left',
    isLowStock: true,
    category: 'Tea & Dairy',
  },
  {
    id: '2',
    name: 'Dalda Cooking Oil 5L',
    price: 2750,
    stockLabel: '18 in stock',
    category: 'Oil & Grains',
  },
  {
    id: '3',
    name: 'Guard Basmati Rice 5kg',
    price: 1980,
    stockLabel: '24 bags',
    category: 'Oil & Grains',
  },
  {
    id: '4',
    name: "Olper's Full Cream 1L",
    price: 310,
    stockLabel: '42 packs',
    category: 'Tea & Dairy',
  },
];

const CATEGORIES = ['All items', 'Tea & Dairy', 'Oil & Grains', 'Spices'];

export interface SalesScreenProps {
  shopName?: string;
  branchName?: string;
  showTabBar?: boolean;
  onSelectTab?: (tab: MainTab) => void;
  onCreateInvoice?: (payload: {
    saleId?: string;
    invoiceNumber?: string;
    total: number;
    itemCount: number;
    paymentType: string;
  }) => void;
}

export function SalesScreen({
  shopName,
  branchName,
  showTabBar = true,
  onSelectTab,
  onCreateInvoice,
}: SalesScreenProps) {
  const { colors, isDark, radius, spacing } = useTheme();
  const auth = useOptionalAuth();
  const [products, setProducts] = useState<PosProduct[]>(POS_PRODUCTS);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All items');
  const [paymentType, setPaymentType] = useState<'Cash' | 'Udhaar' | 'Partial'>('Cash');
  const [cart, setCart] = useState<Record<string, number>>({ '1': 2, '2': 1 });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!auth?.isAuthenticated) return;
    void catalogService
      .listInventory(1, 50)
      .then((res) => {
        if (res.items.length > 0) {
          setProducts(
            res.items.map((item) => {
              const qty = Number(item.quantityOnHand);
              const threshold = Number(item.lowStockThreshold);
              return {
                id: item.variantId,
                name: `${item.productName}${item.variantName !== 'Default' ? ` (${item.variantName})` : ''}`,
                price: Number(item.sellingPrice),
                stockLabel: qty <= threshold ? `${qty} left` : `${qty} in stock`,
                isLowStock: qty <= threshold,
                category: 'All items',
              };
            }),
          );
          setCart({});
        }
      })
      .catch(() => {
        // Keep preview products if offline
      });
  }, [auth?.isAuthenticated]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        selectedCategory === 'All items' || p.category === selectedCategory;
      const matchesSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.trim().toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  const { itemCount, totalAmount } = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const p of products) {
      const qty = cart[p.id] ?? 0;
      count += qty;
      total += qty * p.price;
    }
    return { itemCount: count, totalAmount: total };
  }, [cart, products]);

  const handleCheckout = async () => {
    setErrorMsg(null);
    const lineItems = products
      .filter((p) => (cart[p.id] ?? 0) > 0)
      .map((p) => ({ variantId: p.id, quantity: cart[p.id] ?? 0 }));

    if (lineItems.length === 0) return;

    if (!auth?.isAuthenticated) {
      onCreateInvoice?.({
        total: totalAmount,
        itemCount,
        paymentType,
      });
      return;
    }

    const idempotencyKey = `pos-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const payload = {
      items: lineItems,
      payments:
        paymentType === 'Cash'
          ? [{ paymentMethod: 'cash' as const, amount: totalAmount }]
          : paymentType === 'Partial'
            ? [{ paymentMethod: 'cash' as const, amount: Math.round(totalAmount / 2) }]
            : [],
    };

    try {
      setSubmitting(true);
      const created = await salesService.createSale(payload, idempotencyKey);
      setCart({});
      onCreateInvoice?.({
        saleId: created.sale.id,
        invoiceNumber: created.sale.invoiceNumber,
        total: Number(created.sale.totalAmount),
        itemCount,
        paymentType,
      });
    } catch (err) {
      if (err instanceof ApiError && err.isNetworkError) {
        await offlineQueueService.enqueue({
          operationId: idempotencyKey,
          entityType: 'sale',
          payload,
          createdAt: new Date().toISOString(),
        });
        setCart({});
        onCreateInvoice?.({
          invoiceNumber: 'OFFLINE-QUEUED',
          total: totalAmount,
          itemCount,
          paymentType,
        });
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to create sale');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ShopTopBar shopName={shopName} branchName={branchName} />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: spacing.gutterMd,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title & Customer Pill */}
        <View style={styles.titleRow}>
          <AppText variant="headlineMd" color="primary">
            New sale
          </AppText>
          <View
            style={[
              styles.customerPill,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.border,
                borderRadius: radius.full,
              },
            ]}
          >
            <AppText variant="labelMd" color="primary">
              👤 Walk-in Customer ⌄
            </AppText>
          </View>
        </View>

        {/* Search + Barcode Scan */}
        <View style={[styles.searchRow, { marginTop: spacing.gutterMd }]}>
          <View
            style={[
              styles.searchBox,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.border,
                borderRadius: radius.default,
                minHeight: spacing.touchMin,
              },
            ]}
          >
            <AppText variant="bodyMd" color="secondary" style={styles.searchIcon}>
              🔍
            </AppText>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search item, barcode, or SKU..."
              placeholderTextColor={colors.textSecondary}
              style={[styles.searchInput, { color: colors.textPrimary }]}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Scan barcode"
            style={[
              styles.scanBtn,
              {
                backgroundColor: palette.primaryDarkForest,
                borderRadius: radius.default,
                width: spacing.touchMin,
                height: spacing.touchMin,
              },
            ]}
          >
            <AppText variant="titleMd" style={{ color: palette.white }}>
              ⊞
            </AppText>
          </Pressable>
        </View>

        {/* Category Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.chipRow, { marginTop: spacing.gutterMd }]}
        >
          {CATEGORIES.map((cat) => {
            const active = cat === selectedCategory;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.chip,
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
                  {cat}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Product List Card */}
        <AppCard
          variant="outlined"
          padding={0}
          style={{ marginTop: spacing.gutterMd }}
        >
          {filteredProducts.map((item, idx) => {
            const qty = cart[item.id] ?? 0;
            return (
              <View
                key={item.id}
                style={[
                  styles.productRow,
                  {
                    borderBottomWidth: idx < filteredProducts.length - 1 ? 1 : 0,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={styles.flex1}>
                  <AppText variant="titleMd" color="primary">
                    {item.name}
                  </AppText>
                  <View style={styles.priceStockRow}>
                    <AppText variant="labelLg" color="brand" tabularNums>
                      {formatPKR(item.price)}
                    </AppText>
                    {item.isLowStock ? (
                      <AppBadge variant="partial" label={item.stockLabel} />
                    ) : (
                      <AppText variant="labelSm" color="secondary">
                        {item.stockLabel}
                      </AppText>
                    )}
                  </View>
                </View>

                <View style={styles.stepper}>
                  <Pressable
                    onPress={() => updateQty(item.id, -1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Decrease ${item.name}`}
                    style={[
                      styles.stepBtn,
                      {
                        backgroundColor: colors.surface,
                        borderRadius: radius.default,
                      },
                    ]}
                  >
                    <AppText variant="titleMd" color="primary">
                      −
                    </AppText>
                  </Pressable>

                  <AppText
                    variant="titleMd"
                    color="primary"
                    tabularNums
                    style={styles.qtyText}
                  >
                    {qty}
                  </AppText>

                  <Pressable
                    onPress={() => updateQty(item.id, 1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Increase ${item.name}`}
                    style={[
                      styles.stepBtn,
                      {
                        backgroundColor: colors.primary,
                        borderRadius: radius.default,
                      },
                    ]}
                  >
                    <AppText variant="titleMd" style={{ color: colors.onPrimary }}>
                      +
                    </AppText>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </AppCard>

        {/* Payment Type Card */}
        <AppCard variant="outlined" style={{ marginTop: spacing.gutterMd }}>
          <View style={styles.paymentHeader}>
            <AppText variant="labelLg" color="secondary">
              Payment type
            </AppText>
            <AppText variant="labelMd" color="brand">
              + Add discount
            </AppText>
          </View>

          <View style={styles.paymentRow}>
            {(['Cash', 'Udhaar', 'Partial'] as const).map((type) => {
              const active = paymentType === type;
              return (
                <Pressable
                  key={type}
                  onPress={() => setPaymentType(type)}
                  style={[
                    styles.paymentOption,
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
                    variant="labelLg"
                    style={{
                      color: active ? colors.onPrimaryContainer : colors.textPrimary,
                    }}
                  >
                    {type}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </AppCard>
      </ScrollView>

      {/* Sticky Checkout Bar */}
      {errorMsg ? (
        <View style={{ paddingHorizontal: spacing.pageMargin, paddingVertical: 6 }}>
          <AppText variant="labelMd" color="error">
            {errorMsg}
          </AppText>
        </View>
      ) : null}

      <View
        style={[
          styles.checkoutBar,
          {
            backgroundColor: colors.surfaceContainer,
            borderTopColor: colors.border,
            paddingHorizontal: spacing.pageMargin,
          },
        ]}
      >
        <View>
          <AppText variant="labelSm" color="secondary" tabularNums>
            {itemCount} {itemCount === 1 ? 'item' : 'items'} in cart
          </AppText>
          <AppText variant="headlineMd" color="primary" tabularNums>
            {formatPKR(totalAmount)}
          </AppText>
        </View>

        <AppButton
          label="Create invoice 🧾"
          variant="primary"
          loading={submitting}
          disabled={itemCount === 0}
          onPress={() => {
            void handleCheckout();
          }}
        />
      </View>

      {showTabBar ? (
        <BottomTabBar activeTab="Sales" onSelectTab={(tab) => onSelectTab?.(tab)} />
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  customerPill: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 8,
  },
  scanBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    gap: 10,
  },
  priceStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    minWidth: 20,
    textAlign: 'center',
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  paymentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  paymentOption: {
    flex: 1,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingVertical: 10,
  },
});
