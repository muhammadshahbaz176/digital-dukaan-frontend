import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppText } from '../ui/AppText';

export type MainTab = 'Home' | 'Sales' | 'Inventory' | 'Khata' | 'More';

const TABS: Array<{ key: MainTab; icon: string }> = [
  { key: 'Home', icon: '⌂' },
  { key: 'Sales', icon: '🧾' },
  { key: 'Inventory', icon: '📦' },
  { key: 'Khata', icon: '📒' },
  { key: 'More', icon: '⊞' },
];

export interface BottomTabBarProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
}

export function BottomTabBar({ activeTab, onSelectTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.tabBar,
        {
          paddingBottom: Math.max(insets.bottom, 8),
          backgroundColor: colors.surfaceContainer,
          borderTopColor: colors.border,
        },
      ]}
    >
      {TABS.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onSelectTab(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            style={styles.tabItem}
          >
            <AppText variant="bodyMd" color={isActive ? 'brand' : 'secondary'}>
              {tab.icon}
            </AppText>
            <AppText
              variant="labelSm"
              color={isActive ? 'brand' : 'secondary'}
              style={styles.label}
            >
              {tab.key}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  label: {
    marginTop: 2,
  },
});
