import React from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppText } from '../components/ui';
import { useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

export interface InvoiceScreenProps {
  invoiceNumber?: string;
  totalAmount?: number;
  paymentType?: string;
  onBack?: () => void;
  onReturnItem?: () => void;
  onNewSale?: () => void;
}

export function InvoiceScreen({
  invoiceNumber = 'INV-1042',
  totalAmount = 5650,
  paymentType = 'Cash',
  onBack,
  onReturnItem,
  onNewSale,
}: InvoiceScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();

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
            Invoice #{invoiceNumber}
          </AppText>
          <AppText variant="labelSm" color="secondary">
            02 Dec 2026 • 2:15 PM
          </AppText>
        </View>

        <AppBadge variant="paid" label="Paid" />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: spacing.gutterLg,
          gap: spacing.gutterMd,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Success Banner */}
        <View
          style={[
            styles.successBanner,
            {
              backgroundColor: colors.primaryContainer,
              borderColor: colors.primary,
              borderRadius: radius.md,
              padding: spacing.gutterMd,
            },
          ]}
        >
          <View
            style={[
              styles.checkCircle,
              { backgroundColor: colors.primary, borderRadius: radius.full },
            ]}
          >
            <AppText variant="titleMd" style={{ color: colors.onPrimary }}>
              ✓
            </AppText>
          </View>
          <View style={styles.flex1}>
            <AppText variant="titleMd" style={{ color: colors.onPrimaryContainer }}>
              Sale completed
            </AppText>
            <AppText variant="bodyMd" style={{ color: colors.onPrimaryContainer, marginTop: 2 }}>
              {formatPKR(totalAmount)} received in {paymentType} • Stock updated
            </AppText>
          </View>
        </View>

        {/* Receipt Card */}
        <AppCard variant="outlined">
          <View style={styles.rowBetween}>
            <View style={styles.flex1}>
              <AppText variant="titleMd" color="primary">
                Al-Madina Kiryana
              </AppText>
              <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                Saddar Main Branch • Walk-in Customer
              </AppText>
            </View>
            <AppText variant="monoMd" color="secondary">
              #1042
            </AppText>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.lineItem}>
            <View style={styles.flex1}>
              <AppText variant="titleMd" color="primary">
                Tapal Danedar 900g
              </AppText>
              <AppText variant="labelSm" color="secondary" tabularNums>
                2 × Rs. 1,450
              </AppText>
            </View>
            <AppText variant="titleMd" color="primary" tabularNums>
              {formatPKR(2900)}
            </AppText>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.lineItem}>
            <View style={styles.flex1}>
              <AppText variant="titleMd" color="primary">
                Dalda Cooking Oil 5L
              </AppText>
              <AppText variant="labelSm" color="secondary" tabularNums>
                1 × Rs. 2,750
              </AppText>
            </View>
            <AppText variant="titleMd" color="primary" tabularNums>
              {formatPKR(2750)}
            </AppText>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.summaryRow}>
            <AppText variant="bodyMd" color="secondary">
              Subtotal
            </AppText>
            <AppText variant="bodyMd" color="primary" tabularNums>
              {formatPKR(totalAmount)}
            </AppText>
          </View>
          <View style={[styles.summaryRow, { marginTop: 6 }]}>
            <AppText variant="bodyMd" color="secondary">
              Discount
            </AppText>
            <AppText variant="bodyMd" color="primary" tabularNums>
              Rs. 0
            </AppText>
          </View>
          <View style={[styles.summaryRow, { marginTop: 10 }]}>
            <AppText variant="titleMd" color="primary">
              Total paid ({paymentType})
            </AppText>
            <AppText variant="titleLg" color="brand" tabularNums>
              {formatPKR(totalAmount)}
            </AppText>
          </View>
        </AppCard>

        {/* Secondary Actions */}
        <View style={styles.twoBtnRow}>
          <AppButton
            label="↩  Return item"
            variant="secondary"
            onPress={onReturnItem}
            style={styles.flex1}
          />
          <AppButton
            label="🖨  Print slip"
            variant="secondary"
            style={styles.flex1}
          />
        </View>
      </ScrollView>

      {/* Bottom Bar */}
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
          label="New sale"
          variant="secondary"
          onPress={onNewSale}
          style={styles.flex1}
        />
        <AppButton
          label="WhatsApp"
          variant="primary"
          style={styles.flex1}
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
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    gap: 12,
  },
  checkCircle: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  lineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  twoBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  bottomBar: {
    flexDirection: 'row',
    gap: 10,
    borderTopWidth: 1,
    paddingTop: 12,
  },
});
