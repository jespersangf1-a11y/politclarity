import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Topic } from '@/data/types';
import { useTheme } from '@/theme/useTheme';
import { TileBase } from './TileBase';
import { Avatar } from '@/components/Avatar';
import { MiniStepper } from '@/components/viz/MiniStepper';

interface Props {
  topic?: Topic;
  onPress: () => void;
}

export const TilePerson = React.memo(function TilePerson({ topic, onPress }: Props) {
  if (!topic) return null;
  const { colors } = useTheme();
  const person = topic.person || { initials: '??', tint: 'av-info' as const, role: '—' };
  const step = topic.personalienStep || { current: 1, total: 3, currentLabel: '—' };
  const next = topic.nextSteps[0];
  return (
    <TileBase onPress={onPress} accessibilityLabel={`${topic.title}, ${person.role}: ${step.currentLabel}`}>
      <View style={styles.avatarWrap}>
        <Avatar initials={person.initials} tint={person.tint} size={42} />
      </View>
      <Text style={[styles.name, { color: colors.textPrimary }]}>{topic.title}</Text>
      <Text style={[styles.role, { color: colors.textTertiary }]}>{person.role}</Text>
      <MiniStepper current={step.current} total={step.total} />
      <Text style={[styles.next, { color: colors.textSecondary }]}>
        <Text style={{ color: colors.textPrimary, fontWeight: '500' }}>{step.currentLabel}</Text>
        {next ? ` · ${next.date}` : ''}
      </Text>
    </TileBase>
  );
});

const styles = StyleSheet.create({
  avatarWrap: { marginBottom: 12 },
  name: { fontSize: 13, fontWeight: '500', lineHeight: 17 },
  role: { fontSize: 11, marginTop: 3, marginBottom: 14, lineHeight: 14 },
  next: { fontSize: 11.5, lineHeight: 16 },
});
