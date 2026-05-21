import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { useSettingsStore, ThemePref } from '@/store/settingsStore';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Icon } from '@/components/Icon';

const options: { value: ThemePref; label: string; description: string }[] = [
  { value: 'system', label: 'System folgen', description: 'Wechselt mit den System-Einstellungen.' },
  { value: 'light', label: 'Hell', description: 'Immer hell, unabhängig vom System.' },
  { value: 'dark', label: 'Dunkel', description: 'Immer dunkel, unabhängig vom System.' },
];

export default function ThemeScreen() {
  const { colors } = useTheme();
  const themePref = useSettingsStore((s) => s.themePref);
  const setThemePref = useSettingsStore((s) => s.setThemePref);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Erscheinungsbild" />
        <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
          {options.map((opt, i) => {
            const selected = themePref === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setThemePref(opt.value)}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                    borderBottomColor: colors.borderTertiary,
                    borderBottomWidth: i < options.length - 1 ? StyleSheet.hairlineWidth : 0,
                  },
                ]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={opt.label}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: colors.textPrimary }]}>{opt.label}</Text>
                  <Text style={[styles.desc, { color: colors.textSecondary }]}>{opt.description}</Text>
                </View>
                {selected ? <Icon name="check" color={colors.textInfo} size={18} /> : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  list: {},
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 8, marginHorizontal: -8, gap: 12 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  desc: { fontSize: 12, lineHeight: 17 },
});
