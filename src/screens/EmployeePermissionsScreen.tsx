import React, { useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppText } from '../components/ui';
import { useTheme } from '../theme';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  phone: string;
  device: string;
  lastActive: string;
  permissions: {
    posSales: boolean;
    editStock: boolean;
    returnsCancel: boolean;
    viewReports: boolean;
  };
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: '1',
    name: 'Usman Ali',
    role: 'Cashier',
    phone: '+92 301 5541200',
    device: 'Redmi Note 12 • Android',
    lastActive: 'Active now',
    permissions: {
      posSales: true,
      editStock: false,
      returnsCancel: false,
      viewReports: false,
    },
  },
  {
    id: '2',
    name: 'Bilal Khan',
    role: 'Inventory Manager',
    phone: '+92 333 9981234',
    device: 'Samsung Galaxy A34 • Android',
    lastActive: '2h ago',
    permissions: {
      posSales: false,
      editStock: true,
      returnsCancel: false,
      viewReports: true,
    },
  },
];

export interface EmployeePermissionsScreenProps {
  onBack?: () => void;
}

export function EmployeePermissionsScreen({ onBack }: EmployeePermissionsScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [selectedId, setSelectedId] = useState<string>('1');

  const activeMember = staff.find((s) => s.id === selectedId) ?? staff[0]!;

  const togglePerm = (key: keyof StaffMember['permissions']) => {
    setStaff((prev) =>
      prev.map((member) =>
        member.id === activeMember.id
          ? {
              ...member,
              permissions: {
                ...member.permissions,
                [key]: !member.permissions[key],
              },
            }
          : member,
      ),
    );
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
            Employees & Devices
          </AppText>
          <AppText variant="labelSm" color="secondary">
            Role permissions & active sessions
          </AppText>
        </View>

        <AppButton label="+ Invite" variant="primary" />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: insets.bottom + spacing.gutterLg,
          gap: spacing.gutterMd,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Staff Selector */}
        <AppText variant="titleMd" color="primary">
          Select staff member
        </AppText>
        <View style={styles.staffTabs}>
          {staff.map((member) => {
            const active = member.id === activeMember.id;
            return (
              <Pressable
                key={member.id}
                onPress={() => setSelectedId(member.id)}
                style={[
                  styles.staffChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceContainer,
                    borderColor: active ? colors.primary : colors.border,
                    borderRadius: radius.default,
                  },
                ]}
              >
                <AppText
                  variant="labelLg"
                  style={{ color: active ? colors.onPrimary : colors.textPrimary }}
                >
                  {member.name}
                </AppText>
                <AppText
                  variant="labelSm"
                  style={{ color: active ? colors.primaryContainer : colors.textSecondary }}
                >
                  {member.role}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        {/* Permissions Card */}
        <AppCard variant="outlined">
          <View style={styles.rowBetween}>
            <View>
              <AppText variant="titleMd" color="primary">
                {activeMember.name}
              </AppText>
              <AppText variant="labelSm" color="secondary" tabularNums>
                {activeMember.phone}
              </AppText>
            </View>
            <AppBadge variant="paid" label={activeMember.role} />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {[
            {
              key: 'posSales' as const,
              title: 'Create POS Sales & Invoices',
              desc: 'Allows billing & receiving customer Khata payments',
            },
            {
              key: 'editStock' as const,
              title: 'Add & Adjust Inventory',
              desc: 'Modify stock counts, cost prices, and receive purchases',
            },
            {
              key: 'returnsCancel' as const,
              title: 'Process Returns & Cancellations',
              desc: 'Issue cash refunds and cancel completed invoices',
            },
            {
              key: 'viewReports' as const,
              title: 'View Profit & Business Reports',
              desc: 'Access net profit margins and branch comparison',
            },
          ].map((perm, idx, arr) => (
            <View
              key={perm.key}
              style={[
                styles.permRow,
                {
                  borderBottomWidth: idx < arr.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={styles.flex1}>
                <AppText variant="labelLg" color="primary">
                  {perm.title}
                </AppText>
                <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                  {perm.desc}
                </AppText>
              </View>
              <Switch
                value={activeMember.permissions[perm.key]}
                onValueChange={() => togglePerm(perm.key)}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>
          ))}
        </AppCard>

        {/* Active Devices */}
        <AppText variant="titleMd" color="primary">
          Active device session
        </AppText>
        <AppCard variant="outlined">
          <View style={styles.rowBetween}>
            <View style={styles.flex1}>
              <AppText variant="titleMd" color="primary">
                📱 {activeMember.device}
              </AppText>
              <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                {activeMember.lastActive} • Saddar Branch
              </AppText>
            </View>
            <AppButton label="Revoke" variant="destructive" />
          </View>
        </AppCard>
      </ScrollView>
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
  staffTabs: {
    flexDirection: 'row',
    gap: 10,
  },
  staffChip: {
    flex: 1,
    borderWidth: 1,
    padding: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  permRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    gap: 12,
  },
});
