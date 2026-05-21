import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { FactCheckClaim } from '@/data/types';

interface Props {
  claims: FactCheckClaim[];
}

export function FactCheckSection({ claims }: Props) {
  const { colors } = useTheme();
  const styleFor = (status: FactCheckClaim['status']) => {
    switch (status) {
      case 'bestätigt': return { bg: colors.teal50, fg: colors.teal600, label: 'Bestätigt' };
      case 'bestritten': return { bg: colors.coral50, fg: colors.coral600, label: 'Bestritten' };
      case 'teilweise': return { bg: colors.amber50, fg: colors.amber600, label: 'Teilweise' };
      case 'unbelegt': return { bg: colors.bgSecondary, fg: colors.textSecondary, label: 'Unbelegt' };
    }
  };
  return (
    <View style={styles.list}>
      {claims.map((c, i) => {
        const s = styleFor(c.status);
        return (
          <View key={i} style={[styles.card, { borderColor: colors.borderTertiary }]}>
            <View style={styles.header}>
              <View style={[styles.statusBadge, { backgroundColor: s.bg }]}>
                <Text style={[styles.statusText, { color: s.fg }]}>{s.label}</Text>
              </View>
              <Text style={[styles.by, { color: colors.textTertiary }]}>{c.by}</Text>
            </View>
            <Text style={[styles.claim, { color: colors.textPrimary }]}>„{c.claim}"</Text>
            <Text style={[styles.detail, { color: colors.textSecondary }]}>{c.detail}</Text>
            {c.sources && c.sources.length > 0 ? (
              <View style={[styles.sources, { borderTopColor: colors.borderTertiary }]}>
                <Text style={[styles.sourcesLabel, { color: colors.textTertiary }]}>BELEGE</Text>
                {c.sources.map((src, j) => (
                  <Text key={j} style={[styles.sourceItem, { color: colors.textSecondary }]}>· {src}</Text>
                ))}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  card: { padding: 14, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 5 },
  statusText: { fontSize: 11, fontWeight: '500', letterSpacing: 0.2 },
  by: { fontSize: 11, letterSpacing: 0.2, flex: 1 },
  claim: { fontSize: 14, lineHeight: 20, fontStyle: 'italic', marginBottom: 10, fontFamily: 'Georgia' },
  detail: { fontSize: 13, lineHeight: 19 },
  sources: { marginTop: 12, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, gap: 4 },
  sourcesLabel: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 4 },
  sourceItem: { fontSize: 12, lineHeight: 17 },
});
