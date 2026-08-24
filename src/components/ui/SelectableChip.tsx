import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';
import { haptics } from '@/utils/haptics';

interface Props { label: string; selected: boolean; onPress: () => void; disabled?: boolean; }

export function SelectableChip({ label, selected, onPress, disabled }: Props) {
  const { colors } = useTheme();
  const handle = () => { if (disabled) return; haptics.select(); onPress(); };
  return (
    <Pressable
      onPress={handle}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: !!disabled }}
      accessibilityLabel={label}
      hitSlop={6}
      style={[
        styles.base,
        { backgroundColor: selected ? colors.textPrimary : colors.bgSecondary, borderColor: colors.borderTertiary, opacity: disabled ? 0.4 : 1 },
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
