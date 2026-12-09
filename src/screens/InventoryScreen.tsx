import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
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
import { AppBadge, AppButton, AppCard, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { catalogService } from '../services';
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
  const [liveItems, setLiveItems] = useState<InventoryProduct[]>(INVENTORY_ITEMS);
  const [costValue, setCostValue] = useState(642800);
  const [retailValue, setRetailValue] = useState(785400);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low' | 'expiring'>('all');

  const loadInventory = useCallback(async () => {
    if (!auth?.isAuthenticated) return;
    try {
      const res = await catalogService.listInventory(1, 50);
      if (res.items.length > 0) {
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
      }
    } catch {
      // Keep fallback data if offline
    }
  }, [auth?.isAuthenticated]);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInventory();
    setRefreshing(false);
  };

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

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { void onRefresh(); }} />
        }
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: spacing.gutterLg,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <AppText variant="headlineMd" color="primary">
              Inventory
            </AppText>
            <AppText variant="bodyMd" color="secondary">
              148 active products
            </AppText>
          </View>
          <AppButton
            label="+ Add product"
            variant="primary"
            onPress={onAddProduct}
          />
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
              <AppBadge variant="partial" label="3 Low" />
              <AppBadge variant="udhaar" label="2 Expiring" />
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
            { key: 'all' as const, label: 'All (148)' },
            { key: 'low' as const, label: 'Low stock (3)' },
            { key: 'expiring' as const, label: 'Expiring soon (2)' },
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
        <View style={[styles.listCol, { marginTop: spacing.gutterMd }]}>
          {items.map((item) => (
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
          ))}
        </View>
      </ScrollView>

      {showTabBar ? (
        <BottomTabBar
          activeTab="Inventory"
          onSelectTab={(tab) => onSelectTab?.(tab)}
        />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
