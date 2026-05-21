import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { LargerContext } from '@/data/types';

interface Props {
  context: LargerContext;
}

export function LargerContextSection({ context }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.bgSecondary }]}>
      <Text style={[styles.programLabel, { color: colors.textInfo }]}>{context.programLabel.toUpperCase()}</Text>
      <Text style={[styles.description, { color: colors.textPrimary }]}>{context.description}</Text>
      {context.buildsOn && context.buildsOn.length > 0 ? (
        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: colors.textTertiary }]}>Baut auf</Text>
          <Text style={[styles.rowValue, { color: colors.textSecondary }]}>{context.buildsOn.join(' · ')}</Text>
        </View>
      ) : null}
      {context.replaces && context.replaces.length > 0 ? (
        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: colors.textTertiary }]}>Ersetzt</Text>
          <Text style={[styles.rowValue, { color: colors.textSecondary }]}>{context.replaces.join(' · ')}</Text>
        </View>
      ) : null}
      {context.historicalRoot ? (
        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: colors.textTertiary }]}>Wurzeln</Text>
          <Text style={[styles.rowValue, { color: colors.textSecondary }]}>{context.historicalRoot}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 12 },
  programLabel: { fontSize: 11, fontWeight: '500', letterSpacing: 0.6, marginBottom: 8 },
  description: { fontSize: 14, lineHeight: 21, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 6 },
  rowLabel: { fontSize: 11, fontWeight: '500', minWidth: 64, paddingTop: 1, letterSpacing: 0.2 },
  rowValue: { fontSize: 13, lineHeight: 18, flex: 1 },
});
