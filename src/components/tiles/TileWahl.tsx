import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Topic } from '@/data/types';
import { useTheme } from '@/theme/useTheme';
import { TileBase } from './TileBase';
import { CalendarPill } from '@/components/viz/CalendarPill';

interface Props {
  topic?: Topic;
  onPress: () => void;
}

export const TileWahl = React.memo(function TileWahl({ topic, onPress }: Props) {
  if (!topic) return null;
  const { colors } = useTheme();
  const cal = topic.cal || { month: '—', day: '—' };
  return (
    <TileBase onPress={onPress} accessibilityLabel={`${topic.title}: ${cal.month} ${cal.day}, ${topic.timeUntil || ''}`}>
      <View style={styles.row}>
        <CalendarPill month={cal.month} day={cal.day} />
        <View style={styles.text}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>
            {topic.title}
          </Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]} numberOfLines={1}>
            {topic.timeUntil || ''}
          </Text>
        </View>
      </View>
    </TileBase>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, minWidth: 0 },
  title: { fontSize: 12.5, fontWeight: '500', marginBottom: 3, lineHeight: 16 },
  sub: { fontSize: 11.5, lineHeight: 15 },
});
