import type { KhataParty } from '../screens/KhataScreen';

export type MainTabParamList = {
  Home: undefined;
  Sales: undefined;
  Inventory: undefined;
  Khata: undefined;
  More: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  OtpVerification: { phone: string };
  ShopSetup: undefined;
  InventoryImportBarcode: { isOnboarding?: boolean } | undefined;
  MainTabs: undefined;
  Invoice: {
    saleId?: string;
    invoiceNumber?: string;
    totalAmount?: number;
    paymentType?: string;
  };
  ReturnExchange: {
    saleId?: string;
    invoiceNumber?: string;
  };
  AddProduct: undefined;
  CustomerLedger: {
    party?: KhataParty;
  };
  CashbookExpenses: undefined;
  BusinessReports: undefined;
  NewPurchase: undefined;
  SettingsSync: undefined;
  EmployeePermissions: undefined;
};
