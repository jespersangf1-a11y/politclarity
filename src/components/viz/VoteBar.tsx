import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';

interface Props {
  yes: number;
  no: number;
  abstain?: number;
  context?: string;
}

export const VoteBar = React.memo(function VoteBar({ yes, no, abstain = 0, context }: Props) {
  const { colors } = useTheme();
  const total = yes + no + abstain;
  const pYes = total > 0 ? (yes / total) * 100 : 0;
  const pNo = total > 0 ? (no / total) * 100 : 0;
  const pAb = total > 0 ? (abstain / total) * 100 : 0;
  const passed = yes > no;

  return (
    <View>
      <View style={[styles.track, { backgroundColor: colors.bgSecondary }]}>
        <View
          style={{
            width: `${pYes}%`,
            backgroundColor: passed ? colors.teal600 : colors.borderSecondary,
          }}
        />
        <View style={{ width: `${pAb}%`, backgroundColor: colors.borderSecondary }} />
        <View
          style={{
            width: `${pNo}%`,
            backgroundColor: !passed ? colors.coral600 : colors.borderSecondary,
            opacity: 0.6,
          }}
        />
      </View>
      <View style={styles.labels}>
        <View style={styles.labelGroup}>
          <View style={[styles.swatch, { backgroundColor: passed ? colors.teal600 : colors.borderSecondary }]} />
          <Text style={[styles.lt, { color: colors.textPrimary }]}>{yes}</Text>
          <Text style={[styles.ll, { color: colors.textTertiary }]}>Ja</Text>
        </View>
        <View style={styles.labelGroup}>
          <View style={[styles.swatch, { backgroundColor: !passed ? colors.coral600 : colors.borderSecondary, opacity: 0.6 }]} />
          <Text style={[styles.lt, { color: colors.textPrimary }]}>{no}</Text>
          <Text style={[styles.ll, { color: colors.textTertiary }]}>Nein</Text>
        </View>
        {abstain > 0 ? (
          <View style={styles.labelGroup}>
            <View style={[styles.swatch, { backgroundColor: colors.borderSecondary }]} />
            <Text style={[styles.lt, { color: colors.textPrimary }]}>{abstain}</Text>
            <Text style={[styles.ll, { color: colors.textTertiary }]}>Enth.</Text>
          </View>
        ) : null}
        <View style={{ flex: 1 }} />
        <Text style={[styles.outcome, { color: passed ? colors.teal600 : colors.coral600 }]}>
          {passed ? 'Angenommen' : 'Abgelehnt'}
        </Text>
      </View>
      {context ? <Text style={[styles.context, { color: colors.textTertiary }]}>{context}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  track: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden' },
  labels: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 14, flexWrap: 'wrap' },
  labelGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 8, height: 8, borderRadius: 2 },
  lt: { fontSize: 13, fontWeight: '500' },
  ll: { fontSize: 11.5 },
  outcome: { fontSize: 12, fontWeight: '500' },
  context: { fontSize: 11, marginTop: 8, letterSpacing: 0.2 },
});
