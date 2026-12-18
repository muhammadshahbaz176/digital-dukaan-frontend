import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import { salesService, type SaleDetailsResponse } from '../services';
import { useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';
import { openInvoiceA4Print } from '../utils/printA4';

export interface InvoiceScreenProps {
  saleId?: string;
  invoiceNumber?: string;
  totalAmount?: number;
  paymentType?: string;
  onBack?: () => void;
  onReturnItem?: () => void;
  onNewSale?: () => void;
}

export function InvoiceScreen({
  saleId,
  invoiceNumber = 'INV-1042',
  totalAmount = 5650,
  paymentType = 'Cash',
  onBack,
  onReturnItem,
  onNewSale,
}: InvoiceScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();
  const auth = useOptionalAuth();
  const [details, setDetails] = useState<SaleDetailsResponse | null>(null);

  useEffect(() => {
    if (!auth?.isAuthenticated || !saleId) return;
    void salesService
      .getInvoice(saleId)
      .then((res) => setDetails(res))
      .catch(() => {
        // Fallback to route params if offline
      });
  }, [auth?.isAuthenticated, saleId]);

  const displayInvoice = details?.sale.invoiceNumber ?? invoiceNumber;
  const displayTotal = details ? Number(details.sale.totalAmount) : totalAmount;
  const displaySubtotal = details?.sale.subtotal ? Number(details.sale.subtotal) : displayTotal;
  const displayDiscount = details?.sale.discountAmount ? Number(details.sale.discountAmount) : 0;
  const displayPaid = details ? Number(details.sale.paidAmount) : totalAmount;
  const displayShop = auth?.shopName || 'Al-Madina Kiryana';
  const displayBranch = auth?.branchName || 'Main Branch';
  const displayDate = details?.sale.createdAt
    ? new Date(details.sale.createdAt).toLocaleString()
    : 'Just now';

  const lineItems = details?.items ?? [
    {
      id: 'demo-1',
      variantId: 'demo-1',
      productNameSnapshot: 'Sale Items',
      quantity: '1',
      unitPrice: String(displayTotal),
      discountAmount: '0',
      lineTotal: String(displayTotal),
    },
  ];

  const handleShareReceipt = async () => {
    const lines = lineItems.map(
      (item) =>
        `• ${item.productNameSnapshot} (${Number(item.quantity)} × ${formatPKR(Number(item.unitPrice))}) = ${formatPKR(Number(item.lineTotal))}`,
    );
    const message = [
      `${displayShop} (${displayBranch})`,
      `Invoice: #${displayInvoice}`,
      `Date: ${displayDate}`,
      '----------------',
      ...lines,
      '----------------',
      `Total: ${formatPKR(displayTotal)}`,
      `Paid (${paymentType}): ${formatPKR(displayPaid)}`,
    ].join('\n');
    await Share.share({ message }).catch(() => {});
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
            Invoice #{displayInvoice}
          </AppText>
          <AppText variant="labelSm" color="secondary">
            {displayDate}
          </AppText>
        </View>

        <AppBadge
          variant={details?.sale.status === 'credit' ? 'udhaar' : details?.sale.status === 'partially_paid' ? 'partial' : 'paid'}
          label={details?.sale.status === 'credit' ? 'Udhaar' : details?.sale.status === 'partially_paid' ? 'Partial' : 'Paid'}
        />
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
              {formatPKR(displayPaid)} received in {paymentType} • Stock updated
            </AppText>
          </View>
        </View>

        {/* Receipt Card */}
        <AppCard variant="outlined">
          <View style={styles.rowBetween}>
            <View style={styles.flex1}>
              <AppText variant="titleMd" color="primary">
                {displayShop}
              </AppText>
              <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                {displayBranch} • Walk-in Customer
              </AppText>
            </View>
            <AppText variant="monoMd" color="secondary">
              #{displayInvoice}
            </AppText>
          </View>

          {lineItems.map((item) => (
            <React.Fragment key={item.id}>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.lineItem}>
                <View style={styles.flex1}>
                  <AppText variant="titleMd" color="primary">
                    {item.productNameSnapshot}
                  </AppText>
                  <AppText variant="labelSm" color="secondary" tabularNums>
                    {Number(item.quantity)} × {formatPKR(Number(item.unitPrice))}
                  </AppText>
                </View>
                <AppText variant="titleMd" color="primary" tabularNums>
                  {formatPKR(Number(item.lineTotal))}
                </AppText>
              </View>
            </React.Fragment>
          ))}

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.summaryRow}>
            <AppText variant="bodyMd" color="secondary">
              Subtotal
            </AppText>
            <AppText variant="bodyMd" color="primary" tabularNums>
              {formatPKR(displaySubtotal)}
            </AppText>
          </View>
          <View style={[styles.summaryRow, { marginTop: 6 }]}>
            <AppText variant="bodyMd" color="secondary">
              Discount
            </AppText>
            <AppText variant="bodyMd" color="primary" tabularNums>
              {formatPKR(displayDiscount)}
            </AppText>
          </View>
          <View style={[styles.summaryRow, { marginTop: 10 }]}>
            <AppText variant="titleMd" color="primary">
              Total ({paymentType})
            </AppText>
            <AppText variant="titleLg" color="brand" tabularNums>
              {formatPKR(displayTotal)}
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
            label="🖨  Print A4"
            variant="secondary"
            onPress={() =>
              void openInvoiceA4Print({
                shop: displayShop,
                branch: displayBranch,
                inv: displayInvoice,
                date: displayDate,
                paymentType,
                subtotal: displaySubtotal,
                discount: displayDiscount,
                total: displayTotal,
                paid: displayPaid,
                items: lineItems.map((item) => ({
                  name: item.productNameSnapshot,
                  qty: Number(item.quantity),
                  unitPrice: Number(item.unitPrice),
                  lineTotal: Number(item.lineTotal),
                })),
              }).catch(() => handleShareReceipt())
            }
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
          onPress={() => void handleShareReceipt()}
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
