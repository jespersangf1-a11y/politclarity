import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';

export interface TimelineItem {
  date: string;
  event: string;
  highlight?: boolean;
}

interface Props {
  items: TimelineItem[];
}

export const Timeline = React.memo(function Timeline({ items }: Props) {
  const { colors } = useTheme();
  return (
    <View>
      {items.map((it, i) => {
        const isLast = i === items.length - 1;
        return (
          <View key={i} style={styles.row}>
            <View style={styles.gutter}>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: it.highlight ? colors.textInfo : colors.borderSecondary,
                    width: it.highlight ? 12 : 8,
                    height: it.highlight ? 12 : 8,
                    borderRadius: it.highlight ? 6 : 4,
                    borderWidth: it.highlight ? 3 : 0,
                    borderColor: colors.bgInfo,
                    marginTop: it.highlight ? 4 : 6,
                  },
                ]}
              />
              {!isLast ? (
                <View style={[styles.line, { backgroundColor: colors.borderTertiary }]} />
              ) : null}
            </View>
            <View style={styles.content}>
              <Text style={[styles.date, { color: colors.textTertiary }]}>{it.date}</Text>
              <Text
                style={[
                  styles.event,
                  { color: it.highlight ? colors.textPrimary : colors.textSecondary, fontWeight: it.highlight ? '500' : '400' },
                ]}
              >
                {it.event}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14 },
  gutter: { width: 16, alignItems: 'center' },
  dot: {},
  line: { width: 1.5, flex: 1, marginTop: 4 },
  content: { flex: 1, paddingBottom: 18 },
  date: { fontSize: 11, letterSpacing: 0.2, marginBottom: 3 },
  event: { fontSize: 13, lineHeight: 19 },
});
