import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';
import { haptics } from '@/utils/haptics';

interface Props { label: string; selected: boolean; onPress: () => void; }

export function SelectableChip({ label, selected, onPress }: Props) {
  const { colors } = useTheme();
  const handle = () => { haptics.select(); onPress(); };
  return (
    <Pressable
      onPress={handle}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      hitSlop={6}
      style={[
        styles.base,
        { backgroundColor: selected ? colors.textPrimary : colors.bgSecondary, borderColor: colors.borderTertiary },
      ]}
    >
      <Text style={[styles.label, { color: selected ? colors.bgPrimary : colors.textSecondary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.pill, borderWidth: StyleSheet.hairlineWidth, paddingVertical: spacing.xs, paddingHorizontal: spacing.md },
  label: { ...typography.smallMedium },
});
