import React, { useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppText } from '../components/ui';
import { useTheme } from '../theme';

export interface InventoryImportBarcodeScreenProps {
  isOnboarding?: boolean;
  onBack?: () => void;
  onSkip?: () => void;
  onFinish?: () => void;
  onAddManualProduct?: () => void;
}

export function InventoryImportBarcodeScreen({
  isOnboarding = true,
  onBack,
  onSkip,
  onFinish,
  onAddManualProduct,
}: InventoryImportBarcodeScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();
  const [cameraScanEnabled, setCameraScanEnabled] = useState(true);
  const [usbBluetoothScanner, setUsbBluetoothScanner] = useState(false);
  const [selectedImportMode, setSelectedImportMode] = useState<'excel' | 'starter' | 'manual'>(
    'starter',
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Header */}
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
          style={[styles.navBtn, { minWidth: spacing.touchMin, minHeight: spacing.touchMin }]}
        >
          <AppText variant="headlineMd" color="primary">
            ←
          </AppText>
        </Pressable>

        <View style={styles.titleCenter}>
          {isOnboarding ? (
            <AppText variant="labelSm" color="secondary">
              Step 3 of 4
            </AppText>
          ) : null}
          <AppText variant="titleMd" color="primary">
            Import & Barcode Setup
          </AppText>
        </View>

        {isOnboarding ? (
          <Pressable
            onPress={onSkip}
            accessibilityRole="button"
            style={[styles.navBtn, { minWidth: spacing.touchMin, minHeight: spacing.touchMin }]}
          >
            <AppText variant="labelLg" color="secondary">
              Skip
            </AppText>
          </Pressable>
        ) : (
          <View style={{ minWidth: spacing.touchMin }} />
        )}
      </View>

      {isOnboarding ? (
        <View
          style={[
            styles.progressRow,
            { paddingHorizontal: spacing.pageMargin, paddingTop: 10 },
          ]}
        >
          {[1, 2, 3, 4].map((step) => (
            <View
              key={step}
              style={[
                styles.progressSegment,
                {
                  backgroundColor: step <= 3 ? colors.primary : colors.border,
                  borderRadius: radius.full,
                },
              ]}
            />
          ))}
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: spacing.gutterLg,
          gap: spacing.gutterMd,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <AppText variant="headlineMd" color="primary">
            Add your starting stock
          </AppText>
          <AppText variant="bodyMd" color="secondary" style={{ marginTop: 4 }}>
            Choose how you want to load products into Digital Dukaan. You can import more anytime.
          </AppText>
        </View>

        {/* Import Options */}
        {[
          {
            key: 'starter' as const,
            title: 'Use Pakistani Kiryana Starter Pack',
            subtitle: '120 common grocery items with Urdu/English names & units',
            badge: 'Recommended',
            icon: '📦',
          },
          {
            key: 'excel' as const,
            title: 'Upload Excel / CSV Sheet',
            subtitle: 'Import SKU, barcode, purchase cost, selling price & stock',
            badge: 'Bulk',
            icon: '📄',
          },
          {
            key: 'manual' as const,
            title: 'Add Products One-by-One',
            subtitle: 'Scan barcode with phone camera and enter stock manually',
            icon: '＋',
          },
        ].map((opt) => {
          const active = selectedImportMode === opt.key;
          return (
            <AppCard
              key={opt.key}
              variant="outlined"
              onPress={() => setSelectedImportMode(opt.key)}
              style={{
                borderColor: active ? colors.primary : colors.border,
                borderWidth: active ? 1.5 : 1,
              }}
            >
              <View style={styles.optionRow}>
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: colors.surfaceContainerHigh, borderRadius: radius.default },
                  ]}
                >
                  <AppText variant="titleMd">{opt.icon}</AppText>
                </View>

                <View style={styles.flex1}>
                  <View style={styles.optionTop}>
                    <AppText variant="titleMd" color="primary" style={styles.flex1}>
                      {opt.title}
                    </AppText>
                    {opt.badge ? <AppBadge variant="paid" label={opt.badge} /> : null}
                  </View>
                  <AppText variant="bodyMd" color="secondary" style={{ marginTop: 4 }}>
                    {opt.subtitle}
                  </AppText>
                </View>
              </View>
            </AppCard>
          );
        })}

        {/* Barcode Scanner Configuration */}
        <AppCard variant="outlined">
          <AppText variant="titleMd" color="primary">
            Barcode & Scanner Setup
          </AppText>
          <AppText variant="bodyMd" color="secondary" style={{ marginTop: 2, marginBottom: 12 }}>
            Speed up billing at the counter with instant barcode scanning.
          </AppText>

          <View style={[styles.switchRow, { borderBottomColor: colors.border }]}>
            <View style={styles.flex1}>
              <AppText variant="labelLg" color="primary">
                Phone Camera Barcode Scanner
              </AppText>
              <AppText variant="labelSm" color="secondary">
                Scan EAN-13, UPC, and QR codes using rear camera
              </AppText>
            </View>
            <Switch
              value={cameraScanEnabled}
              onValueChange={setCameraScanEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>

          <View style={[styles.switchRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <View style={styles.flex1}>
              <AppText variant="labelLg" color="primary">
                Bluetooth / USB Hardware Scanner
              </AppText>
              <AppText variant="labelSm" color="secondary">
                Auto-focus POS search for external counter scanners
              </AppText>
            </View>
            <Switch
              value={usbBluetoothScanner}
              onValueChange={setUsbBluetoothScanner}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>
        </AppCard>

        {onAddManualProduct ? (
          <AppButton
            label="+ Add a product manually now"
            variant="secondary"
            fullWidth
            onPress={onAddManualProduct}
          />
        ) : null}
      </ScrollView>

      {/* Bottom CTA */}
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
          label={isOnboarding ? 'Finish & Open Dashboard →' : 'Apply Import & Settings'}
          variant="primary"
          fullWidth
          onPress={onFinish}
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
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  navBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCenter: {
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
  optionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 12,
  },
  bottomBar: {
    paddingTop: 12,
    borderTopWidth: 1,
  },
});
