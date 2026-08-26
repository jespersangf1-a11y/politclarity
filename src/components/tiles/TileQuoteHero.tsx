import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Topic } from '@/data/types';
import { useTheme } from '@/theme/useTheme';
import { TileBase } from './TileBase';
import { Avatar } from '@/components/Avatar';

interface Props {
  topic?: Topic;
  onPress: () => void;
}

function speakerInitials(speaker?: string) {
  if (!speaker) return 'BW';
  return speaker
    .split(' ')
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export const TileQuoteHero = React.memo(function TileQuoteHero({ topic, onPress }: Props) {
  if (!topic) return null;
  const { colors } = useTheme();
  return (
    <TileBase big onPress={onPress} accessibilityLabel={`Zitat von ${topic.speaker}: ${topic.quote}`}>
      <Text style={[styles.mark, { color: colors.teal600 }]}>"</Text>
      <Text style={[styles.quote, { color: colors.textPrimary }]}>{topic.quote}</Text>
      <View style={styles.attr}>
        <Avatar initials={speakerInitials(topic.speaker)} tint="av-amber" size={36} />
        <View style={styles.attrText}>
          <Text style={[styles.name, { color: colors.textPrimary }]}>{topic.speaker}</Text>
          <Text style={[styles.role, { color: colors.textTertiary }]}>{topic.speakerRole}</Text>
        </View>
      </View>
    </TileBase>
  );
});

const styles = StyleSheet.create({
  mark: {
    fontFamily: 'Georgia',
    fontSize: 60,
    lineHeight: 36,
    marginTop: 4,
  },
  quote: {
    fontFamily: 'Georgia',
    fontStyle: 'italic',
    fontSize: 19,
    lineHeight: 26,
    marginTop: 16,
    marginBottom: 22,
    flex: 1,
  },
  attr: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  attrText: { flex: 1 },
  name: { fontSize: 12, fontWeight: '500', lineHeight: 16 },
  role: { fontSize: 11, marginTop: 3, lineHeight: 14 },
});
