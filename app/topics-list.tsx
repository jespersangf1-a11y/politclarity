import React, { useCallback, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Icon, IconName } from '@/components/Icon';
import { TrendArrow } from '@/components/TrendArrow';
import { useLiveDataStore } from '@/store/liveDataStore';
import { topics as staticTopics } from '@/data/topics';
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

// Extrahierte, memoizte Zeilen-Komponente: navigiert selbst (statt eine
// per-Item-Closure vom Elternteil zu bekommen), damit die Props zwischen
// FlatList-Renders stabil bleiben und React.memo tatsächlich greift.
const TopicListRow = React.memo(function TopicListRow({
  topic,
  isFirst,
  isLast,
}: {
  topic: Topic;
  isFirst: boolean;
  isLast: boolean;
}) {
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
          borderColor: colors.borderTertiary,
          borderLeftWidth: StyleSheet.hairlineWidth,
          borderRightWidth: StyleSheet.hairlineWidth,
          borderTopWidth: isFirst ? StyleSheet.hairlineWidth : 0,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderTopLeftRadius: isFirst ? 10 : 0,
          borderTopRightRadius: isFirst ? 10 : 0,
          borderBottomLeftRadius: isLast ? 10 : 0,
          borderBottomRightRadius: isLast ? 10 : 0,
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

export default function TopicsListScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const liveTopicsMap = useLiveDataStore((s) => s.topics);

  const validType = (type as TopicType) || 'gesetzgebung';

  // Erweiterte Klassifizierung: matcht type + thematisch verwandte Inhalte.
  // Damit "alle ›" auch dann reichhaltig ist, wenn das Backend nur grob
  // klassifiziert. Z.B. zeigt "Reden" auch Pressemitteilungen der Regierung.
  const matchesCategory = (t: Topic, target: TopicType): boolean => {
    if (t.type === target) return true;
    const title = `${t.title || ''} ${t.juris || ''}`.toLowerCase();
    const source = (t.juris || '').toLowerCase();
    switch (target) {
      case 'reden':
        return /\b(bundesregierung|auswärtiges amt|kanzler|minister|äußert|sagt|betont|erklärt|fordert|kritisiert|warnt|drängt|appelliert|ansprach|stellungnahme|statement)\b/.test(title)
          || source.includes('bundesregierung')
          || source.includes('auswärtiges amt')
          || source.includes('élysée')
          || source.includes('white house')
          || source.includes('kanzleramt');
      case 'urteile':
        return source.includes('verfassungsgericht')
          || source.includes('bverfg')
          || source.includes('eugh')
          || /\b(urteil|beschluss|entscheidung|verfahren|klage|rechtsprechung)\b/.test(title);
      case 'personalien':
        return /\b(ernennt|ernennung|berufung|berufen|amtsantritt|nachfolg|rücktritt|wechsel|wehrbeauftragt|verfassungsricht|generalbundesanwalt|nominiert|bestätigt|neuer minister|amtsenthebung)\b/.test(title);
      case 'wahlen':
        return /\b(wahl|wahltag|volksentscheid|volksbegehren|wahlperiode|verbotsverfahren|wahlrecht|wahlkreis|landtagswahl|bundestagswahl|europawahl|wahlbeteiligung|stimmzettel)\b/.test(title);
      case 'internationales':
        return t.jurisdiction === 'eu' || t.jurisdiction === 'international'
          || /\b(eu-|europäisch|nato|un-|international|gipfel|abkommen|brüssel|frankreich|usa|china|russland|ukraine)\b/.test(title);
      case 'gesetzgebung':
        return /\b(gesetz|verordnung|entwurf|beschluss|lesung|bundestag|bundesrat|kabinett|fraktion|reform|novelle)\b/.test(title)
          || source.includes('bundestag') || source.includes('bundesrat');
    }
    return false;
  };

  const list = useMemo(() => {
    const live = Object.values(liveTopicsMap) as Topic[];
    const static_ = Object.values(staticTopics) as Topic[];
    const all = [...live, ...static_];
    const seen = new Set<string>();
    return all
      .filter((t) => matchesCategory(t, validType))
      .filter((t) => {
        if (seen.has(t.id)) return false;
        seen.add(t.id);
        return true;
      })
      // Decorate-sort: Date einmal pro Topic parsen statt pro Vergleich.
      .map((t) => ({ topic: t, ts: Date.parse(t.lastCheckedISO || '') || 0 }))
      .sort((a, b) => b.ts - a.ts)
      .map((entry) => entry.topic);
  }, [liveTopicsMap, validType]);

  const keyExtractor = useCallback((item: Topic) => item.id, []);

  const renderItem = useCallback(
    ({ item, index }: { item: Topic; index: number }) => (
      <TopicListRow topic={item} isFirst={index === 0} isLast={index === list.length - 1} />
    ),
    [list.length]
  );

  const header = (
    <>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back}>
          <Icon name="back" color={colors.textSecondary} size={18} />
          <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
        </Pressable>
      </View>
      <View style={styles.titleRow}>
        <Icon name={TYPE_ICON[validType]} color={colors.textPrimary} size={18} />
        <Text style={[styles.title, { color: colors.textPrimary }]}>{TYPE_LABEL[validType]}</Text>
      </View>
      <Text style={[styles.sub, { color: colors.textTertiary }]}>
        {list.length} {list.length === 1 ? 'Eintrag' : 'Einträge'}, sortiert nach Aktualität
      </Text>
    </>
  );

  const empty = (
    <View style={[styles.empty, { borderColor: colors.borderTertiary }]}>
      <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
        Aktuell keine {TYPE_LABEL[validType]}-Einträge erfasst.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <FlatList
        data={list}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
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
  header: { marginBottom: 20 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 14 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  title: { fontSize: 22, fontWeight: '500', letterSpacing: -0.5 },
  sub: { fontSize: 12, marginBottom: 16 },
  empty: { padding: 24, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, alignItems: 'center' },
  emptyText: { fontSize: 13, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12 },
  rowJuris: { fontSize: 10.5, letterSpacing: 0.2, marginBottom: 3 },
  rowTitle: { fontSize: 13.5, fontWeight: '500', lineHeight: 18, marginBottom: 3 },
  rowStatus: { fontSize: 12, lineHeight: 16 },
  rowRight: { alignItems: 'flex-end', gap: 4, minWidth: 56 },
  rowMeta: { fontSize: 10.5 },
});
