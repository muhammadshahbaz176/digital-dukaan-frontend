import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ScreenContainer } from '../components/layout/ScreenContainer';
import { AppButton, AppCard, AppInput, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { useTheme } from '../theme';

interface CategoryOption {
  id: string;
  label: string;
  subtitle: string;
  icon: string;
  enabledFields: string;
}

const CATEGORIES: CategoryOption[] = [
  {
    id: 'grocery',
    label: 'Grocery / Kiryana',
    subtitle: 'Weight, expiry, batch',
    icon: '🧺',
    enabledFields: 'Weight (kg/g), Units, Expiry Date, Batch #',
  },
  {
    id: 'general',
    label: 'General Store',
    subtitle: 'Flexible retail setup',
    icon: '🏪',
    enabledFields: 'SKU, Barcode, Units, Cost & Selling Price',
  },
  {
    id: 'clothing',
    label: 'Clothing / Garments',
    subtitle: 'Size, color, variants',
    icon: '👕',
    enabledFields: 'Size, Color, Variants, Season, Brand',
  },
  {
    id: 'electronics',
    label: 'Electronics',
    subtitle: 'Serial, model, warranty',
    icon: '📺',
    enabledFields: 'Serial #, Warranty, Model, Brand',
  },
  {
    id: 'cosmetics',
    label: 'Cosmetics',
    subtitle: 'Shades, expiry, brand',
    icon: '✨',
    enabledFields: 'Shade / Variant, Expiry Date, Brand',
  },
  {
    id: 'pharmacy',
    label: 'Pharmacy',
    subtitle: 'Batch, expiry, formula',
    icon: '💊',
    enabledFields: 'Batch #, Expiry Date, Salt/Formula, Pack Size',
  },
  {
    id: 'hardware',
    label: 'Hardware',
    subtitle: 'Units, bulk, lengths',
    icon: '🛠',
    enabledFields: 'Units, Bulk Pack, Dimensions, Brand',
  },
  {
    id: 'mobile',
    label: 'Mobile & Tech',
    subtitle: 'IMEI, serial, warranty',
    icon: '📱',
    enabledFields: 'IMEI / Serial #, Warranty, Model, Color',
  },
  {
    id: 'wholesale',
    label: 'Wholesale',
    subtitle: 'Cartons, tiers, bulk',
    icon: '📦',
    enabledFields: 'Carton/Pack Units, Bulk Pricing, Supplier Ledger',
  },
  {
    id: 'other',
    label: 'Other Retail',
    subtitle: 'Custom retail setup',
    icon: '🏷',
    enabledFields: 'SKU, Barcode, Units, Cost & Selling Price',
  },
];

export interface ShopSetupScreenProps {
  onBack?: () => void;
  onContinue?: (data: { shopName: string; branchName: string; category: string }) => void;
}

export function ShopSetupScreen({ onBack, onContinue }: ShopSetupScreenProps) {
  const { colors, radius, spacing } = useTheme();
  const auth = useOptionalAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [branchName, setBranchName] = useState('Main Branch');
  const [selectedCategory, setSelectedCategory] = useState<string>('grocery');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeCategory =
    CATEGORIES.find((c) => c.id === selectedCategory) ?? CATEGORIES[0]!;

  const handleRegisterAndContinue = async () => {
    setErrorMsg(null);
    if (!fullName.trim() || !email.trim() || password.length < 8 || !shopName.trim()) {
      setErrorMsg('Please fill full name, email, password (8+ chars), and shop name');
      return;
    }

    if (auth) {
      try {
        setLoading(true);
        await auth.registerBusiness({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          businessName: shopName.trim(),
          businessCategory: selectedCategory,
          shopName: branchName.trim() || 'Main Branch',
        });
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Registration failed');
        setLoading(false);
        return;
      } finally {
        setLoading(false);
      }
    }

    onContinue?.({
      shopName: shopName.trim(),
      branchName: branchName.trim() || 'Main Branch',
      category: selectedCategory,
    });
  };

  return (
    <ScreenContainer scrollable>
      {/* Top Stepper Header */}
      <View style={styles.topNav}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          style={[styles.navBtn, { minWidth: spacing.touchMin, minHeight: spacing.touchMin }]}
        >
          <AppText variant="headlineMd" color="primary">
            ←
          </AppText>
        </Pressable>

        <View style={styles.stepTitleWrap}>
          <AppText variant="labelSm" color="secondary">
            Step 2 of 4
          </AppText>
          <AppText variant="titleMd" color="primary">
            Create Shop & Account
          </AppText>
        </View>

        <View style={{ minWidth: spacing.touchMin }} />
      </View>

      {/* 4-segment progress bar */}
      <View style={[styles.progressRow, { marginBottom: spacing.gutterLg }]}>
        {[1, 2, 3, 4].map((step) => (
          <View
            key={step}
            style={[
              styles.progressSegment,
              {
                backgroundColor: step <= 2 ? colors.primary : colors.border,
                borderRadius: radius.full,
              },
            ]}
          />
        ))}
      </View>

      <AppText variant="headlineMd" color="primary">
        Owner & Shop details
      </AppText>
      <AppText
        variant="bodyMd"
        color="secondary"
        style={{ marginTop: 4, marginBottom: spacing.gutterMd }}
      >
        Creates your Digital Dukaan business account and main branch.
      </AppText>

      <View style={styles.formGap}>
        <AppInput
          label="Owner full name"
          value={fullName}
          onChangeText={setFullName}
          placeholder="e.g. Muhammad Sohaib"
        />
        <AppInput
          label="Email address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="e.g. owner@dukaan.pk"
        />
        <AppInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Minimum 8 characters"
        />
        <AppInput
          label="Shop name"
          value={shopName}
          onChangeText={setShopName}
          placeholder="e.g. Al-Madina Kiryana"
        />
      </View>

      <View style={[styles.twoColRow, { marginTop: spacing.gutterMd }]}>
        <View style={styles.flex1}>
          <AppInput
            label="Branch"
            value={branchName}
            onChangeText={setBranchName}
            placeholder="Main Branch"
          />
        </View>

        <View style={styles.flex1}>
          <AppText
            variant="labelLg"
            color="primary"
            style={{ marginBottom: spacing.gutterXs + 2 }}
          >
            Currency
          </AppText>
          <View
            style={[
              styles.currencyPill,
              {
                backgroundColor: colors.surfaceContainerHigh,
                borderColor: colors.border,
                borderRadius: radius.default,
                minHeight: spacing.touchMin,
              },
            ]}
          >
            <AppText variant="titleMd" color="brand">
              PKR (Rs.)
            </AppText>
          </View>
        </View>
      </View>

      {/* Category Selection Grid */}
      <AppText
        variant="titleLg"
        color="primary"
        style={{ marginTop: spacing.gutterLg }}
      >
        What do you sell?
      </AppText>
      <AppText
        variant="bodyMd"
        color="secondary"
        style={{ marginTop: 2, marginBottom: spacing.gutterMd }}
      >
        Select your primary category to configure product fields automatically.
      </AppText>

      <View style={styles.grid}>
        {CATEGORIES.map((cat) => {
          const isSelected = cat.id === selectedCategory;
          return (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCategory(cat.id)}
              accessibilityRole="button"
              style={[
                styles.gridItem,
                {
                  backgroundColor: colors.surfaceContainer,
                  borderRadius: radius.md,
                  borderWidth: isSelected ? 1.5 : 1,
                  borderColor: isSelected ? colors.primary : colors.border,
                  padding: spacing.gutterMd - 2,
                },
              ]}
            >
              <View style={styles.catTopRow}>
                <View
                  style={[
                    styles.catIconBox,
                    {
                      backgroundColor: colors.surfaceContainerHigh,
                      borderRadius: radius.default,
                    },
                  ]}
                >
                  <AppText variant="titleMd">{cat.icon}</AppText>
                </View>

                {isSelected ? (
                  <View
                    style={[
                      styles.checkCircle,
                      { backgroundColor: colors.primary, borderRadius: radius.full },
                    ]}
                  >
                    <AppText variant="labelSm" style={{ color: colors.onPrimary }}>
                      ✓
                    </AppText>
                  </View>
                ) : null}
              </View>

              <AppText
                variant="labelLg"
                color="primary"
                style={{ marginTop: spacing.gutterSm + 2 }}
              >
                {cat.label}
              </AppText>
              <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                {cat.subtitle}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {/* Enabled product fields preview */}
      <AppCard
        variant="filled"
        padding={spacing.gutterMd - 2}
        style={{ marginTop: spacing.gutterMd }}
      >
        <AppText variant="labelLg" color="primary">
          Enabled product fields
        </AppText>
        <AppText variant="bodyMd" color="secondary" style={{ marginTop: 2 }}>
          {activeCategory.enabledFields}
        </AppText>
      </AppCard>

      {errorMsg ? (
        <AppText variant="labelMd" color="error" style={{ marginTop: spacing.gutterMd }}>
          {errorMsg}
        </AppText>
      ) : null}

      <AppButton
        label="Create Shop & Continue →"
        variant="primary"
        fullWidth
        loading={loading}
        onPress={() => {
          void handleRegisterAndContinue();
        }}
        style={{ marginTop: spacing.gutterLg }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  navBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTitleWrap: {
    alignItems: 'center',
  },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
  },
  progressSegment: {
    flex: 1,
    height: 4,
  },
  formGap: {
    gap: 12,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 12,
  },
  flex1: {
    flex: 1,
  },
  currencyPill: {
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridItem: {
    width: '48%',
  },
  catTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catIconBox: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircle: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
