import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Avatar } from '@/components/Avatar';
import { actors } from '@/data/actors';
import { actorRows } from '@/data/rows';
import { topics } from '@/data/topics';

export default function AkteureListScreen() {
  const { group } = useLocalSearchParams<{ group?: string }>();
  const { colors } = useTheme();
  const router = useRouter();

  const row = useMemo(() => actorRows.find((r) => r.id === group) || null, [group]);

  const items = useMemo(() => {
    if (!row) {
      // No group → show all actors grouped
      return actorRows.map((r) => ({
        label: r.label,
        actors: r.items.map((id) => actors[id]).filter(Boolean),
      }));
    }
    return [{ label: row.label, actors: row.items.map((id) => actors[id]).filter(Boolean) }];
  }, [row]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader
          title={row ? row.label : 'Alle Akteure'}
          subtitle={row ? `${items[0].actors.length} Akteure in dieser Gruppe` : 'Parteien, Ministerien, Institutionen'}
        />

        {items.map((group, gi) => (
          <View key={gi} style={{ marginBottom: gi < items.length - 1 ? 24 : 0 }}>
            {!row ? (
              <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>{group.label.toUpperCase()}</Text>
            ) : null}
            <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
              {group.actors.map((a, idx) => {
                const topicHint = (a.activeTopics || [])
                  .slice(0, 2)
                  .map((tid) => topics[tid]?.title)
                  .filter(Boolean)
                  .join(' · ') || '—';
                return (
                  <Pressable
                    key={a.id}
                    onPress={() => router.push(`/actor/${a.id}`)}
                    accessibilityRole="button"
                    accessibilityLabel={`Profil von ${a.name} öffnen`}
                    style={({ pressed }) => [
                      styles.row,
                      {
                        backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                        borderBottomColor: colors.borderTertiary,
                        borderBottomWidth: idx < group.actors.length - 1 ? StyleSheet.hairlineWidth : 0,
                      },
                    ]}
                  >
                    <Avatar initials={a.initials} tint={a.tint} size={44} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.name, { color: colors.textPrimary }]}>{a.name}</Text>
                      <Text style={[styles.role, { color: colors.textTertiary }]} numberOfLines={1}>{a.role}</Text>
                      <Text style={[styles.topics, { color: colors.textSecondary }]} numberOfLines={1}>{topicHint}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginBottom: 10, letterSpacing: 0.4 },
  list: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 14 },
  name: { fontSize: 14, fontWeight: '500', marginBottom: 2 },
  role: { fontSize: 11, marginBottom: 4, letterSpacing: 0.2 },
  topics: { fontSize: 12, lineHeight: 17 },
});
