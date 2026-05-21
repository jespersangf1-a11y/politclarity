import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Stance } from '@/data/types';
import { MethodologyInfo } from '@/components/MethodologyInfo';

interface Props {
  stance?: Stance;
  showInfo?: boolean;
}

export function PositionBadge({ stance, showInfo = true }: Props) {
  const { colors } = useTheme();
  if (!stance) return null;
  const cfg = {
    pro: { label: 'Pro', bg: colors.teal50, fg: colors.teal600, key: 'position-pro' },
    contra: { label: 'Contra', bg: colors.coral50, fg: colors.coral600, key: 'position-contra' },
    neutral: { label: 'Neutral', bg: colors.bgSecondary, fg: colors.textSecondary, key: 'position-neutral' },
    mixed: { label: 'Differenziert', bg: colors.amber50, fg: colors.amber600, key: 'position-mixed' },
  }[stance];
  return (
    <View style={styles.wrap}>
      <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
        <Text style={[styles.text, { color: cfg.fg }]}>{cfg.label}</Text>
      </View>
      {showInfo ? <MethodologyInfo methodKey={cfg.key} size={10} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 4 },
  text: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.2 },
});
