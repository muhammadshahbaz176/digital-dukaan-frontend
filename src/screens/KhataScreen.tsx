import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { BottomTabBar, type MainTab } from '../components/layout/BottomTabBar';
import { ShopTopBar } from '../components/layout/ShopTopBar';
import { AppBadge, AppButton, AppCard, AppText } from '../components/ui';
import { useTheme } from '../theme';
import { formatPKR } from '../utils/formatters';

export interface KhataParty {
  id: string;
  initials: string;
  name: string;
  phone: string;
  lastActivity: string;
  balance: number;
  statusVariant: 'udhaar' | 'partial' | 'paid';
  statusLabel: string;
  avatarBg: string;
  avatarFg: string;
}

const CUSTOMERS: KhataParty[] = [
  {
    id: '1',
    initials: 'HA',
    name: 'Haji Abdul Rehman',
    phone: '0300 4128950',
    lastActivity: 'Today',
    balance: 14200,
    statusVariant: 'udhaar',
    statusLabel: 'Due',
    avatarBg: '#BCFFE1',
    avatarFg: '#005138',
  },
  {
    id: '2',
    initials: 'BG',
    name: 'Bilal General Store',
    phone: '0321 8842109',
    lastActivity: 'Today',
    balance: 11800,
    statusVariant: 'udhaar',
    statusLabel: 'Due',
    avatarBg: '#DAF7F1',
    avatarFg: '#102A27',
  },
  {
    id: '3',
    initials: 'ZB',
    name: 'Zainab Bibi',
    phone: '0333 5192044',
    lastActivity: '2d ago',
    balance: 6800,
    statusVariant: 'partial',
    statusLabel: 'Partial',
    avatarBg: '#FFEEDF',
    avatarFg: '#8A4B08',
  },
  {
    id: '4',
    initials: 'KB',
    name: 'Karim Bakery',
    phone: '0345 7710392',
    lastActivity: '5d ago',
    balance: 0,
    statusVariant: 'paid',
    statusLabel: 'Settled',
    avatarBg: '#E7F4ED',
    avatarFg: '#17231F',
  },
];

const SUPPLIERS: KhataParty[] = [
  {
    id: 's1',
    initials: 'MT',
    name: 'Metro Wholesale Traders',
    phone: '0300 1112233',
    lastActivity: 'Yesterday',
    balance: 18500,
    statusVariant: 'udhaar',
    statusLabel: 'Payable',
    avatarBg: '#FFEDEB',
    avatarFg: '#AC3231',
  },
];

export interface KhataScreenProps {
  shopName?: string;
  branchName?: string;
  showTabBar?: boolean;
  onSelectTab?: (tab: MainTab) => void;
  onSelectCustomer?: (party: KhataParty) => void;
}

export function KhataScreen({
  shopName,
  branchName,
  showTabBar = true,
  onSelectTab,
  onSelectCustomer,
}: KhataScreenProps) {
  const { colors, isDark, radius, spacing } = useTheme();
  const [segment, setSegment] = useState<'Customers' | 'Suppliers'>('Customers');
  const [search, setSearch] = useState('');

  const list = useMemo(() => {
    const source = segment === 'Customers' ? CUSTOMERS : SUPPLIERS;
    if (!search.trim()) return source;
    const q = search.trim().toLowerCase();
    return source.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.phone.toLowerCase().includes(q),
    );
  }, [search, segment]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ShopTopBar shopName={shopName} branchName={branchName} />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: spacing.gutterLg,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <AppText variant="headlineMd" color="primary">
            Khata
          </AppText>
          <AppButton
            label={segment === 'Customers' ? '+ Add customer' : '+ Add supplier'}
            variant="primary"
          />
        </View>

        {/* Summary Cards */}
        <View style={[styles.summaryRow, { marginTop: spacing.gutterMd }]}>
          <AppCard variant="outlined" style={styles.summaryCard}>
            <AppText variant="labelMd" color="secondary">
              You will get
            </AppText>
            <AppText variant="titleLg" color="brand" tabularNums style={styles.valText}>
              {formatPKR(32800)}
            </AppText>
            <AppText variant="labelSm" color="secondary">
              From 6 customers
            </AppText>
          </AppCard>

          <AppCard variant="outlined" style={styles.summaryCard}>
            <AppText variant="labelMd" color="secondary">
              You will give
            </AppText>
            <AppText variant="titleLg" color="error" tabularNums style={styles.valText}>
              {formatPKR(18500)}
            </AppText>
            <AppText variant="labelSm" color="secondary">
              To 3 suppliers
            </AppText>
          </AppCard>
        </View>

        {/* Segmented Control */}
        <View
          style={[
            styles.segmentBar,
            {
              backgroundColor: colors.surfaceContainerHigh,
              borderRadius: radius.default,
              marginTop: spacing.gutterMd,
            },
          ]}
        >
          {(['Customers', 'Suppliers'] as const).map((tab) => {
            const active = tab === segment;
            return (
              <Pressable
                key={tab}
                onPress={() => setSegment(tab)}
                style={[
                  styles.segmentBtn,
                  {
                    backgroundColor: active ? colors.surfaceContainer : 'transparent',
                    borderRadius: radius.default,
                  },
                ]}
              >
                <AppText
                  variant="labelLg"
                  color={active ? 'primary' : 'secondary'}
                >
                  {tab}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        {/* Search */}
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.surfaceContainer,
              borderColor: colors.border,
              borderRadius: radius.default,
              minHeight: spacing.touchMin,
              marginTop: spacing.gutterMd,
            },
          ]}
        >
          <AppText variant="bodyMd" color="secondary" style={styles.searchIcon}>
            🔍
          </AppText>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={
              segment === 'Customers'
                ? 'Search customer or phone...'
                : 'Search supplier or phone...'
            }
            placeholderTextColor={colors.textSecondary}
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
        </View>

        {/* Party List */}
        <AppCard
          variant="outlined"
          padding={0}
          style={{ marginTop: spacing.gutterMd }}
        >
          {list.map((party, idx) => (
            <Pressable
              key={party.id}
              onPress={() => onSelectCustomer?.(party)}
              style={({ pressed }) => [
                styles.partyRow,
                {
                  borderBottomWidth: idx < list.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                  backgroundColor: pressed ? colors.surfaceContainerHigh : 'transparent',
                },
              ]}
            >
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: party.avatarBg, borderRadius: radius.full },
                ]}
              >
                <AppText variant="labelLg" style={{ color: party.avatarFg }}>
                  {party.initials}
                </AppText>
              </View>

              <View style={styles.flex1}>
                <AppText variant="titleMd" color="primary">
                  {party.name}
                </AppText>
                <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                  {party.phone} • {party.lastActivity}
                </AppText>
              </View>

              <View style={styles.partyRight}>
                <AppText
                  variant="titleMd"
                  color={party.balance === 0 ? 'brand' : 'error'}
                  tabularNums
                >
                  {formatPKR(party.balance)}
                </AppText>
                <AppBadge
                  variant={party.statusVariant}
                  label={party.statusLabel}
                  style={{ marginTop: 4 }}
                />
              </View>
            </Pressable>
          ))}
        </AppCard>
      </ScrollView>

      {showTabBar ? (
        <BottomTabBar activeTab="Khata" onSelectTab={(tab) => onSelectTab?.(tab)} />
      ) : null}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryCard: {
    flex: 1,
  },
  valText: {
    marginTop: 4,
    marginBottom: 2,
  },
  segmentBar: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 8,
  },
  partyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  partyRight: {
    alignItems: 'flex-end',
  },
});
