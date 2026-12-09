import React, { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

export interface AppInputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  error?: string;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export function AppInput({
  label,
  helperText,
  error,
  leftElement,
  rightElement,
  containerStyle,
  style,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : isFocused
      ? colors.primary
      : colors.border;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <AppText variant="labelLg" color="primary" style={{ marginBottom: spacing.gutterXs + 2 }}>
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.surfaceContainer,
            borderColor,
            borderWidth: isFocused || error ? 1.5 : 1,
            borderRadius: radius.default,
            minHeight: spacing.touchMin,
            paddingHorizontal: spacing.gutterMd - 4,
          },
        ]}
      >
        {leftElement ? <View style={styles.leftSlot}>{leftElement}</View> : null}

        <TextInput
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            typography.bodyLg,
            { color: colors.textPrimary },
            style,
          ]}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />

        {rightElement ? <View style={styles.rightSlot}>{rightElement}</View> : null}
      </View>

      {error ? (
        <AppText variant="labelMd" color="error" style={{ marginTop: spacing.gutterXs }}>
          {error}
        </AppText>
      ) : helperText ? (
        <AppText variant="bodyMd" color="secondary" style={{ marginTop: spacing.gutterXs }}>
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
  leftSlot: {
    marginRight: 8,
  },
  rightSlot: {
    marginLeft: 8,
  },
});
