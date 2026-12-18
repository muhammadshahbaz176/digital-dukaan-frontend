import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ScreenContainer } from '../components/layout/ScreenContainer';
import { AppButton, AppCard, AppInput, AppText } from '../components/ui';
import { authService } from '../services';
import { useTheme } from '../theme';

export interface OtpVerificationScreenProps {
  phone?: string;
  onBack?: () => void;
  onVerified?: (code: string) => void;
}

export function OtpVerificationScreen({
  phone = '+92 300 4128950',
  onBack,
  onVerified,
}: OtpVerificationScreenProps) {
  const { spacing } = useTheme();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleVerify = async () => {
    setErrorMsg(null);
    try {
      setLoading(true);
      await authService.verifyOtp(phone, otp.trim());
      onVerified?.(otp.trim());
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.topRow}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          style={[styles.backBtn, { minWidth: spacing.touchMin, minHeight: spacing.touchMin }]}
        >
          <AppText variant="headlineMd" color="primary">
            ←
          </AppText>
        </Pressable>
        <AppText variant="titleMd" color="primary">
          Verify mobile number
        </AppText>
        <View style={{ minWidth: spacing.touchMin }} />
      </View>

      <AppCard variant="elevated" style={{ marginTop: spacing.gutterMd }}>
        <AppText variant="headlineMd" color="primary">
          Enter 6-digit OTP
        </AppText>
        <AppText
          variant="bodyMd"
          color="secondary"
          style={{ marginTop: spacing.gutterXs, marginBottom: spacing.gutterMd }}
        >
          We sent a verification code via SMS to {phone}.
        </AppText>

        <AppInput
          label="Verification code"
          value={otp}
          onChangeText={setOtp}
          keyboardType="number-pad"
          maxLength={6}
          placeholder="6-digit code"
          helperText="Code expires in 10 minutes"
        />

        {errorMsg ? (
          <AppText variant="labelMd" color="error" style={{ marginTop: spacing.gutterSm }}>
            {errorMsg}
          </AppText>
        ) : null}

        <AppButton
          label="Verify & sign in →"
          variant="primary"
          fullWidth
          loading={loading}
          disabled={otp.trim().length < 4}
          onPress={() => {
            void handleVerify();
          }}
          style={{ marginTop: spacing.gutterMd }}
        />

        <View style={[styles.resendRow, { marginTop: spacing.gutterMd }]}>
          <Pressable onPress={onBack}>
            <AppText variant="labelLg" color="brand">
              Change number
            </AppText>
          </Pressable>
          <Pressable onPress={() => undefined}>
            <AppText variant="bodyMd" color="secondary">
              Resend SMS
            </AppText>
          </Pressable>
        </View>
      </AppCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
