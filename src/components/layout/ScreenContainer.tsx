import React from 'react';
import { ScrollView, StatusBar, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';

export interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  padded?: boolean;
  style?: ViewStyle;
}

export function ScreenContainer({
  children,
  scrollable = false,
  padded = true,
  style,
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, spacing } = useTheme();

  const containerStyle: ViewStyle = {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: insets.top,
    paddingBottom: insets.bottom,
  };

  const innerPadding: ViewStyle = padded
    ? { paddingHorizontal: spacing.pageMargin, paddingVertical: spacing.gutterMd }
    : {};

  return (
    <View style={[containerStyle, style]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      {scrollable ? (
        <ScrollView
          contentContainerStyle={[styles.scrollContent, innerPadding]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, innerPadding]}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
