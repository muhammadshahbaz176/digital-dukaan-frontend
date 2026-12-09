import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {
  AppBadge,
  AppButton,
  AppCard,
  AppInput,
  AppListItem,
  AppText,
} from '../src/components/ui';
import { ThemeProvider } from '../src/theme';
import { formatDisplayDate, formatPKR } from '../src/utils/formatters';

describe('Digital Dukaan Design System', () => {
  test('formatPKR formats currency with space after Rs. and commas', () => {
    expect(formatPKR(48650)).toBe('Rs. 48,650');
    expect(formatPKR(0)).toBe('Rs. 0');
    expect(formatPKR(-1500)).toBe('-Rs. 1,500');
  });

  test('formatDisplayDate formats date as DD MMM YYYY', () => {
    expect(formatDisplayDate(new Date(2026, 11, 2))).toBe('02 Dec 2026');
  });

  test('renders all core design system components inside ThemeProvider', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(
        <ThemeProvider>
          <AppCard variant="elevated">
            <AppText variant="headlineLg" tabularNums>
              Rs. 48,650
            </AppText>
            <AppBadge variant="paid" label="Paid" />
            <AppBadge variant="partial" label="Partial" />
            <AppBadge variant="udhaar" label="Udhaar" />
            <AppBadge variant="numeric" label={3} />
            <AppButton label="Create invoice" variant="primary" />
            <AppButton label="Save draft" variant="secondary" />
            <AppButton label="Delete item" variant="destructive" />
            <AppInput
              label="Shop name"
              placeholder="e.g. Bismillah Kiryana Store"
              helperText="Shown on customer receipts and invoices"
            />
            <AppListItem title="Beverages & Tea" subtitle="24 items" />
          </AppCard>
        </ThemeProvider>,
      );
    });

    expect(renderer?.toJSON()).toBeTruthy();
  });
});
