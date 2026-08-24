import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { useFollowStore } from '@/store/followStore';
import { useLiveDataStore } from '@/store/liveDataStore';
import { useLiveAll } from '@/hooks/useLiveAll';
import { useLiveActors } from '@/hooks/useLiveActors';
import type { Topic } from '@/data/types';
import { Avatar } from '@/components/Avatar';
import { EmptyState } from '@/components/EmptyState';

export default function FolgenScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const topicSet = useFollowStore((s) => s.topics);
  const actorSet = useFollowStore((s) => s.actors);
  const hydrated = useFollowStore((s) => s.hydrated);

  // Folgen listet Live-Daten: Themen aus dem liveDataStore (befüllt via
  // useLiveAll, geteilt mit der Übersicht), Akteure aus useLiveActors. Beide
  // Quellen ersetzen die früheren statischen `@/data/topics` / `@/data/actors`
  // Maps, die seit dem Live-Backend-Umstieg (T1b) leer sind.
  const live = useLiveAll();
  const liveTopicsMap = useLiveDataStore((s) => s.topics);
  const bulkFetchStatus = useLiveDataStore((s) => s.bulkFetchStatus);
  const { actors: liveActorsList, loading: actorsLoading, refresh: refreshActors } = useLiveActors();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    Promise.all([live.refresh(), refreshActors()]).finally(() => setRefreshing(false));
  }, [live, refreshActors]);

  // Ids, die (noch) nicht auflösen, werden ausgeblendet statt kaputt gerendert —
  // z.B. veraltete statische Seed-Follows aus followStore.ts, die es im
  // Live-Backend nicht (mehr) gibt.
  const tList = useMemo(
    () => Array.from(topicSet).map((id) => liveTopicsMap[id]).filter((t): t is Topic => Boolean(t)),
    [topicSet, liveTopicsMap]
  );
  const aList = useMemo(() => {
    const byId = new Map(liveActorsList.map((a) => [a.id, a]));
    return Array.from(actorSet).map((id) => byId.get(id)).filter((a): a is NonNullable<typeof a> => Boolean(a));
  }, [actorSet, liveActorsList]);

  // Solange gefolgte Ids noch nicht gegen die Live-Quellen aufgelöst werden
  // konnten (erster Fetch nach Kaltstart läuft noch), NICHT den "nichts
  // abonniert"-Leerzustand zeigen — sonst wirkt es so, als seien Follows weg.
  const stillResolving =
    (topicSet.size > tList.length && bulkFetchStatus !== 'success' && bulkFetchStatus !== 'error') ||
    (actorSet.size > aList.length && actorsLoading);

  const isEmpty = hydrated && !stillResolving && tList.length === 0 && aList.length === 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.textTertiary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Folgen</Text>
          <Text style={[styles.sub, { color: colors.textTertiary }]}>
            {hydrated && !stillResolving
              ? `${tList.length} Themen, ${aList.length} Akteure`
              : 'Wird geladen…'}
          </Text>
        </View>

        {isEmpty && (
          <EmptyState
            illustration="archive"
            title="Noch nichts abonniert"
            body={'Tippe auf einer Themen- oder Akteursseite auf „Folgen", dann siehst du Updates hier.'}
            cta={{ label: 'Zur Übersicht', onPress: () => router.push('/') }}
          />
        )}

        {!isEmpty && tList.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>THEMEN ({tList.length})</Text>
            {tList.map((t, i) => (
              <Pressable
                key={t.id}
                onPress={() => router.push(`/topic/${t.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`${t.title} öffnen`}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                    borderBottomColor: colors.borderTertiary,
                    borderBottomWidth: i < tList.length - 1 ? StyleSheet.hairlineWidth : 0,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowJuris, { color: colors.textTertiary }]} numberOfLines={1}>
                    {t.juris}
                  </Text>
                  <Text style={[styles.rowTitle, { color: colors.textPrimary }]} numberOfLines={2}>
                    {t.title}
                  </Text>
                  <Text style={[styles.rowStatus, { color: colors.textSecondary }]} numberOfLines={2}>
                    {t.statusSentence.split('.')[0]}.
                  </Text>
                </View>
                <Text style={[styles.rowMeta, { color: colors.textTertiary }]}>{t.lastUpdate}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {!isEmpty && aList.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>AKTEURE ({aList.length})</Text>
            {aList.map((a, i) => (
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
                    borderBottomWidth: i < aList.length - 1 ? StyleSheet.hairlineWidth : 0,
                  },
                ]}
              >
                <Avatar initials={a.initials} tint={a.tint as any} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                    {a.name}
                  </Text>
                  <Text style={[styles.rowStatus, { color: colors.textSecondary }]} numberOfLines={1}>
                    {a.role}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  header: { marginBottom: 22 },
  title: { fontSize: 22, fontWeight: '500', letterSpacing: -0.5, lineHeight: 26 },
  sub: { fontSize: 12, marginTop: 6 },
  section: { marginBottom: 32 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginBottom: 10, letterSpacing: 0.4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: 6 },
  rowJuris: { fontSize: 11, fontWeight: '500', letterSpacing: 0.2, marginBottom: 3 },
  rowTitle: { fontSize: 14, fontWeight: '500', marginBottom: 3 },
  rowStatus: { fontSize: 12, lineHeight: 17 },
  rowMeta: { fontSize: 11, letterSpacing: 0.2 },
});
