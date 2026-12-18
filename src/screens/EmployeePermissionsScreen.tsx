import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBadge, AppButton, AppCard, AppInput, AppText } from '../components/ui';
import { useOptionalAuth } from '../context/AuthContext';
import {
  authService,
  financeService,
  type EmployeeRecord,
  type RoleRecord,
  type SessionRecord,
} from '../services';
import { useTheme } from '../theme';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  roleId?: string;
  phone: string;
  status: string;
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
    status: 'active',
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
    status: 'active',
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

function mapEmployeeToStaff(emp: EmployeeRecord): StaffMember {
  const code = emp.role.code.toLowerCase();
  const isOwnerOrAdmin = code.includes('owner') || code.includes('admin') || code.includes('manager');
  return {
    id: emp.membershipId,
    name: emp.fullName,
    role: emp.role.name,
    roleId: emp.role.id,
    phone: emp.phone ?? emp.email ?? 'No contact',
    status: emp.status,
    device: 'Registered Shop Member',
    lastActive: emp.status === 'active' ? 'Active' : emp.status,
    permissions: {
      posSales: isOwnerOrAdmin || code.includes('cashier'),
      editStock: isOwnerOrAdmin || code.includes('inventory'),
      returnsCancel: isOwnerOrAdmin,
      viewReports: isOwnerOrAdmin || code.includes('accountant'),
    },
  };
}

export interface EmployeePermissionsScreenProps {
  onBack?: () => void;
}

