import React from 'react';
import { StyleSheet, View } from 'react-native';
import { palette } from '../../theme';

export interface BrandLogoProps {
  size?: number;
  variant?: 'circle' | 'roundedSquare';
}

/**
 * Digital Dukaan 4-quadrant geometric mark matching the Brand guidelines.
 */
export function BrandLogo({ size = 48, variant = 'circle' }: BrandLogoProps) {
  const half = size / 2;
  const radius = variant === 'circle' ? size / 2 : Math.round(size * 0.24);

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: radius,
        },
      ]}
    >
      <View style={styles.row}>
        <View style={{ width: half, height: half, backgroundColor: palette.primary70 }} />
        <View style={{ width: half, height: half, backgroundColor: palette.primary40 }} />
      </View>
      <View style={styles.row}>
        <View style={{ width: half, height: half, backgroundColor: palette.primaryEmerald }} />
        <View style={{ width: half, height: half, backgroundColor: palette.primary10 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
  },
});
