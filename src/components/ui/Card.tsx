import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { radii, spacing } from '@/theme/useTheme';

interface Props { children: React.ReactNode; padded?: boolean; style?: StyleProp<ViewStyle>; }

export function Card({ children, padded = true, style }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.base, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }, padded && styles.padded, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.card, borderWidth: StyleSheet.hairlineWidth },
  padded: { padding: spacing.lg },
});
