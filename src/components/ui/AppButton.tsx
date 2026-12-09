import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost';

export interface AppButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
  accessibilityLabel,
}: AppButtonProps) {
  const { colors, radius, spacing } = useTheme();
  const isDisabled = disabled || loading;

  const getColors = (pressed: boolean) => {
    if (isDisabled) {
      return {
        bg: variant === 'secondary' || variant === 'ghost' ? 'transparent' : colors.disabledBg,
        fg: variant === 'secondary' || variant === 'ghost' ? colors.textSecondary : colors.disabledText,
        borderColor: variant === 'secondary' ? colors.border : 'transparent',
      };
    }

    switch (variant) {
      case 'secondary':
        return {
          bg: pressed ? colors.surfaceContainerHigh : colors.surfaceContainer,
          fg: colors.textPrimary,
          borderColor: colors.border,
        };
      case 'destructive':
        return {
          bg: pressed ? colors.errorBrand : colors.error,
          fg: colors.textInverse,
          borderColor: 'transparent',
        };
      case 'ghost':
        return {
          bg: pressed ? colors.surfaceContainerHigh : 'transparent',
          fg: colors.primary,
          borderColor: 'transparent',
        };
      case 'primary':
      default:
        return {
          bg: pressed ? colors.primaryEmerald : colors.primary,
          fg: colors.onPrimary,
          borderColor: 'transparent',
        };
    }
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => {
        const scheme = getColors(pressed);
        return [
          styles.base,
          {
            backgroundColor: scheme.bg,
            borderColor: scheme.borderColor,
            borderWidth: variant === 'secondary' ? 1 : 0,
            borderRadius: radius.default,
            minHeight: spacing.touchMin,
            paddingHorizontal: spacing.gutterMd,
            alignSelf: fullWidth ? 'stretch' : 'flex-start',
          },
          style,
        ];
      }}
    >
      {({ pressed }) => {
        const scheme = getColors(pressed);
        return (
          <View style={styles.content}>
            {loading ? (
              <ActivityIndicator size="small" color={scheme.fg} style={styles.leftIcon} />
            ) : leftIcon ? (
              <View style={styles.leftIcon}>{leftIcon}</View>
            ) : null}
            <AppText variant="labelLg" style={{ color: scheme.fg }}>
              {label}
            </AppText>
            {rightIcon ? <View style={styles.rightIcon}>{rightIcon}</View> : null}
          </View>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftIcon: {
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 8,
  },
});