export function EmployeePermissionsScreen({ onBack }: EmployeePermissionsScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, radius, spacing } = useTheme();
  const auth = useOptionalAuth();
  const isLive = Boolean(auth?.isAuthenticated);

  const [staff, setStaff] = useState<StaffMember[]>(isLive ? [] : INITIAL_STAFF);
  const [selectedId, setSelectedId] = useState<string>('1');
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);

  const [showInvite, setShowInvite] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [invitePhone, setInvitePhone] = useState('');
  const [invitePassword, setInvitePassword] = useState('');
  const [inviteRoleId, setInviteRoleId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = async () => {
    if (!auth?.isAuthenticated) return;
    try {
      const [empList, roleList, sessionList] = await Promise.all([
        financeService.listEmployees().catch(() => []),
        financeService.listRoles().catch(() => []),
        authService.listSessions().catch(() => []),
      ]);
      const mapped = empList.map(mapEmployeeToStaff);
      setStaff(mapped);
      if (mapped[0] && !mapped.some((m) => m.id === selectedId)) {
        setSelectedId(mapped[0].id);
      }
      setRoles(roleList);
      if (roleList[0] && !inviteRoleId) {
        setInviteRoleId(roleList[0].id);
      }
      setSessions(sessionList);
    } catch {
      // Keep current state
    }
  };

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth?.isAuthenticated]);

  const activeMember = staff.find((s) => s.id === selectedId) ?? staff[0];

  const handleInvite = async () => {
    setErrorMsg(null);
    if (!inviteName.trim() || !invitePassword || !inviteRoleId) {
      setErrorMsg('Name, password, and role are required.');
      return;
    }
    try {
      setSubmitting(true);
      await financeService.createEmployee({
        fullName: inviteName.trim(),
        phone: invitePhone.trim() || undefined,
        password: invitePassword,
        roleId: inviteRoleId,
      });
      setInviteName('');
      setInvitePhone('');
      setInvitePassword('');
      setShowInvite(false);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to invite employee');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (member: StaffMember) => {
    if (!isLive) return;
    const nextStatus = member.status === 'active' ? 'inactive' : 'active';
    try {
      await financeService.updateEmployee(member.id, { status: nextStatus });
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update employee status');
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await authService.revokeSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to revoke session');
    }
  };

  const togglePerm = (key: keyof StaffMember['permissions']) => {
    if (!activeMember) return;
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

        <AppButton
          label={showInvite ? 'Close' : '+ Invite'}
          variant="primary"
          onPress={() => setShowInvite((prev) => !prev)}
        />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.pageMargin,
          paddingTop: spacing.gutterMd,
          paddingBottom: insets.bottom + spacing.gutterLg,
          gap: spacing.gutterMd,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {showInvite ? (
          <AppCard variant="outlined">
            <AppText variant="titleMd" color="primary">
              Invite staff member
            </AppText>
            <AppInput
              label="Full name"
              value={inviteName}
              onChangeText={setInviteName}
              placeholder="e.g. Usman Ali"
              containerStyle={{ marginTop: 12 }}
            />
            <AppInput
              label="Phone number"
              value={invitePhone}
              onChangeText={setInvitePhone}
              placeholder="+923001234567"
              keyboardType="phone-pad"
              containerStyle={{ marginTop: 12 }}
            />
            <AppInput
              label="Temporary password"
              value={invitePassword}
              onChangeText={setInvitePassword}
              placeholder="Minimum 8 characters"
              secureTextEntry
              containerStyle={{ marginTop: 12 }}
            />
            {roles.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginTop: 12 }}
              >
                <View style={styles.staffTabs}>
                  {roles.map((r) => {
                    const active = r.id === inviteRoleId;
                    return (
                      <Pressable
                        key={r.id}
                        onPress={() => setInviteRoleId(r.id)}
                        style={[
                          styles.staffChip,
                          {
                            backgroundColor: active ? colors.primaryContainer : colors.surface,
                            borderColor: active ? colors.primary : colors.border,
                            borderRadius: radius.default,
                          },
                        ]}
                      >
                        <AppText variant="labelMd" color="primary">
                          {r.name}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            ) : null}
            <AppButton
              label={submitting ? 'Inviting...' : 'Send invite'}
              variant="primary"
              disabled={submitting}
              onPress={() => void handleInvite()}
              style={{ marginTop: 14 }}
            />
          </AppCard>
        ) : null}

        {errorMsg ? (
          <AppText variant="labelMd" color="error">
            {errorMsg}
          </AppText>
        ) : null}

        {/* Staff Selector */}
        <AppText variant="titleMd" color="primary">
          Select staff member ({staff.length})
        </AppText>
        <View style={styles.staffTabs}>
          {staff.map((member) => {
            const active = member.id === activeMember?.id;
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
        {activeMember ? (
          <AppCard variant="outlined">
            <View style={styles.rowBetween}>
              <View style={styles.flex1}>
                <AppText variant="titleMd" color="primary">
                  {activeMember.name}
                </AppText>
                <AppText variant="labelSm" color="secondary" tabularNums>
                  {activeMember.phone}
                </AppText>
              </View>
              <Pressable onPress={() => void handleToggleStatus(activeMember)}>
                <AppBadge
                  variant={activeMember.status === 'active' ? 'paid' : 'udhaar'}
                  label={`${activeMember.role} • ${activeMember.status}`}
                />
              </Pressable>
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
        ) : null}

        {/* Active Devices */}
        <AppText variant="titleMd" color="primary">
          Active device sessions
        </AppText>
        {isLive ? (
          sessions.length === 0 ? (
            <AppCard variant="outlined">
              <AppText variant="bodyMd" color="secondary">
                No active sessions reported.
              </AppText>
            </AppCard>
          ) : (
            sessions.map((session) => (
              <AppCard key={session.id} variant="outlined">
                <View style={styles.rowBetween}>
                  <View style={styles.flex1}>
                    <AppText variant="titleMd" color="primary">
                      📱 {session.platform.toUpperCase()} Device
                    </AppText>
                    <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                      {session.ipAddress ?? 'Local'} •{' '}
                      {new Date(session.lastUsedAt ?? session.createdAt).toLocaleString()}
                    </AppText>
                  </View>
                  <AppButton
                    label="Revoke"
                    variant="destructive"
                    onPress={() => void handleRevokeSession(session.id)}
                  />
                </View>
              </AppCard>
            ))
          )
        ) : activeMember ? (
          <AppCard variant="outlined">
            <View style={styles.rowBetween}>
              <View style={styles.flex1}>
                <AppText variant="titleMd" color="primary">
                  📱 {activeMember.device}
                </AppText>
                <AppText variant="labelSm" color="secondary" style={{ marginTop: 2 }}>
                  {activeMember.lastActive} • Main Branch
                </AppText>
              </View>
              <AppButton label="Revoke" variant="destructive" />
            </View>
          </AppCard>
        ) : null}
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
