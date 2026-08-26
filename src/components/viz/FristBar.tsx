import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';

interface Props {
  pct: number;
  leftLabel: string;
  rightLabel: string;
  muted?: boolean;
}

export const FristBar = React.memo(function FristBar({ pct, leftLabel, rightLabel, muted }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <View style={[styles.track, { backgroundColor: colors.bgSecondary }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${Math.max(0, Math.min(100, pct))}%`,
              backgroundColor: muted ? colors.borderSecondary : colors.textInfo,
            },
          ]}
        />
      </View>
      <View style={styles.labels}>
        <Text style={[styles.label, { color: colors.textTertiary }]}>{leftLabel}</Text>
        <Text style={[styles.label, { color: colors.textTertiary }]}>{rightLabel}</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { marginTop: 14 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  label: { fontSize: 11 },
});
