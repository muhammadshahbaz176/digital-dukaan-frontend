import React, { useEffect, useRef } from 'react';
import { Animated, StatusBar, StyleSheet, View } from 'react-native';
import { AppText } from '../components/ui';
import { BrandLogo } from '../components/ui/BrandLogo';
import { palette, useTheme } from '../theme';

export interface SplashScreenProps {
  onFinish?: () => void;
  durationMs?: number;
}

export function SplashScreen({ onFinish, durationMs = 1800 }: SplashScreenProps) {
  const { spacing } = useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();

    if (!onFinish) {
      return undefined;
    }

    const timer = setTimeout(onFinish, durationMs);
    return () => clearTimeout(timer);
  }, [durationMs, fadeAnim, onFinish, scaleAnim]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      <Animated.View
        style={[
          styles.centerBlock,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <View style={[styles.logoHalo, { marginBottom: spacing.gutterMd }]}>
          <BrandLogo size={76} variant="roundedSquare" />
        </View>

        <AppText variant="headlineLg" style={styles.brandTitle}>
          Digital Dukaan
        </AppText>
        <AppText variant="bodyMd" style={styles.brandSubtitle}>
          Retail Operating System
        </AppText>
      </Animated.View>

      <View style={[styles.footer, { bottom: spacing.gutterXl + 16 }]}>
        <View style={styles.pillRow}>
          <View style={styles.dot} />
          <AppText variant="labelMd" style={styles.footerText}>
            Offline-first • Built for Pakistani shops
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.primaryDarkForest,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  centerBlock: {
    alignItems: 'center',
  },
  logoHalo: {
    padding: 10,
    borderRadius: 24,
    backgroundColor: 'rgba(22, 163, 123, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(128, 248, 203, 0.2)',
  },
  brandTitle: {
    color: palette.white,
    letterSpacing: -0.4,
  },
  brandSubtitle: {
    color: palette.primary90,
    marginTop: 4,
  },
  footer: {
    position: 'absolute',
    alignItems: 'center',
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: palette.primary70,
    marginRight: 8,
  },
  footerText: {
    color: palette.primary95,
  },
});
