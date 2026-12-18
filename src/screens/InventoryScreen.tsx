import { NavigationContext } from '@react-navigation/native';
import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { BottomTabBar, type MainTab } from '../components/layout/BottomTabBar';
import { ShopTopBar } from '../components/layout/ShopTopBar';
import { AppBadge, AppButton, AppCard, AppInput, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { catalogService, type CategoryRecord } from '../services';
import { palette, useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

interface InventoryProduct {
  id: string;
  name: string;
  skuMeta: string;
  price: number;
  icon: string;
  statusVariant: 'partial' | 'udhaar' | 'paid';
  statusLabel: string;
  filterKey: 'low' | 'expiring' | 'healthy';
}

const INVENTORY_ITEMS: InventoryProduct[] = [
  {
    id: '1',
    name: 'Tapal Danedar 900g',
    skuMeta: 'SKU-101 • Tea & Dairy',
    price: 1450,
    icon: '☕',
    statusVariant: 'partial',
    statusLabel: '4 packs left',
    filterKey: 'low',
  },
  {
    id: '2',
    name: 'Dalda Cooking Oil 5L',
    skuMeta: 'SKU-104 • Oil & Ghee',
    price: 2750,
    icon: '💧',
    statusVariant: 'partial',
    statusLabel: '2 tins left',
    filterKey: 'low',
  },
  {
    id: '3',
    name: "Olper's Full Cream 1L",
    skuMeta: 'B-402 • Exp: 18 Dec 2026',
    price: 310,
    icon: '🥛',
    statusVariant: 'udhaar',
    statusLabel: 'Expiring (16d)',
    filterKey: 'expiring',
  },
  {
    id: '4',
    name: 'Guard Basmati Rice 5kg',
    skuMeta: 'SKU-112 • Grains',
    price: 1980,
    icon: '🌾',
    statusVariant: 'paid',
    statusLabel: '24 bags',
    filterKey: 'healthy',
  },
];

export interface InventoryScreenProps {
  shopName?: string;
  branchName?: string;
  showTabBar?: boolean;
  onSelectTab?: (tab: MainTab) => void;
  onAddProduct?: () => void;
  onOpenImport?: () => void;
}

export function InventoryScreen({
  shopName,
  branchName,
  showTabBar = true,
  onSelectTab,
  onAddProduct,
  onOpenImport,
}: InventoryScreenProps) {
  const { colors, isDark, radius, spacing } = useTheme();
  const auth = useOptionalAuth();
  const navigation = useContext(NavigationContext);
  const isLive = Boolean(auth?.isAuthenticated);
  const [liveItems, setLiveItems] = useState<InventoryProduct[]>(isLive ? [] : INVENTORY_ITEMS);
  const [costValue, setCostValue] = useState(isLive ? 0 : 642800);
  const [retailValue, setRetailValue] = useState(isLive ? 0 : 785400);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low' | 'expiring'>('all');
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [showCategoriesModal, setShowCategoriesModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);

  const loadInventory = useCallback(async () => {
    if (!auth?.isAuthenticated) return;
    setErrorMsg(null);
    try {
      const [res, catRes] = await Promise.all([
        catalogService.listInventory(1, 50),
        catalogService.listCategories().catch(() => []),
      ]);
      setCategories(Array.isArray(catRes) ? catRes : []);
      let costSum = 0;
      let retailSum = 0;
      setLiveItems(
        res.items.map((item) => {
          const qty = Number(item.quantityOnHand);
          const threshold = Number(item.lowStockThreshold);
          const avgCost = Number(item.averageCost);
          const sell = Number(item.sellingPrice);
          costSum += qty * avgCost;
          retailSum += qty * sell;
          const isLow = qty <= threshold;
          return {
            id: item.variantId,
            name: item.productName,
            skuMeta: `${item.sku ?? 'SKU'} • ${item.variantName}`,
            price: sell,
            icon: '📦',
            statusVariant: isLow ? 'partial' : 'paid',
            statusLabel: `${qty} in stock`,
            filterKey: isLow ? 'low' : 'healthy',
          };
        }),
      );
      setCostValue(Math.round(costSum));
      setRetailValue(Math.round(retailSum));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load inventory');
    }
  }, [auth?.isAuthenticated]);

  useEffect(() => {
    void loadInventory();
    const unsubscribe = navigation?.addListener?.('focus', () => {
      void loadInventory();
    });
    return unsubscribe;
  }, [loadInventory, navigation]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInventory();
    setRefreshing(false);
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      setSavingCategory(true);
      const created = await catalogService.createCategory(newCategoryName.trim());
      setCategories((prev) => [...prev, created]);
      setNewCategoryName('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create category');
    } finally {
      setSavingCategory(false);
    }
  };

  const totalCount = isLive ? liveItems.length : 148;
  const lowCount = isLive
    ? liveItems.filter((item) => item.filterKey === 'low').length
    : 3;
  const expiringCount = isLive
    ? liveItems.filter((item) => item.filterKey === 'expiring').length
    : 2;

  const items = useMemo(() => {
    return liveItems.filter((item) => {
      const matchesFilter =
        filter === 'all' || item.filterKey === filter;
      const matchesSearch =
        !search.trim() ||
        item.name.toLowerCase().includes(search.trim().toLowerCase()) ||
        item.skuMeta.toLowerCase().includes(search.trim().toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [filter, liveItems, search]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ShopTopBar shopName={shopName} branchName={branchName} />

      <View
        style={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
        }}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <AppText variant="headlineMd" color="primary">
              Inventory
            </AppText>
            <AppText variant="bodyMd" color="secondary">
              {totalCount} active {totalCount === 1 ? 'product' : 'products'}
            </AppText>
          </View>
          <View style={styles.headerActions}>
            {isLive ? (
              <AppButton
                label={`🏷 (${categories.length})`}
                variant="secondary"
                onPress={() => setShowCategoriesModal(true)}
              />
            ) : null}
            <AppButton
              label="+ Add product"
              variant="primary"
              onPress={onAddProduct}
            />
          </View>
        </View>

        {/* Summary 2-Card Row */}
        <View style={[styles.summaryRow, { marginTop: spacing.gutterMd }]}>
          <AppCard variant="outlined" style={styles.summaryCard}>
            <AppText variant="labelMd" color="secondary">
              Stock value (Cost)
            </AppText>
            <AppText variant="titleLg" color="primary" tabularNums style={styles.valText}>
              {formatPKR(costValue)}
            </AppText>
            <AppText variant="labelSm" color="brand" tabularNums>
              Est. Retail: {formatPKR(retailValue)}
            </AppText>
          </AppCard>

          <AppCard variant="outlined" style={styles.summaryCard}>
            <AppText variant="labelMd" color="secondary">
              Attention needed
            </AppText>
            <View style={styles.attentionBadges}>
              <AppBadge variant="partial" label={`${lowCount} Low`} />
              <AppBadge variant="udhaar" label={`${expiringCount} Expiring`} />
            </View>
            <AppText variant="labelSm" color="secondary" style={{ marginTop: 6 }}>
              Tap filter below
            </AppText>
          </AppCard>
        </View>

        {/* Search + Scan */}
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
              placeholder="Search SKU, name, or batch..."
              placeholderTextColor={colors.textSecondary}
              style={[styles.searchInput, { color: colors.textPrimary }]}
            />
          </View>

          <Pressable
            onPress={onOpenImport}
            accessibilityRole="button"
            accessibilityLabel="Import and barcode setup"
            style={[
              styles.scanBtn,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.border,
                borderRadius: radius.default,
                width: spacing.touchMin,
                height: spacing.touchMin,
              },
            ]}
          >
            <AppText variant="titleMd" color="primary">
              ⊞
            </AppText>
          </Pressable>
        </View>

        {/* Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.filterRow, { marginTop: spacing.gutterMd }]}
        >
          {[
            { key: 'all' as const, label: `All (${totalCount})` },
            { key: 'low' as const, label: `Low stock (${lowCount})` },
            { key: 'expiring' as const, label: `Expiring soon (${expiringCount})` },
          ].map((f) => {
            const active = f.key === filter;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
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
                  {f.label}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Product List */}
        {errorMsg ? (
          <AppText variant="labelMd" color="error" style={{ marginTop: spacing.gutterMd }}>
            {errorMsg}
          </AppText>
        ) : null}
      </View>

      <ScrollView
        style={styles.flex1}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { void onRefresh(); }} />
        }
        contentContainerStyle={[
          styles.listCol,
          {
            paddingHorizontal: spacing.pageMargin,
            paddingTop: spacing.gutterMd,
            paddingBottom: spacing.gutterLg,
          },
        ]}
        showsVerticalScrollIndicator
        persistentScrollbar
      >
          {items.length === 0 ? (
            <AppCard variant="outlined">
              <AppText variant="bodyMd" color="secondary">
                {isLive
                  ? 'No products match this filter. Tap "+ Add product" to add stock.'
                  : 'No products found.'}
              </AppText>
            </AppCard>
          ) : (
            items.map((item) => (
              <AppCard key={item.id} variant="outlined" onPress={() => undefined}>
                <View style={styles.itemRow}>
                  <View
                    style={[
                      styles.itemIconBox,
                      {
                        backgroundColor: colors.surfaceContainerHigh,
                        borderRadius: radius.md,
                      },
                    ]}
                  >
                    <AppText variant="titleLg">{item.icon}</AppText>
                  </View>

                  <View style={styles.flex1}>
                    <AppText variant="titleMd" color="primary">
                      {item.name}
                    </AppText>
                    <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                      {item.skuMeta}
                    </AppText>
                    <View style={styles.itemBottomRow}>
                      <AppText variant="labelLg" color="primary" tabularNums>
                        {formatPKR(item.price)}
                      </AppText>
                      <AppBadge variant={item.statusVariant} label={item.statusLabel} />
                    </View>
                  </View>

                  <AppText variant="titleMd" color="secondary">
                    ›
                  </AppText>
                </View>
              </AppCard>
            ))
          )}
      </ScrollView>

      {showTabBar ? (
        <BottomTabBar
          activeTab="Inventory"
          onSelectTab={(tab) => onSelectTab?.(tab)}
        />
      ) : null}

      {/* Shop Categories Modal */}
      <Modal
        visible={showCategoriesModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategoriesModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <AppCard variant="elevated">
            <View style={styles.headerRow}>
              <AppText variant="titleLg" color="primary">
                Shop categories ({categories.length})
              </AppText>
              <Pressable onPress={() => setShowCategoriesModal(false)}>
                <AppText variant="labelLg" color="brand">
                  Close
                </AppText>
              </Pressable>
            </View>

            <ScrollView style={styles.catList}>
              {categories.length === 0 ? (
                <AppText variant="bodyMd" color="secondary" style={{ paddingVertical: 10 }}>
                  No categories added yet. Add categories that your shop sells below.
                </AppText>
              ) : (
                categories.map((cat) => (
                  <View
                    key={cat.id}
                    style={[styles.catRow, { borderBottomColor: colors.border }]}
                  >
                    <AppText variant="titleMd" color="primary">
                      {cat.name}
                    </AppText>
                    <AppBadge variant="paid" label="Active" />
                  </View>
                ))
              )}
            </ScrollView>

            <View style={[styles.searchRow, { marginTop: 12 }]}>
              <View style={styles.flex1}>
                <AppInput
                  label="Add new category"
                  value={newCategoryName}
                  onChangeText={setNewCategoryName}
                  placeholder="e.g. Phones, Chargers, Covers"
                />
              </View>
              <AppButton
                label="+ Add"
                variant="primary"
                loading={savingCategory}
                onPress={() => void handleCreateCategory()}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
    padding: 12,
  },
  catList: {
    marginTop: 8,
    maxHeight: 240,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryCard: {
    flex: 1,
  },
  valText: {
    marginTop: 4,
    marginBottom: 2,
  },
  attentionBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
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
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  listCol: {
    gap: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemIconBox: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  unused: {
    color: palette.primary,
  },
});
