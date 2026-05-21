import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { UpdateEntry } from '@/data/types';

interface Props {
  entries: UpdateEntry[];
}

export function UpdateLogSection({ entries }: Props) {
  const { colors } = useTheme();
  return (
    <View>
      {entries.map((e, i) => (
        <View
          key={i}
          style={[
            styles.row,
            {
              borderBottomColor: colors.borderTertiary,
              borderBottomWidth: i < entries.length - 1 ? StyleSheet.hairlineWidth : 0,
            },
          ]}
        >
          <Text style={[styles.date, { color: colors.textTertiary }]}>{e.date}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.change, { color: colors.textPrimary }]}>{e.change}</Text>
            {e.triggeredBy ? (
              <Text style={[styles.trigger, { color: colors.textTertiary }]}>Auslöser: {e.triggeredBy}</Text>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, paddingVertical: 12 },
  date: { fontSize: 12, minWidth: 80, paddingTop: 1, letterSpacing: 0.2 },
  change: { fontSize: 13, lineHeight: 19, marginBottom: 3 },
  trigger: { fontSize: 11, fontStyle: 'italic', letterSpacing: 0.1 },
});
