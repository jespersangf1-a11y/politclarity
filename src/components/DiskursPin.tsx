import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { diskurse } from '@/data/diskurs';

const HOTNESS_LABEL: Record<'mittel' | 'hoch' | 'sehr-hoch', string> = {
  mittel: 'mittel im Diskurs',
  hoch: 'stark im Diskurs',
  'sehr-hoch': 'dominant im Diskurs',
};

export function DiskursPin() {
  const { colors } = useTheme();
  const router = useRouter();
  const list = Object.values(diskurse);
  if (list.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.eyebrow, { color: colors.textTertiary }]}>IM ÖFFENTLICHEN DISKURS</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Worum gerade in Talkshows gestritten wird</Text>
        </View>
        <Pressable
          onPress={() => router.push('/diskurs')}
          accessibilityRole="button"
          accessibilityLabel="Alle Diskurs-Themen"
          hitSlop={8}
        >
          <Text style={[styles.allLink, { color: colors.textTertiary }]}>alle ›</Text>
        </Pressable>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {list.map((d) => (
          <Pressable
            key={d.id}
            onPress={() => router.push(`/diskurs/${d.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`Diskurs öffnen: ${d.title}`}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary,
                borderColor: colors.borderTertiary,
              },
            ]}
          >
            <View style={styles.cardHead}>
              <Text
                style={[
                  styles.hotness,
                  {
                    color: d.hotnessLevel === 'sehr-hoch' ? colors.coral600 : d.hotnessLevel === 'hoch' ? colors.amber600 : colors.textTertiary,
                    backgroundColor: colors.bgPrimary,
                  },
                ]}
              >
                {HOTNESS_LABEL[d.hotnessLevel]}
              </Text>
            </View>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]} numberOfLines={2}>{d.title}</Text>
            <Text style={[styles.cardOne, { color: colors.textSecondary }]} numberOfLines={3}>{d.oneliner}</Text>
            <View style={styles.metaRow}>
              <Icon name="info" color={colors.textTertiary} size={11} />
              <Text style={[styles.cardMeta, { color: colors.textTertiary }]}>
                {d.lager.length} Lager · {d.talkingPoints.length} Talking Points
              </Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 18 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10, gap: 12 },
  eyebrow: { fontSize: 10, fontWeight: '500', letterSpacing: 0.5, marginBottom: 3 },
  title: { fontSize: 14, fontWeight: '500', lineHeight: 19, letterSpacing: -0.1 },
  allLink: { fontSize: 12 },
  scroll: { gap: 10, paddingRight: 16 },
  card: { width: 240, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 12 },
  cardHead: { marginBottom: 8 },
  hotness: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4, alignSelf: 'flex-start', overflow: 'hidden', textTransform: 'uppercase' },
  cardTitle: { fontSize: 14.5, fontWeight: '500', lineHeight: 19, marginBottom: 6, letterSpacing: -0.15 },
  cardOne: { fontSize: 12, lineHeight: 17, marginBottom: 10, minHeight: 51 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  cardMeta: { fontSize: 10.5 },
});
