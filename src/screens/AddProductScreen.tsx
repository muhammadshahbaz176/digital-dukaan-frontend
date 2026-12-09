import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppInput, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { catalogService } from '../services';
import { palette, useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

export interface AddProductScreenProps {
  onBack?: () => void;
  onSave?: (product: {
    name: string;
    category: string;
    unitWeight: string;
    barcode: string;
    costPrice: number;
    sellingPrice: number;
    stock: number;
    lowStockAlert: number;
    batchNo: string;
    expiryDate: string;
  }) => void;
}

export function AddProductScreen({ onBack, onSave }: AddProductScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();

  const [name, setName] = useState('Tapal Danedar 900g');
  const [category, setCategory] = useState('Tea & Dairy');
  const [unitWeight, setUnitWeight] = useState('900g Pack');
  const [barcode, setBarcode] = useState('8961000201452');
  const [costPrice, setCostPrice] = useState('1280');
  const [sellingPrice, setSellingPrice] = useState('1450');
  const [stock, setStock] = useState('24');
  const [lowStockAlert, setLowStockAlert] = useState('6');
  const [batchNo, setBatchNo] = useState('B-408');
  const [expiryDate, setExpiryDate] = useState('30 Aug 2027');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const auth = useOptionalAuth();

  const profitInfo = useMemo(() => {
    const cost = Number(costPrice) || 0;
    const sell = Number(sellingPrice) || 0;
    const profit = sell - cost;
    const margin = cost > 0 ? ((profit / cost) * 100).toFixed(1) : '0.0';
    return { profit, margin };
  }, [costPrice, sellingPrice]);

  const handleClear = () => {
    setName('');
    setBarcode('');
    setCostPrice('');
    setSellingPrice('');
    setStock('');
    setLowStockAlert('');
    setBatchNo('');
    setExpiryDate('');
  };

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
          <AppText variant="titleLg" color="primary">
            Add product
          </AppText>
          <AppText variant="labelSm" color="secondary">
            Grocery / Kiryana fields active
          </AppText>
        </View>

        <Pressable
          onPress={handleClear}
          style={[
            styles.clearPill,
            {
              backgroundColor: colors.surfaceContainerHigh,
              borderRadius: radius.default,
            },
          ]}
        >
          <AppText variant="labelMd" color="primary">
            Clear
          </AppText>
        </Pressable>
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
        {/* Basic Info Card */}
        <AppCard variant="outlined">
          <AppInput
            label="Product name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Tapal Danedar 900g"
          />

          <View style={[styles.twoCol, { marginTop: spacing.gutterMd }]}>
            <View style={styles.flex1}>
              <AppInput
                label="Category"
                value={category}
                onChangeText={setCategory}
                rightElement={
                  <AppText variant="bodyMd" color="secondary">
                    ⌄
                  </AppText>
                }
              />
            </View>
            <View style={styles.flex1}>
              <AppInput
                label="Unit / Weight"
                value={unitWeight}
                onChangeText={setUnitWeight}
              />
            </View>
          </View>

          <View style={[styles.barcodeRow, { marginTop: spacing.gutterMd }]}>
            <View style={styles.flex1}>
              <AppInput
                label="Barcode / Item code"
                value={barcode}
                onChangeText={setBarcode}
                keyboardType="numeric"
              />
            </View>
            <Pressable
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
        </AppCard>

        {/* Pricing Card */}
        <AppCard variant="outlined">
          <View style={styles.pricingHeader}>
            <AppText variant="titleMd" color="primary">
              Pricing (PKR)
            </AppText>
            <AppBadge
              variant="paid"
              label={`Profit: ${formatPKR(profitInfo.profit)} (${profitInfo.margin}%)`}
            />
          </View>

          <View style={[styles.twoCol, { marginTop: spacing.gutterMd }]}>
            <View style={styles.flex1}>
              <AppInput
                label="Purchase cost"
                value={costPrice}
                onChangeText={setCostPrice}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.flex1}>
              <AppInput
                label="Selling price"
                value={sellingPrice}
                onChangeText={setSellingPrice}
                keyboardType="numeric"
              />
            </View>
          </View>
        </AppCard>

        {/* Stock & Expiry Card */}
        <AppCard variant="outlined">
          <AppText variant="titleMd" color="primary">
            Stock & Expiry
          </AppText>

          <View style={[styles.twoCol, { marginTop: spacing.gutterMd }]}>
            <View style={styles.flex1}>
              <AppInput
                label="Current stock"
                value={stock}
                onChangeText={setStock}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.flex1}>
              <AppInput
                label="Low stock alert"
                value={lowStockAlert}
                onChangeText={setLowStockAlert}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={[styles.twoCol, { marginTop: spacing.gutterMd }]}>
            <View style={styles.flex1}>
              <AppInput
                label="Batch #"
                value={batchNo}
                onChangeText={setBatchNo}
              />
            </View>
            <View style={styles.flex1}>
              <AppInput
                label="Expiry date"
                value={expiryDate}
                onChangeText={setExpiryDate}
              />
            </View>
          </View>
        </AppCard>
      </ScrollView>

      {/* Bottom Save Bar */}
      {errorMsg ? (
        <View style={{ paddingHorizontal: spacing.pageMargin, paddingVertical: 6 }}>
          <AppText variant="labelMd" color="error">
            {errorMsg}
          </AppText>
        </View>
      ) : null}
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
        <AppButton
          label="✓  Save product"
          variant="primary"
          fullWidth
          loading={saving}
          onPress={() => {
            void (async () => {
              setErrorMsg(null);
              if (!name.trim()) {
                setErrorMsg('Product name is required');
                return;
              }
              if (auth?.isAuthenticated) {
                try {
                  setSaving(true);
                  await catalogService.createProduct({
                    name: name.trim(),
                    openingShopId: auth.shopId ?? undefined,
                    variants: [
                      {
                        name: unitWeight.trim() || 'Default',
                        barcode: barcode.trim() || undefined,
                        costPrice: Number(costPrice) || 0,
                        sellingPrice: Number(sellingPrice) || 0,
                        lowStockThreshold: Number(lowStockAlert) || 5,
                        openingStock: Number(stock) || 0,
                      },
                    ],
                  });
                } catch (err) {
                  setErrorMsg(err instanceof Error ? err.message : 'Failed to save product');
                  setSaving(false);
                  return;
                } finally {
                  setSaving(false);
                }
              }
              onSave?.({
                name,
                category,
                unitWeight,
                barcode,
                costPrice: Number(costPrice) || 0,
                sellingPrice: Number(sellingPrice) || 0,
                stock: Number(stock) || 0,
                lowStockAlert: Number(lowStockAlert) || 0,
                batchNo,
                expiryDate,
              });
            })();
          }}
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
  clearPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 12,
  },
  barcodeRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  scanBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pricingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bottomBar: {
    paddingTop: 12,
    borderTopWidth: 1,
  },
});
