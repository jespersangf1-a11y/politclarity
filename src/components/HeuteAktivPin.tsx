import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { topics } from '@/data/topics';
import { Icon } from './Icon';

interface Props {
  topicIds: string[];
  onPress: (id: string) => void;
}

export function HeuteAktivPin({ topicIds, onPress }: Props) {
  const { colors } = useTheme();
  if (!topicIds.length) return null;
  return (
    <View style={styles.wrap}>
      <View style={styles.label}>
        <Icon name="heart" color={colors.textInfo} size={12} />
        <Text style={[styles.labelText, { color: colors.textInfo }]}>HEUTE BESONDERS AKTIV</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {topicIds.map((id) => {
          const t = topics[id];
          if (!t) return null;
          return (
            <Pressable
              key={id}
              onPress={() => onPress(id)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
                  borderColor: colors.borderSecondary,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`${t.title} öffnen`}
            >
              <View style={[styles.dot, { backgroundColor: colors.textInfo }]} />
              <Text style={[styles.chipText, { color: colors.textPrimary }]} numberOfLines={1}>
                {t.title}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 28 },
  label: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10, marginHorizontal: 2 },
  labelText: { fontSize: 11, fontWeight: '500', letterSpacing: 0.6 },
  scroll: { gap: 8, paddingRight: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    maxWidth: 240,
  },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
  chipText: { fontSize: 13, fontWeight: '500', letterSpacing: -0.1, flexShrink: 1 },
});
