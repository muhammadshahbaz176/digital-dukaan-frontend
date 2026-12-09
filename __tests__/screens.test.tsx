import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import { AddProductScreen } from '../src/screens/AddProductScreen';
import { BusinessReportsScreen } from '../src/screens/BusinessReportsScreen';
import { CashbookExpensesScreen } from '../src/screens/CashbookExpensesScreen';
import { CustomerLedgerScreen } from '../src/screens/CustomerLedgerScreen';
import { EmployeePermissionsScreen } from '../src/screens/EmployeePermissionsScreen';
import { HomeDashboardScreen } from '../src/screens/HomeDashboardScreen';
import { InventoryImportBarcodeScreen } from '../src/screens/InventoryImportBarcodeScreen';
import { InventoryScreen } from '../src/screens/InventoryScreen';
import { InvoiceScreen } from '../src/screens/InvoiceScreen';
import { KhataScreen } from '../src/screens/KhataScreen';
import { MoreHubScreen } from '../src/screens/MoreHubScreen';
import { NewPurchaseScreen } from '../src/screens/NewPurchaseScreen';
import { OtpVerificationScreen } from '../src/screens/OtpVerificationScreen';
import { ReturnExchangeScreen } from '../src/screens/ReturnExchangeScreen';
import { SalesScreen } from '../src/screens/SalesScreen';
import { SettingsSyncScreen } from '../src/screens/SettingsSyncScreen';
import { ShopSetupScreen } from '../src/screens/ShopSetupScreen';
import { SplashScreen } from '../src/screens/SplashScreen';
import { WelcomeScreen } from '../src/screens/WelcomeScreen';
import { ThemeProvider } from '../src/theme';

const initialMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

describe('Digital Dukaan Core Screens', () => {
  test('renders all 19 implemented screens cleanly', async () => {
    const screens = [
      <SplashScreen key="splash" />,
      <WelcomeScreen key="welcome" />,
      <OtpVerificationScreen key="otp" />,
      <ShopSetupScreen key="setup" />,
      <InventoryImportBarcodeScreen key="importBarcode" />,
      <HomeDashboardScreen key="home" />,
      <SalesScreen key="sales" />,
      <InvoiceScreen key="invoice" />,
      <ReturnExchangeScreen key="returnExchange" />,
      <InventoryScreen key="inventory" />,
      <AddProductScreen key="addProduct" />,
      <KhataScreen key="khata" />,
      <CustomerLedgerScreen key="customerLedger" />,
      <MoreHubScreen key="more" />,
      <CashbookExpensesScreen key="cashbook" />,
      <BusinessReportsScreen key="reports" />,
      <NewPurchaseScreen key="newPurchase" />,
      <SettingsSyncScreen key="settingsSync" />,
      <EmployeePermissionsScreen key="employeePermissions" />,
    ];

    for (const element of screens) {
      let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
      await ReactTestRenderer.act(async () => {
        renderer = ReactTestRenderer.create(
          <SafeAreaProvider initialMetrics={initialMetrics}>
            <ThemeProvider>{element}</ThemeProvider>
          </SafeAreaProvider>,
        );
      });
      expect(renderer?.toJSON()).toBeTruthy();
    }
  }, 15000);
});
