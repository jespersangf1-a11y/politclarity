import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { useFocusStore } from '@/store/focusStore';

interface Props {
  onPress: () => void;
}

export function FocusBadge({ onPress }: Props) {
  const { colors } = useTheme();
  const themen = useFocusStore((s) => s.themen);
  const quellen = useFocusStore((s) => s.quellen);
  const total = themen.length + quellen.length;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={total > 0 ? `${total} Fokus aktiv` : 'Fokus setzen'}
      hitSlop={6}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: total > 0 ? colors.textPrimary : pressed ? colors.bgTertiary : colors.bgSecondary,
          borderColor: total > 0 ? colors.textPrimary : colors.borderTertiary,
        },
      ]}
    >
      <Icon name="grid" color={total > 0 ? colors.bgPrimary : colors.textPrimary} size={12} />
      <Text style={[styles.text, { color: total > 0 ? colors.bgPrimary : colors.textPrimary }]}>
        {total > 0 ? `Fokus · ${total}` : 'Fokus'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 11, paddingVertical: 6,
    borderRadius: 14, borderWidth: 1,
  },
  text: { fontSize: 11.5, fontWeight: '500' },
});
