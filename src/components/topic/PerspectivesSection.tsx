import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Perspective } from '@/data/types';

interface Props {
  perspectives: Perspective[];
}

export function PerspectivesSection({ perspectives }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <View style={[styles.disclaimer, { borderColor: colors.borderTertiary, backgroundColor: colors.bgSecondary }]}>
        <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
          Bei diesem Thema gibt es nicht eine richtige Lesart. Hier sind die wichtigsten – jede mit klarer Attribution, wer sie vertritt und worauf sie sich beruft.
        </Text>
      </View>
      {perspectives.map((p, i) => (
        <View key={i} style={[styles.card, { borderColor: colors.borderTertiary }]}>
          <Text style={[styles.label, { color: colors.textInfo }]}>{p.label.toUpperCase()}</Text>
          <Text style={[styles.viewpoint, { color: colors.textPrimary }]}>{p.viewpoint}</Text>
          <View style={styles.repBy}>
            <Text style={[styles.repLabel, { color: colors.textTertiary }]}>VERTRETEN VON</Text>
            <View style={styles.chips}>
              {p.representedBy.map((r, j) => (
                <View key={j} style={[styles.chip, { backgroundColor: colors.bgSecondary }]}>
                  <Text style={[styles.chipText, { color: colors.textSecondary }]}>{r}</Text>
                </View>
              ))}
            </View>
          </View>
          {p.reasoning ? (
            <View style={styles.reasoning}>
              <Text style={[styles.repLabel, { color: colors.textTertiary }]}>BEGRÜNDUNG</Text>
              <Text style={[styles.reasoningText, { color: colors.textSecondary }]}>{p.reasoning}</Text>
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  disclaimer: { padding: 12, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth },
  disclaimerText: { fontSize: 12, lineHeight: 17, fontStyle: 'italic' },
  card: { padding: 16, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  label: { fontSize: 11, fontWeight: '500', letterSpacing: 0.6, marginBottom: 8 },
  viewpoint: { fontSize: 14, lineHeight: 21, marginBottom: 14 },
  repBy: { marginBottom: 12 },
  repLabel: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  chip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 5 },
  chipText: { fontSize: 11, fontWeight: '500' },
  reasoning: {},
  reasoningText: { fontSize: 12.5, lineHeight: 18, fontStyle: 'italic' },
});
