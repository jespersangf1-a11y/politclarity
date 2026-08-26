import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';

interface Props {
  values: number[];
  labels: string[];
}

export const ActivityChart = React.memo(function ActivityChart({ values, labels }: Props) {
  const { colors } = useTheme();
  const max = Math.max(...values, 1);
  return (
    <View>
      <View style={styles.chart}>
        {values.map((v, i) => (
          <View
            key={i}
            style={[
              styles.bar,
              {
                height: Math.max(4, (v / max) * 50),
                backgroundColor: v < max * 0.4 ? colors.borderSecondary : colors.textInfo,
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.labels}>
        {labels.map((l, i) => (
          <Text key={i} style={[styles.label, { color: colors.textTertiary }]}>
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 50,
    marginTop: 12,
    marginBottom: 6,
  },
  bar: { flex: 1, borderRadius: 2 },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { flex: 1, fontSize: 10.5, textAlign: 'center', letterSpacing: 0.2 },
});
