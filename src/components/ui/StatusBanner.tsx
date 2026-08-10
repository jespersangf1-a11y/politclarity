import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';
import { bannerToneSurface, BannerTone } from './tone';

interface Props { tone: BannerTone; title: string; body?: string; }

export function StatusBanner({ tone, title, body }: Props) {
  const { colors } = useTheme();
  const { bg, fg, border } = bannerToneSurface(tone, colors);
  return (
    <View
      accessibilityRole="alert"
      style={[styles.base, { backgroundColor: bg, borderColor: border }]}
    >
      <Text style={[styles.title, { color: fg }]}>{title}</Text>
      {body ? <Text style={[styles.body, { color: colors.textSecondary }]}>{body}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.md, borderWidth: StyleSheet.hairlineWidth, paddingVertical: spacing.md, paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  title: { ...typography.smallMedium },
  body: { ...typography.small, marginTop: spacing.xs / 2 },
});
