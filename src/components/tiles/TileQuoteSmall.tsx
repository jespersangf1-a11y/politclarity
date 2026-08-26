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

export const TileQuoteSmall = React.memo(function TileQuoteSmall({ topic, onPress, style }: Props) {
  if (!topic) return null;
  const { colors } = useTheme();
  return (
    <TileBase onPress={onPress} style={style} accessibilityLabel={`${topic.title}: ${topic.quote || ''}`}>
      <Text style={[styles.juris, { color: colors.textTertiary }]}>{topic.juris}</Text>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{topic.title}</Text>
      <Text style={[styles.quote, { color: colors.textSecondary }]} numberOfLines={3}>
        „{topic.quote || ''}"
      </Text>
    </TileBase>
  );
});

const styles = StyleSheet.create({
  juris: { fontSize: 11, fontWeight: '500', marginBottom: 4, letterSpacing: 0.2 },
  title: { fontSize: 12.5, fontWeight: '500', marginBottom: 4, lineHeight: 16 },
  quote: {
    fontFamily: 'Georgia',
    fontStyle: 'italic',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
    flex: 1,
  },
});
