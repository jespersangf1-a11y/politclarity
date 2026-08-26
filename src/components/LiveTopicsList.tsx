import React, { useCallback, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { useLiveDataStore } from '@/store/liveDataStore';
import { Icon, IconName } from '@/components/Icon';
import { TrendArrow } from '@/components/TrendArrow';
import { EmptyState } from '@/components/EmptyState';
import { IS_LIVE_BACKEND } from '@/utils/env';
import type { Topic, TopicType } from '@/data/types';

const TYPE_LABEL: Record<TopicType, string> = {
  gesetzgebung: 'Gesetzgebung',
  reden: 'Reden & Positionierungen',
  urteile: 'Urteile & Verfahren',
  personalien: 'Personalien',
  wahlen: 'Wahlen & Abstimmungen',
  internationales: 'Internationales & Diplomatie',
};

const TYPE_ICON: Record<TopicType, IconName> = {
  gesetzgebung: 'doc',
  reden: 'speech',
  urteile: 'court',
  personalien: 'user',
  wahlen: 'ballot',
  internationales: 'globe',
};

const TYPE_ORDER: TopicType[] = ['urteile', 'gesetzgebung', 'internationales', 'wahlen', 'personalien', 'reden'];
const MAX_PER_GROUP = 12;

interface Props {
  jurisFilter: 'alle' | 'bund' | 'land' | 'eu' | 'international';
}

type FlatItem =
  | { kind: 'header'; key: string; type: TopicType; count: number }
  | { kind: 'row'; key: string; topic: Topic; indexInGroup: number; groupSize: number; groupEnd: boolean }
  | { kind: 'hint'; key: string; remaining: number };

// Extrahierte, memoizte Zeilen-Komponente: navigiert selbst (statt eine
// per-Item-Closure vom Elternteil zu bekommen), damit die Props zwischen
// FlatList-Renders stabil bleiben und React.memo tatsächlich greift.
const TopicRow = React.memo(function TopicRow({
  topic,
  indexInGroup,
  groupSize,
  groupEnd,
}: {
  topic: Topic;
  indexInGroup: number;
  groupSize: number;
  groupEnd: boolean;
}) {
  const { colors } = useTheme();
  const router = useRouter();
  const isFirst = indexInGroup === 0;
  const isLast = indexInGroup === groupSize - 1;
  return (
    <Pressable
      onPress={() => router.push(`/topic/${topic.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${topic.title} öffnen`}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? colors.bgSecondary : 'transparent',
          borderColor: colors.borderTertiary,
          borderLeftWidth: StyleSheet.hairlineWidth,
          borderRightWidth: StyleSheet.hairlineWidth,
          borderTopWidth: isFirst ? StyleSheet.hairlineWidth : 0,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderTopLeftRadius: isFirst ? 10 : 0,
          borderTopRightRadius: isFirst ? 10 : 0,
          borderBottomLeftRadius: isLast ? 10 : 0,
          borderBottomRightRadius: isLast ? 10 : 0,
          marginBottom: groupEnd ? 26 : 0,
        },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowJuris, { color: colors.textTertiary }]} numberOfLines={1}>{topic.juris}</Text>
        <Text style={[styles.rowTitle, { color: colors.textPrimary }]} numberOfLines={2}>{topic.title}</Text>
        <Text style={[styles.rowStatus, { color: colors.textSecondary }]} numberOfLines={2}>
          {(topic.statusSentence || '').split('.')[0]}.
        </Text>
      </View>
      <View style={styles.rowRight}>
        {topic.trend ? <TrendArrow trend={topic.trend} size={10} /> : null}
        <Text style={[styles.rowMeta, { color: colors.textTertiary }]}>{topic.lastUpdate}</Text>
      </View>
    </Pressable>
  );
});

