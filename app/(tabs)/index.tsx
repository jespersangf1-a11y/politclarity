import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { rows, actorRows } from '@/data/rows';
import { topics } from '@/data/topics';
import { actors } from '@/data/actors';
import { Row as RowType, Topic } from '@/data/types';
import { RowLabel } from '@/components/RowLabel';
import { TileSmall } from '@/components/tiles/TileSmall';
import { TileQuoteSmall } from '@/components/tiles/TileQuoteSmall';
import { TileGesetzgebungHero } from '@/components/tiles/TileGesetzgebungHero';
import { TileQuoteHero } from '@/components/tiles/TileQuoteHero';
import { TileUrteil } from '@/components/tiles/TileUrteil';
import { TilePerson } from '@/components/tiles/TilePerson';
import { TileWahl } from '@/components/tiles/TileWahl';
import { TileInternationalHero } from '@/components/tiles/TileInternationalHero';
import { Avatar } from '@/components/Avatar';
import { Icon, IconName } from '@/components/Icon';
import { HeuteAktivPin } from '@/components/HeuteAktivPin';
import { FilterChips, FilterOption } from '@/components/FilterChips';
import { LiveBanner } from '@/components/LiveBanner';
import { DiskursPin } from '@/components/DiskursPin';
import { LiveIndicator } from '@/components/LiveIndicator';
import { BackendStatusBanner } from '@/components/BackendStatusBanner';
import { TileSkeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { haptics } from '@/utils/haptics';
import { useLiveAll } from '@/hooks/useLiveAll';
import { useLiveDataStore } from '@/store/liveDataStore';
import { LiveTopicsList } from '@/components/LiveTopicsList';
import { IS_LIVE_BACKEND } from '@/utils/env';

type Mode = 'themen' | 'akteure';
type JurisFilter = 'alle' | 'bund' | 'land' | 'eu' | 'international';

export default function OverviewScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const live = useLiveAll();
  const [mode, setMode] = useState<Mode>('themen');
  const [jurisFilter, setJurisFilter] = useState<JurisFilter>('alle');
  const [refreshing, setRefreshing] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState<Date | null>(null);

  const today = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  }, []);

  const refreshedAtLabel = useMemo(() => {
    if (!refreshedAt) return today;
    const diff = Math.round((Date.now() - refreshedAt.getTime()) / 60000);
    if (diff < 1) return `${today} · gerade aktualisiert`;
    if (diff < 60) return `${today} · vor ${diff} Min aktualisiert`;
    return `${today} · vor ${Math.round(diff / 60)} h aktualisiert`;
  }, [today, refreshedAt]);

  const heuteAktiv = useMemo(
    () => Object.values(topics).filter((t: Topic) => t.activity === 'active').slice(0, 5).map((t) => t.id),
    []
  );

  const liveTopicsMap = useLiveDataStore((s) => s.topics);
  const counts = useMemo(() => {
    const hasLive = IS_LIVE_BACKEND && Object.keys(liveTopicsMap).length > 0;
    const all = hasLive ? Object.values(liveTopicsMap) : Object.values(topics);
    return {
      alle: all.length,
      bund: all.filter((t: Topic) => t.jurisdiction === 'bund').length,
      land: all.filter((t: Topic) => t.jurisdiction === 'land').length,
      eu: all.filter((t: Topic) => t.jurisdiction === 'eu').length,
      international: all.filter((t: Topic) => t.jurisdiction === 'international').length,
    };
  }, [liveTopicsMap]);

  const filterOptions: FilterOption[] = useMemo(
    () => [
      { value: 'alle', label: 'Alle', count: counts.alle },
      { value: 'bund', label: 'Bund', count: counts.bund },
      { value: 'land', label: 'Länder', count: counts.land },
      { value: 'eu', label: 'EU', count: counts.eu },
      { value: 'international', label: 'Intl.', count: counts.international },
    ],
    [counts]
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    haptics.light();
    live.refresh().finally(() => {
      setRefreshing(false);
      setRefreshedAt(new Date());
      haptics.success();
    });
  }, [live]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.textTertiary} title="Aktualisiere…" titleColor={colors.textTertiary} />
        }
      >
        <BackendStatusBanner />

        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={[styles.brand, { color: colors.textTertiary }]}>POLITCLARITY</Text>
              <LiveIndicator compact onPress={() => router.push('/frische')} />
            </View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Stand der Dinge</Text>
            <Text style={[styles.sub, { color: colors.textTertiary }]} numberOfLines={1}>{refreshedAtLabel}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Pressable
              onPress={() => router.push('/suche')}
              accessibilityRole="button"
              accessibilityLabel="Suche"
              hitSlop={8}
              style={({ pressed }) => [
                styles.searchBtn,
                { backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary },
              ]}
            >
              <Icon name="search" color={colors.textPrimary} size={18} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/heute')}
              accessibilityRole="button"
              accessibilityLabel="Heute kompakt — 3 Min"
              hitSlop={8}
              style={({ pressed }) => [
                styles.searchBtn,
                { backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary },
              ]}
            >
              <Icon name="doc" color={colors.textPrimary} size={18} />
            </Pressable>
          </View>
        </View>

        <ConditionalHero />

        <View style={[styles.toggle, { backgroundColor: colors.bgSecondary }]}>
          <Pressable
            onPress={() => { haptics.select(); setMode('themen'); }}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === 'themen' }}
            style={[styles.toggleBtn, mode === 'themen' && { backgroundColor: colors.bgPrimary }]}
          >
            <Text style={[styles.toggleText, { color: mode === 'themen' ? colors.textPrimary : colors.textSecondary }]}>Themen</Text>
          </Pressable>
          <Pressable
            onPress={() => { haptics.select(); setMode('akteure'); }}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === 'akteure' }}
            style={[styles.toggleBtn, mode === 'akteure' && { backgroundColor: colors.bgPrimary }]}
          >
            <Text style={[styles.toggleText, { color: mode === 'akteure' ? colors.textPrimary : colors.textSecondary }]}>Akteure</Text>
          </Pressable>
        </View>

        {mode === 'themen' ? (
          <>
            <View style={styles.filterRow}>
              <FilterChips options={filterOptions} active={jurisFilter} onChange={(v) => setJurisFilter(v as JurisFilter)} />
            </View>
            <ThemenView router={router} jurisFilter={jurisFilter} />
          </>
        ) : (
          <AkteureView router={router} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ThemenView({ router, jurisFilter }: { router: ReturnType<typeof useRouter>; jurisFilter: JurisFilter }) {
  const liveTopicsMap = useLiveDataStore((s) => s.topics);
  const hasLiveData = IS_LIVE_BACKEND && Object.keys(liveTopicsMap).length > 0;

  // Wenn Live-Backend echte Topics liefert, zeigen wir die — nicht die statischen rows.ts-Slots
  if (hasLiveData) {
    return <LiveTopicsList jurisFilter={jurisFilter} />;
  }

  const getTopic = (id: string) => liveTopicsMap[id] || topics[id];
  const handleTopic = (id: string) => router.push(`/topic/${id}`);
  const matchesFilter = (id: string) => {
    if (jurisFilter === 'alle') return true;
    return getTopic(id)?.jurisdiction === jurisFilter;
  };
  const filteredRows = rows
    .map((row) => {
      const heroOk = row.hero ? matchesFilter(row.hero) : false;
      const stackOk = row.stack ? row.stack.some(matchesFilter) : false;
      const itemsOk = row.items ? row.items.some(matchesFilter) : false;
      return { row, hasMatch: heroOk || stackOk || itemsOk };
    })
    .filter((x) => x.hasMatch)
    .map((x) => x.row);

  if (filteredRows.length === 0) return <FilterEmptyState filter={jurisFilter} />;

  return (
    <>
      {filteredRows.map((row) => (
        <RenderRow key={row.id} row={row} onTopic={handleTopic} jurisFilter={jurisFilter} />
      ))}
    </>
  );
}

function FilterEmptyState({ filter }: { filter: JurisFilter }) {
  const labelMap: Record<JurisFilter, string> = {
    alle: 'allen Bereichen',
    bund: 'der Bundesebene',
    land: 'den Ländern',
    eu: 'der EU-Ebene',
    international: 'internationalen Organisationen',
  };
  return (
    <EmptyState
      illustration="silence"
      title="Hier ist gerade Ruhe"
      body={`Aus ${labelMap[filter]} liegen aktuell keine Themen vor. Wenn sich das ändert, taucht es hier wieder auf.`}
    />
  );
}

function RenderRow({ row, onTopic, jurisFilter }: { row: RowType; onTopic: (id: string) => void; jurisFilter: JurisFilter }) {
  const liveTopicsMap = useLiveDataStore((s) => s.topics);
  const getTopic = (id: string) => liveTopicsMap[id] || topics[id];
  const matchesFilter = (id: string) => {
    if (jurisFilter === 'alle') return true;
    return getTopic(id)?.jurisdiction === jurisFilter;
  };
  const activeCount = (() => {
    const ids: string[] = [
      ...(row.hero ? [row.hero] : []),
      ...(row.stack || []),
      ...(row.items || []),
    ];
    return ids.filter(matchesFilter).filter((id) => getTopic(id)?.activity === 'active').length;
  })();
  const renderRowContent = () => {
    if (row.layout === 'feat' && row.hero && row.stack) {
      const hero = getTopic(row.hero); const stack0 = getTopic(row.stack[0]); const stack1 = getTopic(row.stack[1]);
      return (
        <View style={styles.rowFeat}>
          <View style={{ flex: 1.6 }}>
            <TileGesetzgebungHero topic={hero} onPress={() => onTopic(hero.id)} />
          </View>
          <View style={{ flex: 1, gap: 10 }}>
            <TileSmall topic={stack0} onPress={() => onTopic(stack0.id)} style={styles.stackTile} />
            <TileSmall topic={stack1} onPress={() => onTopic(stack1.id)} style={styles.stackTile} />
          </View>
        </View>
      );
    }
    if (row.layout === 'feat-quote' && row.hero && row.stack) {
      const hero = getTopic(row.hero); const stack0 = getTopic(row.stack[0]); const stack1 = getTopic(row.stack[1]);
      return (
        <View style={styles.rowFeat}>
          <View style={{ flex: 1.6 }}>
            <TileQuoteHero topic={hero} onPress={() => onTopic(hero.id)} />
          </View>
          <View style={{ flex: 1, gap: 10 }}>
            <TileQuoteSmall topic={stack0} onPress={() => onTopic(stack0.id)} style={styles.stackTile} />
            <TileQuoteSmall topic={stack1} onPress={() => onTopic(stack1.id)} style={styles.stackTile} />
          </View>
        </View>
      );
    }
    if (row.layout === 'feat-intl' && row.hero && row.stack) {
      const hero = getTopic(row.hero); const stack0 = getTopic(row.stack[0]); const stack1 = getTopic(row.stack[1]);
      return (
        <View style={styles.rowFeat}>
          <View style={{ flex: 1.6 }}>
            <TileInternationalHero topic={hero} onPress={() => onTopic(hero.id)} />
          </View>
          <View style={{ flex: 1, gap: 10 }}>
            <TileSmall topic={stack0} onPress={() => onTopic(stack0.id)} style={styles.stackTile} />
            <TileSmall topic={stack1} onPress={() => onTopic(stack1.id)} style={styles.stackTile} />
          </View>
        </View>
      );
    }
    if (row.layout === 'two' && row.items) {
      return (
        <View style={styles.rowGrid}>
          {row.items.map((id) => (
            <View key={id} style={{ flex: 1, minWidth: 0 }}>
              <TileUrteil topic={getTopic(id)!} fristCfg={row.fristMap?.[id] || { pct: 0, l: '', r: '', muted: true }} onPress={() => onTopic(id)} />
            </View>
          ))}
        </View>
      );
    }
    if (row.layout === 'three' && row.items) {
      return (
        <View style={styles.rowGrid}>
          {row.items.map((id) => (
            <View key={id} style={{ flex: 1, minWidth: 0 }}>
              <TilePerson topic={getTopic(id)!} onPress={() => onTopic(id)} />
            </View>
          ))}
        </View>
      );
    }
    if (row.layout === 'quad' && row.items) {
      return (
        <View style={styles.quadGrid}>
          {row.items.map((id) => (
            <View key={id} style={styles.quadCell}>
              <TileWahl topic={getTopic(id)!} onPress={() => onTopic(id)} />
            </View>
          ))}
        </View>
      );
    }
    return null;
  };
  return (
    <View style={styles.rowSection}>
      <RowLabel icon={row.icon as IconName} label={activeCount > 0 ? `${row.label} · ${activeCount} aktiv` : row.label} />
      {renderRowContent()}
    </View>
  );
}

function AkteureView({ router }: { router: ReturnType<typeof useRouter> }) {
  const { colors } = useTheme();
  const handleActor = (id: string) => router.push(`/actor/${id}`);
  return (
    <>
      {actorRows.map((row) => (
        <View key={row.id} style={styles.rowSection}>
          <Pressable
            onPress={() => router.push({ pathname: '/akteure-list', params: { group: row.id } })}
            accessibilityRole="button"
            accessibilityLabel={`Alle ${row.label} anzeigen`}
            style={({ pressed }) => [
              styles.actorRowLabel,
              { opacity: pressed ? 0.6 : 1 },
            ]}
            hitSlop={8}
          >
            <Text style={[styles.actorRowLabelText, { color: colors.textPrimary }]}>{row.label}</Text>
            <Text style={[styles.actorRowLink, { color: colors.textTertiary }]}>alle ›</Text>
          </Pressable>
          <View style={styles.actorGrid}>
            {row.items.map((id) => {
              const a = actors[id]; if (!a) return null;
              const topicHint = (a.activeTopics || []).slice(0, 1).map((tid) => topics[tid]?.title).filter(Boolean).join(' · ') || '—';
              return (
                <Pressable
                  key={id}
                  onPress={() => handleActor(id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Profil von ${a.name} öffnen`}
                  style={({ pressed }) => [
                    styles.actorCard,
                    { backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary, borderColor: colors.borderTertiary },
                  ]}
                >
                  <Avatar initials={a.initials} tint={a.tint} size={40} />
                  <View style={styles.actorCardText}>
                    <Text style={[styles.actorCardName, { color: colors.textPrimary }]} numberOfLines={1}>{a.name}</Text>
                    <Text style={[styles.actorCardRole, { color: colors.textTertiary }]} numberOfLines={1}>{a.role}</Text>
                    <Text style={[styles.actorCardTopics, { color: colors.textSecondary }]} numberOfLines={1}>{topicHint}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </>
  );
}

function ConditionalHero() {
  // Zeigt LiveBanner wenn aktive Plenarsitzung läuft (LiveBanner returnt null sonst),
  // sonst DiskursPin. Verhindert doppelte Hero-Streifen auf der Übersicht.
  return (
    <>
      <LiveBanner />
      <DiskursPin />
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22, gap: 12 },
  brand: { fontSize: 11, fontWeight: '500', letterSpacing: 1.4, marginBottom: 4 },
  searchBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  heuteBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, alignItems: 'center', marginTop: 14 },
  heuteBtnText: { fontSize: 12, fontWeight: '500', letterSpacing: -0.05 },
  heuteBtnSub: { fontSize: 10, marginTop: 2, letterSpacing: 0.4 },
  title: { fontSize: 22, fontWeight: '500', letterSpacing: -0.5, lineHeight: 26 },
  sub: { fontSize: 12, marginTop: 6 },
  toggle: { flexDirection: 'row', borderRadius: 10, padding: 3, marginBottom: 28 },
  toggleBtn: { flex: 1, paddingVertical: 8, borderRadius: 7, alignItems: 'center' },
  toggleText: { fontSize: 13, fontWeight: '500' },
  filterRow: { marginHorizontal: -20, paddingHorizontal: 20, marginBottom: 28 },
  empty: { paddingVertical: 60, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '500', marginBottom: 8 },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 19, paddingHorizontal: 30 },
  rowSection: { marginBottom: 38 },
  rowFeat: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  stackTile: { flex: 1 },
  rowGrid: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  quadGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quadCell: { width: '48%', flexGrow: 1, flexBasis: '47%' },
  actorRowLabel: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginHorizontal: 2 },
  actorRowLabelText: { fontSize: 13, fontWeight: '500' },
  actorRowLink: { fontSize: 11 },
  actorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actorCard: {
    width: '48%', flexGrow: 1, flexBasis: '47%', borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 14,
  },
  actorCardText: { flex: 1, minWidth: 0 },
  actorCardName: { fontSize: 14, fontWeight: '500', marginBottom: 2 },
  actorCardRole: { fontSize: 11.5, marginBottom: 4 },
  actorCardTopics: { fontSize: 11.5, lineHeight: 15 },
});
