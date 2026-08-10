import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';
import { haptics } from '@/utils/haptics';

type Variant = 'primary' | 'secondary' | 'ghost';
type Haptic = 'light' | 'medium' | 'select' | 'none';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  haptic?: Haptic;
  accessibilityLabel?: string;
}

export function Button({ label, onPress, variant = 'primary', disabled, haptic = 'light', accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const bg =
    variant === 'primary' ? colors.textPrimary :
    variant === 'secondary' ? colors.bgSecondary : 'transparent';
  const fg =
    variant === 'primary' ? colors.bgPrimary :
    variant === 'ghost' ? colors.textSecondary : colors.textPrimary;
  const handle = () => {
    if (haptic !== 'none') haptics[haptic]?.();
    onPress();
  };
  return (
    <Pressable
      onPress={handle}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        variant === 'ghost' && styles.ghost,
      ]}
    >
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.lg, paddingVertical: spacing.md, paddingHorizontal: spacing.xl, alignItems: 'center', justifyContent: 'center' },
  ghost: { paddingHorizontal: spacing.sm },
  label: { ...typography.bodyMedium },
});
