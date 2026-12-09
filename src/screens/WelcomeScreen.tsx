import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton, AppCard, AppInput, AppText } from '../components/ui';
import { BrandLogo } from '../components/ui/BrandLogo';
import { palette, useTheme } from '../theme';

export interface WelcomeScreenProps {
  onContinueOtp?: (phone: string) => void;
  onSignInPassword?: (identifier: string, password: string) => Promise<void> | void;
  onCreateShop?: () => void;
}

export function WelcomeScreen({
  onContinueOtp,
  onSignInPassword,
  onCreateShop,
}: WelcomeScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, radius, spacing } = useTheme();
  const [language, setLanguage] = useState<'en' | 'ur'>('en');
  const [authMode, setAuthMode] = useState<'otp' | 'password'>('otp');
  const [phone, setPhone] = useState('300 4128950');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePrimarySubmit = async () => {
    setErrorMsg(null);
    if (authMode === 'otp') {
      onContinueOtp?.(`+92${phone.replace(/\s+/g, '')}`);
      return;
    }
    if (!identifier.trim() || !password) {
      setErrorMsg('Please enter both email/phone and password');
      return;
    }
    try {
      setLoading(true);
      await onSignInPassword?.(identifier.trim(), password);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.gutterLg }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Deep Forest Curved Hero Header */}
        <View
          style={[
            styles.hero,
            {
              paddingTop: insets.top + spacing.gutterMd,
              paddingHorizontal: spacing.pageMargin,
              paddingBottom: spacing.gutterLg + 4,
              borderBottomLeftRadius: radius.xl,
              borderBottomRightRadius: radius.xl,
            },
          ]}
        >
          <View style={styles.brandRow}>
            <View style={styles.brandLeft}>
              <BrandLogo size={38} variant="roundedSquare" />
              <View style={styles.brandTextWrap}>
                <AppText variant="titleMd" style={styles.heroTitle}>
                  Digital Dukaan
                </AppText>
                <AppText variant="labelSm" style={styles.heroTagline}>
                  Retail Operating System
                </AppText>
              </View>
            </View>

            <Pressable
              onPress={() => setLanguage((prev) => (prev === 'en' ? 'ur' : 'en'))}
              accessibilityRole="button"
              style={styles.langPill}
            >
              <AppText variant="labelMd" style={styles.langPillText}>
                {language === 'en' ? '文A  EN / اردو' : '文A  اردو / EN'}
              </AppText>
            </Pressable>
          </View>

          <AppText
            variant="headlineLg"
            style={[styles.heroHeadline, { marginTop: spacing.gutterLg }]}
          >
            {language === 'en'
              ? 'Run your entire shop from your phone'
              : 'اپنی پوری دکان فون سے چلائیں'}
          </AppText>

          <AppText
            variant="bodyMd"
            style={[styles.heroSubtitle, { marginTop: spacing.gutterSm }]}
          >
            Billing, stock, supplier ledger, and customer udhaar—built to work smoothly
            even without internet.
          </AppText>

          <View style={[styles.featurePills, { marginTop: spacing.gutterMd }]}>
            <View style={styles.featurePill}>
              <AppText variant="labelMd" style={styles.featurePillText}>
                ⊘ Works offline
              </AppText>
            </View>
            <View style={styles.featurePill}>
              <AppText variant="labelMd" style={styles.featurePillText}>
                🛡 Auto cloud backup
              </AppText>
            </View>
          </View>
        </View>

        {/* Body Cards */}
        <View style={{ paddingHorizontal: spacing.pageMargin, marginTop: spacing.gutterMd }}>
          <AppCard variant="elevated">
            <AppText variant="headlineMd" color="primary">
              Sign in to your shop
            </AppText>
            <AppText
              variant="bodyMd"
              color="secondary"
              style={{ marginTop: spacing.gutterXs, marginBottom: spacing.gutterMd }}
            >
              {authMode === 'otp'
                ? 'Enter your mobile number to receive a 6-digit verification code.'
                : 'Sign in with your email or phone number and password.'}
            </AppText>

            {authMode === 'otp' ? (
              <AppInput
                label="Mobile number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="300 4128950"
                helperText="We will send an SMS OTP to verify"
                leftElement={
                  <View style={styles.countryPrefix}>
                    <AppText variant="labelLg" color="primary" tabularNums>
                      +92
                    </AppText>
                  </View>
                }
              />
            ) : (
              <View style={styles.passwordFields}>
                <AppInput
                  label="Email or phone"
                  value={identifier}
                  onChangeText={setIdentifier}
                  autoCapitalize="none"
                  placeholder="owner@digitaldukaan.pk"
                />
                <AppInput
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  placeholder="Enter your password"
                />
              </View>
            )}

            {errorMsg ? (
              <AppText
                variant="labelMd"
                color="error"
                style={{ marginTop: spacing.gutterSm }}
              >
                {errorMsg}
              </AppText>
            ) : null}

            <AppButton
              label={
                authMode === 'otp' ? 'Continue with phone OTP →' : 'Sign in →'
              }
              variant="primary"
              fullWidth
              loading={loading}
              onPress={() => {
                void handlePrimarySubmit();
              }}
              style={{ marginTop: spacing.gutterMd }}
            />

            <View style={[styles.authLinksRow, { marginTop: spacing.gutterMd }]}>
              <Pressable
                onPress={() =>
                  setAuthMode((prev) => (prev === 'otp' ? 'password' : 'otp'))
                }
              >
                <AppText variant="labelLg" color="brand">
                  {authMode === 'otp' ? 'Sign in with password' : 'Sign in with phone OTP'}
                </AppText>
              </Pressable>

              <Pressable onPress={() => undefined}>
                <AppText variant="bodyMd" color="secondary">
                  Recover account
                </AppText>
              </Pressable>
            </View>
          </AppCard>

          {/* New to Digital Dukaan Card */}
          <AppCard
            variant="outlined"
            style={{ marginTop: spacing.gutterMd }}
          >
            <View style={styles.createShopRow}>
              <View style={styles.createShopText}>
                <AppText variant="titleMd" color="primary">
                  New to Digital Dukaan?
                </AppText>
                <AppText
                  variant="bodyMd"
                  color="secondary"
                  style={{ marginTop: 2 }}
                >
                  Set up your shop in 2 minutes
                </AppText>
              </View>

              <AppButton
                label="Create shop"
                variant="secondary"
                onPress={onCreateShop}
              />
            </View>
          </AppCard>

          <AppText
            variant="labelSm"
            color="secondary"
            style={[styles.bottomCaption, { marginTop: spacing.gutterLg }]}
          >
            Simple Mode & Advanced Mode • Light & Dark ready
          </AppText>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  hero: {
    backgroundColor: palette.primaryDarkForest,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandTextWrap: {
    marginLeft: 10,
  },
  heroTitle: {
    color: palette.white,
  },
  heroTagline: {
    color: palette.primary70,
  },
  langPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  langPillText: {
    color: palette.white,
  },
  heroHeadline: {
    color: palette.white,
    fontSize: 28,
    lineHeight: 34,
  },
  heroSubtitle: {
    color: '#B8CBC4',
  },
  featurePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  featurePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: 'rgba(22, 163, 123, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(128, 248, 203, 0.2)',
  },
  featurePillText: {
    color: palette.primary95,
  },
  countryPrefix: {
    paddingRight: 10,
    borderRightWidth: 1,
    borderRightColor: palette.border,
  },
  passwordFields: {
    gap: 12,
  },
  authLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  createShopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  createShopText: {
    flex: 1,
  },
  bottomCaption: {
    textAlign: 'center',
  },
});
