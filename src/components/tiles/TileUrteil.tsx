import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { Topic } from '@/data/types';
import { useTheme } from '@/theme/useTheme';
import { TileBase } from './TileBase';
import { FristBar } from '@/components/viz/FristBar';

interface Props {
  topic?: Topic;
  fristCfg: { pct: number; l: string; r: string; muted: boolean };
  onPress: () => void;
}

export const TileUrteil = React.memo(function TileUrteil({ topic, fristCfg, onPress }: Props) {
  if (!topic) return null;
  const { colors } = useTheme();
  const status = topic.statusSentence.split(';')[0] + '.';
  return (
    <TileBase onPress={onPress} accessibilityLabel={`${topic.title}: ${status}`}>
      <Text style={[styles.juris, { color: colors.textTertiary }]}>{topic.juris}</Text>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{topic.title}</Text>
      <Text style={[styles.status, { color: colors.textSecondary }]} numberOfLines={2}>
        {status}
      </Text>
      <FristBar pct={fristCfg.pct} leftLabel={fristCfg.l} rightLabel={fristCfg.r} muted={fristCfg.muted} />
    </TileBase>
  );
});

const styles = StyleSheet.create({
  juris: { fontSize: 11, fontWeight: '500', marginBottom: 4, letterSpacing: 0.2 },
  title: { fontSize: 14, fontWeight: '500', marginBottom: 6, lineHeight: 18 },
  status: { fontSize: 12, lineHeight: 16 },
});
