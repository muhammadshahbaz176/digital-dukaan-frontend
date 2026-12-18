import { type BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { BottomTabBar, type MainTab } from '../components/layout/BottomTabBar';
import { useAuth } from '../context/AuthContext';
import { AddProductScreen } from '../screens/AddProductScreen';
import { BusinessReportsScreen } from '../screens/BusinessReportsScreen';
import { CashbookExpensesScreen } from '../screens/CashbookExpensesScreen';
import { CustomerLedgerScreen } from '../screens/CustomerLedgerScreen';
import { EmployeePermissionsScreen } from '../screens/EmployeePermissionsScreen';
import { HomeDashboardScreen } from '../screens/HomeDashboardScreen';
import { InventoryImportBarcodeScreen } from '../screens/InventoryImportBarcodeScreen';
import { InventoryScreen } from '../screens/InventoryScreen';
import { InvoiceScreen } from '../screens/InvoiceScreen';
import { KhataScreen } from '../screens/KhataScreen';
import { MoreHubScreen } from '../screens/MoreHubScreen';
import { NewPurchaseScreen } from '../screens/NewPurchaseScreen';
import { OtpVerificationScreen } from '../screens/OtpVerificationScreen';
import { ReturnExchangeScreen } from '../screens/ReturnExchangeScreen';
import { SalesScreen } from '../screens/SalesScreen';
import { SettingsSyncScreen } from '../screens/SettingsSyncScreen';
import { ShopSetupScreen } from '../screens/ShopSetupScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import type { MainTabParamList, RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

interface ShopMeta {
  shopName: string;
  branchName: string;
}

function renderBottomTabBar({ state, navigation }: BottomTabBarProps) {
  const activeRouteName = state.routes[state.index]?.name as MainTab | undefined;
  return (
    <BottomTabBar
      activeTab={activeRouteName ?? 'Home'}
      onSelectTab={(tab) => navigation.navigate(tab)}
    />
  );
}

function MainTabsNavigator({ shopMeta }: { shopMeta: ShopMeta }) {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={renderBottomTabBar}
    >
      <Tab.Screen name="Home">
        {({ navigation }) => (
          <HomeDashboardScreen
            shopName={shopMeta.shopName}
            branchName={shopMeta.branchName}
            showTabBar={false}
            onQuickNewSale={() => navigation.navigate('Sales')}
            onQuickAddProduct={() => navigation.getParent()?.navigate('AddProduct')}
            onQuickKhata={() => navigation.navigate('Khata')}
            onQuickExpense={() => navigation.getParent()?.navigate('CashbookExpenses')}
            onViewReports={() => navigation.getParent()?.navigate('BusinessReports')}
          />
        )}
      </Tab.Screen>

      <Tab.Screen name="Sales">
        {({ navigation }) => (
          <SalesScreen
            shopName={shopMeta.shopName}
            branchName={shopMeta.branchName}
            showTabBar={false}
            onCreateInvoice={(payload) =>
              navigation.getParent()?.navigate('Invoice', {
                saleId: payload.saleId,
                invoiceNumber: payload.invoiceNumber,
                totalAmount: payload.total,
                paymentType: payload.paymentType,
              })
            }
          />
        )}
      </Tab.Screen>

      <Tab.Screen name="Inventory">
        {({ navigation }) => (
          <InventoryScreen
            shopName={shopMeta.shopName}
            branchName={shopMeta.branchName}
            showTabBar={false}
            onAddProduct={() => navigation.getParent()?.navigate('AddProduct')}
            onOpenImport={() =>
              navigation.getParent()?.navigate('InventoryImportBarcode', {
                isOnboarding: false,
              })
            }
          />
        )}
      </Tab.Screen>

      <Tab.Screen name="Khata">
        {({ navigation }) => (
          <KhataScreen
            shopName={shopMeta.shopName}
            branchName={shopMeta.branchName}
            showTabBar={false}
            onSelectCustomer={(party) =>
              navigation.getParent()?.navigate('CustomerLedger', { party })
            }
          />
        )}
      </Tab.Screen>

      <Tab.Screen name="More">
        {({ navigation }) => (
          <MoreHubScreen
            shopName={shopMeta.shopName}
            branchName={shopMeta.branchName}
            showTabBar={false}
            onOpenCashbook={() => navigation.getParent()?.navigate('CashbookExpenses')}
            onOpenReports={() => navigation.getParent()?.navigate('BusinessReports')}
            onOpenPurchases={() => navigation.getParent()?.navigate('NewPurchase')}
            onOpenEmployees={() => navigation.getParent()?.navigate('EmployeePermissions')}
            onOpenSettingsSync={() => navigation.getParent()?.navigate('SettingsSync')}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const auth = useAuth();
  const [localShopMeta, setLocalShopMeta] = useState<ShopMeta>({
    shopName: 'Al-Madina Kiryana',
    branchName: 'Saddar Branch',
  });
  const shopMeta: ShopMeta = auth.isAuthenticated
    ? { shopName: auth.shopName, branchName: auth.branchName }
    : localShopMeta;

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
      >
        <Stack.Screen name="Splash">
          {({ navigation }) => (
            <SplashScreen
              onFinish={() =>
                navigation.replace(auth.isAuthenticated ? 'MainTabs' : 'Welcome')
              }
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Welcome">
          {({ navigation }) => (
            <WelcomeScreen
              onContinueOtp={(phone) =>
                navigation.navigate('OtpVerification', { phone })
              }
              onSignInPassword={async (identifier, password) => {
                await auth.signInWithPassword(identifier, password);
                navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
              }}
              onCreateShop={() => navigation.navigate('ShopSetup')}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="OtpVerification">
          {({ navigation, route }) => (
            <OtpVerificationScreen
              phone={route.params.phone}
              onBack={() => navigation.goBack()}
              onVerified={() =>
                navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] })
              }
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="ShopSetup">
          {({ navigation }) => (
            <ShopSetupScreen
              onBack={() => navigation.goBack()}
              onContinue={(data) => {
                setLocalShopMeta({
                  shopName: data.shopName,
                  branchName: data.branchName,
                });
                navigation.navigate('InventoryImportBarcode', {
                  isOnboarding: true,
                });
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="InventoryImportBarcode">
          {({ navigation, route }) => {
            const isOnboarding = route.params?.isOnboarding ?? false;
            return (
              <InventoryImportBarcodeScreen
                isOnboarding={isOnboarding}
                onBack={() => navigation.goBack()}
                onSkip={() =>
                  navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] })
                }
                onFinish={() => {
                  if (isOnboarding) {
                    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
                  } else {
                    navigation.goBack();
                  }
                }}
                onAddManualProduct={() => navigation.navigate('AddProduct')}
              />
            );
          }}
        </Stack.Screen>

        <Stack.Screen name="MainTabs">
          {() => <MainTabsNavigator shopMeta={shopMeta} />}
        </Stack.Screen>

        <Stack.Screen name="Invoice">
          {({ navigation, route }) => (
            <InvoiceScreen
              saleId={route.params?.saleId}
              invoiceNumber={route.params?.invoiceNumber}
              totalAmount={route.params?.totalAmount}
              paymentType={route.params?.paymentType}
              onBack={() => navigation.goBack()}
              onReturnItem={() =>
                navigation.navigate('ReturnExchange', {
                  saleId: route.params?.saleId,
                  invoiceNumber: route.params?.invoiceNumber,
                })
              }
              onNewSale={() => navigation.goBack()}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="ReturnExchange">
          {({ navigation, route }) => (
            <ReturnExchangeScreen
              saleId={route.params?.saleId}
              invoiceNumber={route.params?.invoiceNumber}
              onBack={() => navigation.goBack()}
              onConfirmReturn={() => navigation.navigate('MainTabs')}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="AddProduct">
          {({ navigation }) => (
            <AddProductScreen
              onBack={() => navigation.goBack()}
              onSave={() => navigation.goBack()}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="CustomerLedger">
          {({ navigation, route }) => (
            <CustomerLedgerScreen
              customerId={route.params?.party?.id}
              customerName={route.params?.party?.name}
              customerPhone={route.params?.party?.phone}
              netBalance={route.params?.party?.balance}
              onBack={() => navigation.goBack()}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="CashbookExpenses">
          {({ navigation }) => (
            <CashbookExpensesScreen onBack={() => navigation.goBack()} />
          )}
        </Stack.Screen>

        <Stack.Screen name="BusinessReports">
          {({ navigation }) => (
            <BusinessReportsScreen onBack={() => navigation.goBack()} />
          )}
        </Stack.Screen>

        <Stack.Screen name="NewPurchase">
          {({ navigation }) => (
            <NewPurchaseScreen
              onBack={() => navigation.goBack()}
              onReceiveStock={() => navigation.goBack()}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="SettingsSync">
          {({ navigation }) => (
            <SettingsSyncScreen
              onBack={() => navigation.goBack()}
              onOpenEmployees={() => navigation.navigate('EmployeePermissions')}
              onSignOut={async () => {
                await auth.signOut();
                navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="EmployeePermissions">
          {({ navigation }) => (
            <EmployeePermissionsScreen onBack={() => navigation.goBack()} />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
