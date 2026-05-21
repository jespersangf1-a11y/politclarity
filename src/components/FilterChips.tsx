import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '@/theme/useTheme';

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

interface Props {
  options: FilterOption[];
  active: string;
  onChange: (value: string) => void;
}

export function FilterChips({ options, active, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      {options.map((opt) => {
        const selected = opt.value === active;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={`Filter: ${opt.label}`}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: selected
                  ? colors.textPrimary
                  : pressed
                  ? colors.bgSecondary
                  : 'transparent',
                borderColor: selected ? colors.textPrimary : colors.borderSecondary,
              },
            ]}
          >
            <Text
              style={[
                styles.text,
                { color: selected ? colors.bgPrimary : colors.textPrimary },
              ]}
            >
              {opt.label}
            </Text>
            {typeof opt.count === 'number' ? (
              <Text
                style={[
                  styles.count,
                  { color: selected ? colors.bgPrimary : colors.textTertiary },
                ]}
              >
                {opt.count}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: 6, paddingRight: 16 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  text: { fontSize: 12.5, fontWeight: '500', letterSpacing: -0.05 },
  count: { fontSize: 11, fontWeight: '500' },
});
