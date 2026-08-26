import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Topic } from '@/data/types';
import { useTheme } from '@/theme/useTheme';
import { TileBase } from './TileBase';
import { Stepper } from '@/components/viz/Stepper';

interface Props {
  topic?: Topic;
  onPress: () => void;
}

export const TileGesetzgebungHero = React.memo(function TileGesetzgebungHero({ topic, onPress }: Props) {
  if (!topic) return null;
  const { colors } = useTheme();
  const step = topic.legislativeStep || { current: 1, total: 5, currentLabel: '—' };
  return (
    <TileBase big onPress={onPress} accessibilityLabel={`${topic.title}: ${topic.statusSentence}`}>
      <Text style={[styles.juris, { color: colors.textTertiary }]}>{topic.juris}</Text>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{topic.title}</Text>
      <Text style={[styles.status, { color: colors.textSecondary }]}>{topic.statusSentence}</Text>
      <Stepper current={step.current} total={step.total} currentLabel={step.currentLabel} />
      <View style={styles.meta}>
        <Text style={[styles.metaText, { color: colors.textTertiary }]}>{topic.actorChips.join(' · ')}</Text>
        <Text style={[styles.metaText, { color: colors.textTertiary }]}>{topic.lastUpdate}</Text>
      </View>
    </TileBase>
  );
});

const styles = StyleSheet.create({
  juris: { fontSize: 11, fontWeight: '500', marginBottom: 6, letterSpacing: 0.2 },
  title: { fontSize: 25, fontWeight: '500', marginBottom: 12, lineHeight: 29, letterSpacing: -0.55 },
  status: { fontSize: 14, lineHeight: 21 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 },
  metaText: { fontSize: 11 },
});
