import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';
import { badgeToneStyle, BadgeTone } from './tone';

interface Props { label: string; tone?: BadgeTone; }

export function Badge({ label, tone = 'neutral' }: Props) {
  const { colors } = useTheme();
  const { bg, fg } = badgeToneStyle(tone, colors);
  return (
    <View style={[styles.base, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: fg }]} maxFontSizeMultiplier={1.3}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.sm, paddingVertical: spacing.xs / 2, paddingHorizontal: spacing.sm, alignSelf: 'flex-start' },
  label: { ...typography.tinyMedium },
});
