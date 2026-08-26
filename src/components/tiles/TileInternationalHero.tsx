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

export const TileInternationalHero = React.memo(function TileInternationalHero({ topic, onPress }: Props) {
  if (!topic) return null;
  const { colors } = useTheme();
  const meet = topic.intlMeeting || { cal: { month: '—', day: '—' }, label: '—', value: '—' };
  return (
    <TileBase big onPress={onPress} accessibilityLabel={`${topic.title}: ${topic.statusSentence}`}>
      <Text style={[styles.label, { color: colors.textTertiary }]}>BETEILIGTE</Text>
      <View style={styles.actors}>
        {(topic.intlActors || []).map((a, i) => (
          <View
            key={i}
            style={[styles.chip, { backgroundColor: colors.bgSecondary }]}
          >
            <Text style={[styles.chipText, { color: colors.textSecondary }]}>{a}</Text>
          </View>
        ))}
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{topic.title}</Text>
      <Text style={[styles.status, { color: colors.textSecondary }]}>{topic.statusSentence}</Text>
      <View style={[styles.meet, { backgroundColor: colors.bgSecondary }]}>
        <CalendarPill month={meet.cal.month} day={meet.cal.day} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.meetLabel, { color: colors.textTertiary }]}>{meet.label}</Text>
          <Text style={[styles.meetValue, { color: colors.textPrimary }]}>{meet.value}</Text>
        </View>
      </View>
    </TileBase>
  );
});

const styles = StyleSheet.create({
  label: { fontSize: 11, fontWeight: '500', marginBottom: 8, letterSpacing: 0.4 },
  actors: { flexDirection: 'row', gap: 6, marginBottom: 16, flexWrap: 'wrap' },
  chip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  chipText: { fontSize: 11, fontWeight: '500' },
  title: { fontSize: 25, fontWeight: '500', marginBottom: 12, lineHeight: 29, letterSpacing: -0.55 },
  status: { fontSize: 14, lineHeight: 21 },
  meet: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 16, padding: 14, borderRadius: 10 },
  meetLabel: { fontSize: 11, letterSpacing: 0.2 },
  meetValue: { fontSize: 14, fontWeight: '500', marginTop: 3, letterSpacing: -0.07 },
});
