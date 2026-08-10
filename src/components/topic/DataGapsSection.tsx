import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { DataGap } from '@/data/types';

interface Props { gaps: DataGap[]; }

export function DataGapsSection({ gaps }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { borderColor: colors.borderTertiary }]}>
      <View style={[styles.header, { borderBottomColor: colors.borderTertiary }]}>
        <View style={[styles.dot, { backgroundColor: colors.amber600 }]} />
        <Text style={[styles.headerText, { color: colors.textSecondary }]}>
          Hier ist, was wir bewusst nicht wissen. Statt Lücken zu kaschieren, machen wir sie sichtbar.
        </Text>
      </View>
      {gaps.map((g, i) => (
        <View
          key={i}
          style={[
            styles.row,
            i < gaps.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderTertiary },
          ]}
        >
          <Text style={[styles.topic, { color: colors.textPrimary }]}>{g.topic}</Text>
          <Text style={[styles.desc, { color: colors.textSecondary }]}>{g.description}</Text>
          {g.attempt ? (
            <Text style={[styles.attempt, { color: colors.textTertiary }]}>{g.attempt}</Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 14 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingBottom: 12, marginBottom: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  headerText: { fontSize: 12.5, lineHeight: 18, flex: 1, fontStyle: 'italic' },
  row: { paddingVertical: 12 },
  topic: { fontSize: 13, fontWeight: '500', marginBottom: 4 },
  desc: { fontSize: 13, lineHeight: 19 },
  attempt: { fontSize: 11.5, marginTop: 6, fontStyle: 'italic', letterSpacing: 0.1 },
});
