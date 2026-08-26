import React from 'react';
import { Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Topic } from '@/data/types';
import { useTheme } from '@/theme/useTheme';
import { TileBase } from './TileBase';

interface Props {
  topic?: Topic;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export const TileSmall = React.memo(function TileSmall({ topic, onPress, style }: Props) {
  if (!topic) return null;
  const { colors } = useTheme();
  const firstSentence = topic.statusSentence.split('.')[0] + '.';
  return (
    <TileBase onPress={onPress} style={style} accessibilityLabel={`${topic.title}: ${firstSentence}`}>
      <Text style={[styles.juris, { color: colors.textTertiary }]}>{topic.juris}</Text>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{topic.title}</Text>
      <Text style={[styles.status, { color: colors.textSecondary }]} numberOfLines={2}>
        {firstSentence}
      </Text>
      <Text style={[styles.meta, { color: colors.textTertiary }]}>{topic.lastUpdate}</Text>
    </TileBase>
  );
});

const styles = StyleSheet.create({
  juris: { fontSize: 11, fontWeight: '500', marginBottom: 4, letterSpacing: 0.2 },
  title: { fontSize: 12.5, fontWeight: '500', marginBottom: 4, lineHeight: 16 },
  status: { fontSize: 11.5, lineHeight: 16, flex: 1 },
  meta: { fontSize: 11, marginTop: 10 },
});
