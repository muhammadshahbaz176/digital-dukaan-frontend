import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppInput, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { catalogService, type CategoryRecord, financeService } from '../services';
import { palette, useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

type AddMode = 'manual' | 'excel' | 'photo';

interface QuickBillItem {
  id: string;
  name: string;
  cost: string;
  sell: string;
  stock: string;
}

function generateUniqueBarcode(): string {
  const ts = Date.now().toString().slice(-7);
  const rand = Math.floor(100 + Math.random() * 900).toString();
  return `896${ts}${rand}`;
}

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
  const auth = useOptionalAuth();
  const isLive = Boolean(auth?.isAuthenticated);
  const businessCategory = (auth?.businessCategory ?? 'general').toLowerCase();

  const showExpiryField = ['grocery', 'pharmacy', 'cosmetics'].includes(businessCategory);
  const showWeightField = ['grocery', 'wholesale', 'general'].includes(businessCategory);
  const showTechField = ['mobile', 'electronics'].includes(businessCategory);
  const showApparelField = businessCategory === 'clothing';

  const [mode, setMode] = useState<AddMode>('manual');

  // Manual mode state
  const [name, setName] = useState(isLive ? '' : 'Tapal Danedar 900g');
  const [category, setCategory] = useState(isLive ? '' : 'Tea & Dairy');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>(undefined);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [variantDetail, setVariantDetail] = useState('');
  const [barcode, setBarcode] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [stock, setStock] = useState('');
  const [lowStockAlert, setLowStockAlert] = useState('5');
  const [expiryDate, setExpiryDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Printable barcode label modal after save
  const [savedLabel, setSavedLabel] = useState<{
    name: string;
    barcode: string;
    sellingPrice: number;
  } | null>(null);

  // Excel / CSV import state
  const [csvText, setCsvText] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Photo / Bill multi-item state
  const [billItems, setBillItems] = useState<QuickBillItem[]>([
    { id: '1', name: '', cost: '', sell: '', stock: '1' },
  ]);

  useEffect(() => {
    if (!auth?.isAuthenticated) return;
    void catalogService
      .listCategories()
      .then((cats) => setCategories(Array.isArray(cats) ? cats : []))
      .catch(() => {});
  }, [auth?.isAuthenticated]);

  const profitInfo = useMemo(() => {
    const cost = Number(costPrice) || 0;
    const sell = Number(sellingPrice) || 0;
    const profit = sell - cost;
    const margin = cost > 0 ? ((profit / cost) * 100).toFixed(1) : '0.0';
    return { profit, margin };
  }, [costPrice, sellingPrice]);

  const handleClear = () => {
    setName('');
    setCategory('');
    setSelectedCategoryId(undefined);
    setVariantDetail('');
    setBarcode('');
    setCostPrice('');
    setSellingPrice('');
    setStock('');
    setLowStockAlert('5');
    setExpiryDate('');
    setErrorMsg(null);
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    setErrorMsg(null);
    try {
      const created = await catalogService.createCategory(newCategoryName.trim());
      setCategories((prev) => [...prev, created]);
      setSelectedCategoryId(created.id);
      setCategory(created.name);
      setNewCategoryName('');
      setShowCategoryModal(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create category');
    }
  };

  const handleSaveManual = async () => {
    setErrorMsg(null);
    if (name.trim().length < 2) {
      setErrorMsg('Product name must be at least 2 characters');
      return;
    }
    const parsedSell = Number(sellingPrice);
    if (!Number.isFinite(parsedSell) || parsedSell <= 0) {
      setErrorMsg('Selling price must be greater than 0');
      return;
    }

    const finalBarcode = barcode.trim() || generateUniqueBarcode();
    if (auth?.isAuthenticated) {
      try {
        setSaving(true);
        await catalogService.createProduct({
          name: name.trim(),
          categoryId: selectedCategoryId,
          openingShopId: auth.shopId ?? undefined,
          variants: [
            {
              name: variantDetail.trim() || 'Default',
              barcode: finalBarcode,
              costPrice: Number(costPrice) || 0,
              sellingPrice: parsedSell,
              lowStockThreshold: Number(lowStockAlert) || 5,
              openingStock: Number(stock) || 0,
            },
          ],
        });
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to save product');
        return;
      } finally {
        setSaving(false);
      }
    }

    setSavedLabel({
      name: name.trim(),
      barcode: finalBarcode,
      sellingPrice: parsedSell,
    });
  };

  const handleCsvImport = async () => {
    setErrorMsg(null);
    setImportStatus(null);
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      setErrorMsg('Please paste at least 1 CSV row (Name, Cost, SellingPrice, Stock)');
      return;
    }

    try {
      setSaving(true);
      let importedCount = 0;
      for (const line of lines) {
        const cols = line.split(',').map((c) => c.trim());
        const itemName = cols[0];
        if (!itemName || itemName.toLowerCase() === 'name') continue;
        const cost = Number(cols[1]) || 0;
        const sell = Number(cols[2]) || 0;
        const qty = Number(cols[3]) || 0;
        const code = cols[4] || generateUniqueBarcode();
        if (sell <= 0) continue;

        if (auth?.isAuthenticated) {
          await catalogService.createProduct({
            name: itemName,
            openingShopId: auth.shopId ?? undefined,
            variants: [
              {
                name: 'Default',
                barcode: code,
                costPrice: cost,
                sellingPrice: sell,
                openingStock: qty,
              },
            ],
          });
        }
        importedCount += 1;
      }

      if (auth?.isAuthenticated && importedCount > 0) {
        void financeService.createImport('products', 'bulk-csv-import.csv').catch(() => {});
      }
      setImportStatus(`${importedCount} products imported successfully!`);
      if (importedCount > 0) {
        setCsvText('');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Bulk import failed');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBillItems = async () => {
    setErrorMsg(null);
    const valid = billItems.filter((item) => item.name.trim().length >= 2 && Number(item.sell) > 0);
    if (valid.length === 0) {
      setErrorMsg('Add at least 1 valid item with name and selling price');
      return;
    }

    try {
      setSaving(true);
      for (const item of valid) {
        if (auth?.isAuthenticated) {
          await catalogService.createProduct({
            name: item.name.trim(),
            openingShopId: auth.shopId ?? undefined,
            variants: [
              {
                name: 'Default',
                barcode: generateUniqueBarcode(),
                costPrice: Number(item.cost) || 0,
                sellingPrice: Number(item.sell) || 0,
                openingStock: Number(item.stock) || 1,
              },
            ],
          });
        }
      }
      onSave?.({
        name: valid[0]?.name ?? '',
        category,
        unitWeight: variantDetail,
        barcode: generateUniqueBarcode(),
        costPrice: Number(valid[0]?.cost) || 0,
        sellingPrice: Number(valid[0]?.sell) || 0,
        stock: Number(valid[0]?.stock) || 0,
        lowStockAlert: 5,
        batchNo: '',
        expiryDate: '',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save bill items');
    } finally {
      setSaving(false);
    }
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
            {businessCategory.toUpperCase()} mode • Unique barcode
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

      {/* 3-Way Add Mode Switcher */}
      <View
        style={[
          styles.modeBar,
          {
            paddingHorizontal: spacing.pageMargin,
            paddingVertical: 10,
            backgroundColor: colors.surfaceContainer,
            borderBottomColor: colors.border,
          },
        ]}
      >
        {(
          [
            { key: 'manual', label: '1. Manual' },
            { key: 'excel', label: '2. Excel / CSV' },
            { key: 'photo', label: '3. Bill / Photo' },
          ] as const
        ).map((tab) => {
          const active = mode === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                setErrorMsg(null);
                setMode(tab.key);
              }}
              style={[
                styles.modeChip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                  borderRadius: radius.full,
                },
              ]}
            >
              <AppText
                variant="labelMd"
                style={{ color: active ? colors.onPrimary : colors.textPrimary }}
              >
                {tab.label}
              </AppText>
            </Pressable>
          );
        })}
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
        {mode === 'manual' ? (
          <>
            {/* Basic Info Card */}
            <AppCard variant="outlined">
              <AppInput
                label="Product name"
                value={name}
                onChangeText={setName}
                placeholder="e.g. Samsung Charger 25W"
              />

              <View style={[styles.twoCol, { marginTop: spacing.gutterMd }]}>
                <Pressable
                  onPress={() => (isLive ? setShowCategoryModal(true) : undefined)}
                  style={styles.flex1}
                >
                  <View pointerEvents={isLive ? 'none' : 'auto'}>
                    <AppInput
                      label="Category"
                      value={category}
                      onChangeText={setCategory}
                      placeholder="Select category"
                      rightElement={
                        <AppText variant="bodyMd" color="secondary">
                          ⌄
                        </AppText>
                      }
                    />
                  </View>
                </Pressable>

                {showWeightField || showTechField || showApparelField ? (
                  <View style={styles.flex1}>
                    <AppInput
                      label={
                        showTechField
                          ? 'Model / Warranty'
                          : showApparelField
                            ? 'Size / Color'
                            : 'Unit / Weight'
                      }
                      value={variantDetail}
                      onChangeText={setVariantDetail}
                      placeholder={
                        showTechField
                          ? 'e.g. 6 Months'
                          : showApparelField
                            ? 'e.g. L / Black'
                            : 'e.g. 1kg, Pack'
                      }
                    />
                  </View>
                ) : null}
              </View>

              <View style={[styles.barcodeRow, { marginTop: spacing.gutterMd }]}>
                <View style={styles.flex1}>
                  <AppInput
                    label="Unique Barcode (auto-generated if empty)"
                    value={barcode}
                    onChangeText={setBarcode}
                    placeholder="Tap ⊞ to generate unique code"
                    keyboardType="numeric"
                  />
                </View>
                <Pressable
                  onPress={() => setBarcode(generateUniqueBarcode())}
                  accessibilityRole="button"
                  accessibilityLabel="Generate unique barcode"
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
                    placeholder="0"
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.flex1}>
                  <AppInput
                    label="Selling price"
                    value={sellingPrice}
                    onChangeText={setSellingPrice}
                    placeholder="0"
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </AppCard>

            {/* Stock Card (Expiry only for food/grocery/medicine/cosmetics) */}
            <AppCard variant="outlined">
              <AppText variant="titleMd" color="primary">
                {showExpiryField ? 'Stock & Expiry' : 'Stock'}
              </AppText>

              <View style={[styles.twoCol, { marginTop: spacing.gutterMd }]}>
                <View style={styles.flex1}>
                  <AppInput
                    label="Current stock"
                    value={stock}
                    onChangeText={setStock}
                    placeholder="0"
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

              {showExpiryField ? (
                <AppInput
                  label="Expiry date"
                  value={expiryDate}
                  onChangeText={setExpiryDate}
                  placeholder="e.g. 30 Aug 2027"
                  containerStyle={{ marginTop: spacing.gutterMd }}
                />
              ) : null}
            </AppCard>
          </>
        ) : null}

        {mode === 'excel' ? (
          <AppCard variant="outlined">
            <View style={styles.pricingHeader}>
              <AppText variant="titleMd" color="primary">
                Bulk Excel / CSV Import
              </AppText>
              <Pressable
                onPress={() =>
                  setCsvText(
                    'Samsung 25W Adapter, 1800, 2500, 10\nType-C Cable 1m, 250, 450, 25',
                  )
                }
              >
                <AppText variant="labelMd" color="brand">
                  Load sample
                </AppText>
              </Pressable>
            </View>

            <AppText variant="labelSm" color="secondary" style={{ marginTop: 4 }}>
              Paste rows in format: Name, Cost, SellingPrice, Stock, Barcode (optional)
            </AppText>

            <TextInput
              value={csvText}
              onChangeText={setCsvText}
              multiline
              numberOfLines={6}
              placeholder={'iPhone 15 Case, 300, 700, 15\nScreen Protector, 120, 350, 30'}
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.csvBox,
                {
                  color: colors.textPrimary,
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.default,
                },
              ]}
            />

            {importStatus ? (
              <AppText variant="labelMd" color="brand" style={{ marginTop: 8 }}>
                ✓ {importStatus}
              </AppText>
            ) : null}
          </AppCard>
        ) : null}

        {mode === 'photo' ? (
          <>
            <AppCard variant="outlined">
              <AppText variant="titleMd" color="primary">
                📷 Bill / Photo Multi-Item Entry
              </AppText>
              <AppText variant="bodyMd" color="secondary" style={{ marginTop: 4 }}>
                Supplier ki parchi ya photo dekh kar neeche ek saath multiple items add karein — save karne par sab ka unique barcode automatic ban jayega.
              </AppText>
            </AppCard>

            {billItems.map((item, idx) => (
              <AppCard key={item.id} variant="outlined">
                <View style={styles.pricingHeader}>
                  <AppText variant="labelLg" color="secondary">
                    Item #{idx + 1}
                  </AppText>
                  {billItems.length > 1 ? (
                    <Pressable
                      onPress={() =>
                        setBillItems((prev) => prev.filter((b) => b.id !== item.id))
                      }
                    >
                      <AppText variant="labelMd" color="error">
                        Remove
                      </AppText>
                    </Pressable>
                  ) : null}
                </View>

                <AppInput
                  label="Product name"
                  value={item.name}
                  onChangeText={(val) =>
                    setBillItems((prev) =>
                      prev.map((b) => (b.id === item.id ? { ...b, name: val } : b)),
                    )
                  }
                  placeholder="Enter item name"
                  containerStyle={{ marginTop: 8 }}
                />

                <View style={[styles.twoCol, { marginTop: 10 }]}>
                  <AppInput
                    label="Cost"
                    value={item.cost}
                    onChangeText={(val) =>
                      setBillItems((prev) =>
                        prev.map((b) => (b.id === item.id ? { ...b, cost: val } : b)),
                      )
                    }
                    keyboardType="numeric"
                    containerStyle={styles.flex1}
                  />
                  <AppInput
                    label="Sell Price"
                    value={item.sell}
                    onChangeText={(val) =>
                      setBillItems((prev) =>
                        prev.map((b) => (b.id === item.id ? { ...b, sell: val } : b)),
                      )
                    }
                    keyboardType="numeric"
                    containerStyle={styles.flex1}
                  />
                  <AppInput
                    label="Qty"
                    value={item.stock}
                    onChangeText={(val) =>
                      setBillItems((prev) =>
                        prev.map((b) => (b.id === item.id ? { ...b, stock: val } : b)),
                      )
                    }
                    keyboardType="numeric"
                    containerStyle={styles.flex1}
                  />
                </View>
              </AppCard>
            ))}

            <AppButton
              label="+ Add another item row"
              variant="secondary"
              onPress={() =>
                setBillItems((prev) => [
                  ...prev,
                  { id: String(Date.now()), name: '', cost: '', sell: '', stock: '1' },
                ])
              }
            />
          </>
        ) : null}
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
          label={
            mode === 'manual'
              ? '✓  Save product & generate barcode'
              : mode === 'excel'
                ? '✓  Import CSV products'
                : `✓  Save ${billItems.length} bill items`
          }
          variant="primary"
          fullWidth
          loading={saving}
          onPress={() => {
            if (mode === 'manual') {
              void handleSaveManual();
            } else if (mode === 'excel') {
              void handleCsvImport();
            } else {
              void handleSaveBillItems();
            }
          }}
        />
      </View>

      {/* Category Picker Modal */}
      <Modal
        visible={showCategoryModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <AppCard variant="elevated">
            <View style={styles.pricingHeader}>
              <AppText variant="titleLg" color="primary">
                Select category
              </AppText>
              <Pressable onPress={() => setShowCategoryModal(false)}>
                <AppText variant="labelLg" color="brand">
                  Close
                </AppText>
              </Pressable>
            </View>

            <ScrollView style={styles.catList}>
              {categories.length === 0 ? (
                <AppText variant="bodyMd" color="secondary" style={{ paddingVertical: 8 }}>
                  No categories yet. Create one below.
                </AppText>
              ) : (
                categories.map((cat) => (
                  <Pressable
                    key={cat.id}
                    onPress={() => {
                      setSelectedCategoryId(cat.id);
                      setCategory(cat.name);
                      setShowCategoryModal(false);
                    }}
                    style={[styles.catRow, { borderBottomColor: colors.border }]}
                  >
                    <AppText variant="titleMd" color="primary">
                      {cat.name}
                    </AppText>
                    {selectedCategoryId === cat.id ? (
                      <AppBadge variant="paid" label="Selected" />
                    ) : null}
                  </Pressable>
                ))
              )}
            </ScrollView>

            <View style={[styles.barcodeRow, { marginTop: 12 }]}>
              <View style={styles.flex1}>
                <AppInput
                  label="New category"
                  value={newCategoryName}
                  onChangeText={setNewCategoryName}
                  placeholder="e.g. Chargers, Phones"
                />
              </View>
              <AppButton
                label="+ Add"
                variant="secondary"
                onPress={() => void handleCreateCategory()}
              />
            </View>
          </AppCard>
        </View>
      </Modal>

      {/* Printable Barcode Modal after Save */}
      <Modal
        visible={Boolean(savedLabel)}
        transparent
        animationType="fade"
        onRequestClose={() => setSavedLabel(null)}
      >
        <View style={styles.modalBackdrop}>
          <AppCard variant="elevated">
            <AppBadge variant="paid" label="✓ Product Saved" />
            <AppText variant="titleLg" color="primary" style={{ marginTop: 8 }}>
              {savedLabel?.name}
            </AppText>
            <AppText variant="titleMd" color="brand" tabularNums style={{ marginTop: 2 }}>
              {formatPKR(savedLabel?.sellingPrice ?? 0)}
            </AppText>

            {/* Visual Barcode Label */}
            <View
              style={[
                styles.barcodeLabelBox,
                {
                  backgroundColor: palette.white,
                  borderColor: colors.border,
                  borderRadius: radius.default,
                },
              ]}
            >
              <View style={styles.barsRow}>
                {(savedLabel?.barcode ?? '8961000201452').split('').map((digit, idx) => (
                  <View
                    key={`${digit}-${idx}`}
                    style={{
                      width: (Number(digit) % 3) + 1.5,
                      height: 48,
                      backgroundColor: '#111827',
                      marginHorizontal: idx % 2 === 0 ? 1.5 : 2.5,
                    }}
                  />
                ))}
              </View>
              <AppText variant="monoMd" style={{ color: '#111827', marginTop: 6 }}>
                {savedLabel?.barcode}
              </AppText>
            </View>

            <View style={[styles.twoCol, { marginTop: 14 }]}>
              <AppButton
                label="🖨 Print / Share"
                variant="secondary"
                style={styles.flex1}
                onPress={() => {
                  if (!savedLabel) return;
                  void Share.share({
                    message: `${auth?.shopName ?? 'Digital Dukaan'}\n${savedLabel.name}\nPrice: ${formatPKR(savedLabel.sellingPrice)}\nBarcode: ${savedLabel.barcode}`,
                  }).catch(() => {});
                }}
              />
              <AppButton
                label="+ Add another"
                variant="secondary"
                style={styles.flex1}
                onPress={() => {
                  setSavedLabel(null);
                  handleClear();
                }}
              />
            </View>

            <AppButton
              label="Done"
              variant="primary"
              fullWidth
              style={{ marginTop: 10 }}
              onPress={() => {
                const current = savedLabel;
                setSavedLabel(null);
                onSave?.({
                  name: current?.name ?? name,
                  category,
                  unitWeight: variantDetail,
                  barcode: current?.barcode ?? barcode,
                  costPrice: Number(costPrice) || 0,
                  sellingPrice: current?.sellingPrice ?? (Number(sellingPrice) || 0),
                  stock: Number(stock) || 0,
                  lowStockAlert: Number(lowStockAlert) || 5,
                  batchNo: '',
                  expiryDate,
                });
              }}
            />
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
  clearPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  modeBar: {
    flexDirection: 'row',
    gap: 8,
    borderBottomWidth: 1,
  },
  modeChip: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: 'center',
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
  csvBox: {
    borderWidth: 1,
    padding: 12,
    marginTop: 10,
    minHeight: 130,
    textAlignVertical: 'top',
    fontSize: 13,
  },
  bottomBar: {
    paddingTop: 12,
    borderTopWidth: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
    padding: 12,
  },
  catList: {
    marginTop: 8,
    maxHeight: 220,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  barcodeLabelBox: {
    marginTop: 14,
    padding: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
