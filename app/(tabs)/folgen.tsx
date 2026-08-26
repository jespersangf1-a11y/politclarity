import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { useFollowStore } from '@/store/followStore';
import { useLiveDataStore } from '@/store/liveDataStore';
import { useLiveAll } from '@/hooks/useLiveAll';
import { useLiveActors } from '@/hooks/useLiveActors';
import type { Topic } from '@/data/types';
import type { BackendActor } from '@/data/dataService';
import { Avatar } from '@/components/Avatar';
import { EmptyState } from '@/components/EmptyState';

type FolgenItem =
  | { kind: 'topicsHeader'; key: string; count: number }
  | { kind: 'topic'; key: string; topic: Topic; isLast: boolean }
  | { kind: 'actorsHeader'; key: string; count: number }
  | { kind: 'actor'; key: string; actor: BackendActor; isLast: boolean };

// Extrahierte, memoizte Zeilen-Komponenten: navigieren selbst (statt eine
// per-Item-Closure vom Elternteil zu bekommen), damit die Props zwischen
// FlatList-Renders stabil bleiben und React.memo tatsächlich greift.
const FolgenTopicRow = React.memo(function FolgenTopicRow({ topic, isLast }: { topic: Topic; isLast: boolean }) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(`/topic/${topic.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${topic.title} öffnen`}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? colors.bgSecondary : 'transparent',
          borderBottomColor: colors.borderTertiary,
          borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
          marginBottom: isLast ? 32 : 0,
        },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowJuris, { color: colors.textTertiary }]} numberOfLines={1}>
          {topic.juris}
        </Text>
        <Text style={[styles.rowTitle, { color: colors.textPrimary }]} numberOfLines={2}>
          {topic.title}
        </Text>
        <Text style={[styles.rowStatus, { color: colors.textSecondary }]} numberOfLines={2}>
          {topic.statusSentence.split('.')[0]}.
        </Text>
      </View>
      <Text style={[styles.rowMeta, { color: colors.textTertiary }]}>{topic.lastUpdate}</Text>
    </Pressable>
  );
});

const FolgenActorRow = React.memo(function FolgenActorRow({ actor, isLast }: { actor: BackendActor; isLast: boolean }) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(`/actor/${actor.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`Profil von ${actor.name} öffnen`}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? colors.bgSecondary : 'transparent',
          borderBottomColor: colors.borderTertiary,
          borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
          marginBottom: isLast ? 32 : 0,
        },
      ]}
    >
      <Avatar initials={actor.initials} tint={actor.tint as any} size={36} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, { color: colors.textPrimary }]} numberOfLines={1}>
          {actor.name}
        </Text>
        <Text style={[styles.rowStatus, { color: colors.textSecondary }]} numberOfLines={1}>
          {actor.role}
        </Text>
      </View>
    </Pressable>
  );
});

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

  // Flach abgebildete Themen+Akteure-Liste für eine einzige FlatList (statt
  // zwei verschachtelter `.map()`-Sections). isEmpty unterdrückt beide
  // Sections komplett (nicht nur die leeren einzeln) — stillResolving zeigt
  // dann bewusst NICHT den "nichts abonniert"-Leerzustand (siehe oben).
  const flatData = useMemo<FolgenItem[]>(() => {
    const out: FolgenItem[] = [];
    if (!isEmpty && tList.length > 0) {
      out.push({ kind: 'topicsHeader', key: 'topics-header', count: tList.length });
      tList.forEach((t, i) => {
        out.push({ kind: 'topic', key: `t-${t.id}`, topic: t, isLast: i === tList.length - 1 });
      });
    }
    if (!isEmpty && aList.length > 0) {
      out.push({ kind: 'actorsHeader', key: 'actors-header', count: aList.length });
      aList.forEach((a, i) => {
        out.push({ kind: 'actor', key: `a-${a.id}`, actor: a, isLast: i === aList.length - 1 });
      });
    }
    return out;
  }, [isEmpty, tList, aList]);

  const keyExtractor = useCallback((item: FolgenItem) => item.key, []);

  const renderItem = useCallback(
    ({ item }: { item: FolgenItem }) => {
      if (item.kind === 'topicsHeader') {
        return (
          <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>THEMEN ({item.count})</Text>
        );
      }
      if (item.kind === 'actorsHeader') {
        return (
          <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>AKTEURE ({item.count})</Text>
        );
      }
      if (item.kind === 'topic') {
        return <FolgenTopicRow topic={item.topic} isLast={item.isLast} />;
      }
      return <FolgenActorRow actor={item.actor} isLast={item.isLast} />;
    },
    [colors]
  );

  const header = (
    <View style={styles.header}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>Folgen</Text>
      <Text style={[styles.sub, { color: colors.textTertiary }]}>
        {hydrated && !stillResolving
          ? `${tList.length} Themen, ${aList.length} Akteure`
          : 'Wird geladen…'}
      </Text>
    </View>
  );

  // isEmpty-Leerzustand nur zeigen, wenn WIRKLICH nichts abonniert ist —
  // während stillResolving bleibt der Bereich bewusst leer (siehe oben).
  const empty = isEmpty ? (
    <EmptyState
      illustration="archive"
      title="Noch nichts abonniert"
      body={'Tippe auf einer Themen- oder Akteursseite auf „Folgen", dann siehst du Updates hier.'}
      cta={{ label: 'Zur Übersicht', onPress: () => router.push('/') }}
    />
  ) : null;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <FlatList
        data={flatData}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.textTertiary} />
        }
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  header: { marginBottom: 22 },
  title: { fontSize: 22, fontWeight: '500', letterSpacing: -0.5, lineHeight: 26 },
  sub: { fontSize: 12, marginTop: 6 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginBottom: 10, letterSpacing: 0.4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: 6 },
  rowJuris: { fontSize: 11, fontWeight: '500', letterSpacing: 0.2, marginBottom: 3 },
  rowTitle: { fontSize: 14, fontWeight: '500', marginBottom: 3 },
  rowStatus: { fontSize: 12, lineHeight: 17 },
  rowMeta: { fontSize: 11, letterSpacing: 0.2 },
});