export function LiveTopicsList({ jurisFilter }: Props) {
  const { colors } = useTheme();
  const liveTopics = useLiveDataStore((s) => s.topics);
  const bulkStatus = useLiveDataStore((s) => s.bulkFetchStatus);

  const grouped = useMemo(() => {
    const arr = Object.values(liveTopics) as Topic[];
    const filtered = jurisFilter === 'alle'
      ? arr
      : arr.filter((t) => t.jurisdiction === jurisFilter);
    const byType: Partial<Record<TopicType, Topic[]>> = {};
    filtered.forEach((t) => {
      const key = (t.type || 'gesetzgebung') as TopicType;
      if (!byType[key]) byType[key] = [];
      byType[key]!.push(t);
    });
    return byType;
  }, [liveTopics, jurisFilter]);

  // Flach abgebildete Gruppen+Zeilen-Liste für FlatList: statt eines
  // verschachtelten `.map()`-in-`.map()` (Typ-Gruppe -> Zeile) eine einzige
  // Liste, deren Items per `kind` (Gruppen-Header / Zeile / "+N weitere")
  // unterschieden werden. Deckelt jede Gruppe weiterhin bei 12 Zeilen.
  const flatData = useMemo<FlatItem[]>(() => {
    const out: FlatItem[] = [];
    TYPE_ORDER.forEach((type) => {
      const list = grouped[type];
      if (!list || list.length === 0) return;
      out.push({ kind: 'header', key: `h-${type}`, type, count: list.length });
      const shown = list.slice(0, MAX_PER_GROUP);
      const hasHint = list.length > MAX_PER_GROUP;
      shown.forEach((t, i) => {
        out.push({
          kind: 'row',
          key: `r-${type}-${t.id}`,
          topic: t,
          indexInGroup: i,
          groupSize: shown.length,
          groupEnd: !hasHint && i === shown.length - 1,
        });
      });
      if (hasHint) {
        out.push({ kind: 'hint', key: `m-${type}`, remaining: list.length - MAX_PER_GROUP });
      }
    });
    return out;
  }, [grouped]);

  const totalCount = useMemo(
    () => Object.values(grouped).reduce((s, arr) => s + (arr?.length || 0), 0),
    [grouped]
  );

  const keyExtractor = useCallback((item: FlatItem) => item.key, []);

  const renderItem = useCallback(
    ({ item }: { item: FlatItem }) => {
      if (item.kind === 'header') {
        return (
          <View style={styles.groupHeader}>
            <Icon name={TYPE_ICON[item.type]} color={colors.textPrimary} size={14} />
            <Text style={[styles.groupLabel, { color: colors.textPrimary }]}>{TYPE_LABEL[item.type]}</Text>
            <Text style={[styles.groupCount, { color: colors.textTertiary }]}>{item.count}</Text>
          </View>
        );
      }
      if (item.kind === 'hint') {
        return (
          <Text style={[styles.moreHint, { color: colors.textTertiary, marginBottom: 26 }]}>
            +{item.remaining} weitere — Suche nutzen
          </Text>
        );
      }
      return (
        <TopicRow
          topic={item.topic}
          indexInGroup={item.indexInGroup}
          groupSize={item.groupSize}
          groupEnd={item.groupEnd}
        />
      );
    },
    [colors]
  );

  if (totalCount === 0) {
    if (bulkStatus === 'loading') {
      return (
        <View style={{ paddingVertical: 24 }}>
          <Text style={[styles.loadingText, { color: colors.textTertiary }]}>Lade aktuelle Vorgänge…</Text>
        </View>
      );
    }
    return (
      <EmptyState
        illustration={IS_LIVE_BACKEND ? 'silence' : 'offline'}
        title={IS_LIVE_BACKEND ? 'Backend liefert noch keine Topics' : 'Kein Backend konfiguriert'}
        body={IS_LIVE_BACKEND
          ? 'Der Server läuft, aber liefert aktuell keine Vorgänge für diesen Filter. Pull-to-Refresh probieren oder Filter ändern.'
          : 'Starte das Backend (cd backend && npm run dev) und setze EXPO_PUBLIC_API_BASE_URL, dann werden echte Vorgänge aus DIP, BVerfG und abgeordnetenwatch angezeigt.'}
      />
    );
  }

  return (
    <FlatList
      data={flatData}
      keyExtractor={keyExtractor}
      renderItem={renderItem}
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={7}
    />
  );
}

const styles = StyleSheet.create({
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  groupLabel: { fontSize: 13.5, fontWeight: '500', flex: 1 },
  groupCount: { fontSize: 11 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12 },
  rowJuris: { fontSize: 10.5, letterSpacing: 0.2, marginBottom: 3 },
  rowTitle: { fontSize: 13.5, fontWeight: '500', lineHeight: 18, marginBottom: 3 },
  rowStatus: { fontSize: 12, lineHeight: 16 },
  rowRight: { alignItems: 'flex-end', gap: 4, minWidth: 56 },
  rowMeta: { fontSize: 10.5 },
  moreHint: { fontSize: 11, fontStyle: 'italic', marginTop: 8, textAlign: 'center' },
  loadingText: { fontSize: 13, textAlign: 'center', fontStyle: 'italic' },
});
