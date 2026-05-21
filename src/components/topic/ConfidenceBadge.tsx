import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Confidence } from '@/data/types';
import { MethodologyInfo } from '@/components/MethodologyInfo';

interface Props {
  confidence: Confidence;
  showLabel?: boolean;
}

export function ConfidenceBadge({ confidence, showLabel = true }: Props) {
  const { colors } = useTheme();
  const cfg = {
    high: { label: 'Hohe Quellenkonsens', filled: 3, color: colors.teal600, key: 'confidence-high' },
    medium: { label: 'Mittlere Quellenlage', filled: 2, color: colors.amber600, key: 'confidence-medium' },
    low: { label: 'Vorläufig', filled: 1, color: colors.coral600, key: 'confidence-low' },
  }[confidence];
  return (
    <View style={styles.badge}>
      <View style={styles.bars}>
        {[1, 2, 3].map((i) => (
          <View
            key={i}
            style={[
              styles.bar,
              {
                height: 4 + i * 2,
                backgroundColor: i <= cfg.filled ? cfg.color : colors.borderSecondary,
              },
            ]}
          />
        ))}
      </View>
      {showLabel ? <Text style={[styles.label, { color: colors.textTertiary }]}>{cfg.label}</Text> : null}
      <MethodologyInfo methodKey={cfg.key} size={11} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 1.5, height: 11 },
  bar: { width: 3, borderRadius: 1 },
  label: { fontSize: 11, letterSpacing: 0.2 },
});
