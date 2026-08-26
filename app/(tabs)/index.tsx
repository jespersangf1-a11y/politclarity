import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, RefreshControl, AppState } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme, typography } from '@/theme/useTheme';
import { rows } from '@/data/rows';
import { topics } from '@/data/topics';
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
import { FocusSheet } from '@/components/FocusSheet';
import { FocusBadge } from '@/components/FocusBadge';
import { useFocusStore, matchesFocus } from '@/store/focusStore';
import { IS_LIVE_BACKEND } from '@/utils/env';
import { useLiveActors, groupActors } from '@/hooks/useLiveActors';
import { BackendActor } from '@/data/dataService';
import { buildLiveRows } from '@/data/overviewRows';

type Mode = 'themen' | 'akteure';
type JurisFilter = 'alle' | 'bund' | 'land' | 'eu' | 'international';

// Statischer Fallback für fehlende Frist-Konfiguration — auf Modulebene, damit
// TileUrteil bei unverändertem row.fristMap dieselbe Objektreferenz erhält.
const DEFAULT_FRIST_CFG = { pct: 0, l: '', r: '', muted: true };

export default function OverviewScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const live = useLiveAll();
  const { actors: liveActors, loading: actorsLoading, error: actorsError, refresh: refreshActors } = useLiveActors();
  const [mode, setMode] = useState<Mode>('themen');
  const [jurisFilter, setJurisFilter] = useState<JurisFilter>('alle');
  const [refreshing, setRefreshing] = useState(false);
  const [focusSheetOpen, setFocusSheetOpen] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState<Date | null>(null);

  // Aktuellen Modus in einem Ref spiegeln, damit der AppState-Listener nicht an
  // eine veraltete Closure gebunden ist.
  const modeRef = useRef<Mode>(mode);
  useEffect(() => { modeRef.current = mode; }, [mode]);

  // App-Resume: im Akteure-Modus die Live-Actors neu laden (Topics übernimmt useLiveAll).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && modeRef.current === 'akteure') refreshActors();
    });
    return () => sub.remove();
  }, [refreshActors]);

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

  const liveTopicsMap = useLiveDataStore((s) => s.topics);
  const focusThemen = useFocusStore((s) => s.themen);
  const focusQuellen = useFocusStore((s) => s.quellen);
  const counts = useMemo(() => {
    const hasLive = IS_LIVE_BACKEND && Object.keys(liveTopicsMap).length > 0;
    const source = hasLive ? Object.values(liveTopicsMap) : Object.values(topics);
    const all = source.filter((t: Topic) => matchesFocus(t.title, t.juris, focusThemen, focusQuellen));
    return {
      alle: all.length,
      bund: all.filter((t: Topic) => t.jurisdiction === 'bund').length,
      land: all.filter((t: Topic) => t.jurisdiction === 'land').length,
      eu: all.filter((t: Topic) => t.jurisdiction === 'eu').length,
      international: all.filter((t: Topic) => t.jurisdiction === 'international').length,
    };
  }, [liveTopicsMap, focusThemen, focusQuellen]);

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
    const tasks: Promise<unknown>[] = [live.refresh()];
    if (mode === 'akteure') tasks.push(refreshActors());
    Promise.all(tasks).finally(() => {
      setRefreshing(false);
      setRefreshedAt(new Date());
      haptics.success();
    });
  }, [live, mode, refreshActors]);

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
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <View style={{ flex: 1 }}>
                  <FilterChips options={filterOptions} active={jurisFilter} onChange={(v) => setJurisFilter(v as JurisFilter)} />
                </View>
                <FocusBadge onPress={() => setFocusSheetOpen(true)} />
              </View>
            </View>
            <ThemenView router={router} jurisFilter={jurisFilter} />
          </>
        ) : (
          <AkteureView router={router} liveActors={liveActors} loading={actorsLoading} error={actorsError} />
        )}
      </ScrollView>
      <FocusSheet visible={focusSheetOpen} onClose={() => setFocusSheetOpen(false)} />
    </SafeAreaView>
  );
}

function ThemenView({ router, jurisFilter }: { router: ReturnType<typeof useRouter>; jurisFilter: JurisFilter }) {
  const liveTopicsMap = useLiveDataStore((s) => s.topics);
  const bulkFetchStatus = useLiveDataStore((s) => s.bulkFetchStatus);
  const focusThemen = useFocusStore((s) => s.themen);
  const focusQuellen = useFocusStore((s) => s.quellen);
  const topicCount = Object.keys(liveTopicsMap).length;

  const liveRows = useMemo(
    () =>
      IS_LIVE_BACKEND && topicCount > 0
        ? buildLiveRows(
            rows,
            (Object.values(liveTopicsMap) as Topic[]).filter((t) =>
              matchesFocus(t.title, t.juris, focusThemen, focusQuellen)
            ),
            jurisFilter
          )
        : [],
    [liveTopicsMap, jurisFilter, focusThemen, focusQuellen]
  );

  // Einmalige Subscription hier statt in jeder RenderRow — getTopic bleibt
  // referenzstabil, solange sich liveTopicsMap nicht ändert (mergeTopics
  // erhält Objektidentität bei unveränderten Topics), damit React.memo auf
  // RenderRow tatsächlich greift.
  const getTopic = useCallback(
    (id: string): Topic | undefined => liveTopicsMap[id] || topics[id],
    [liveTopicsMap]
  );

  const handleTopic = useCallback((id: string) => router.push(`/topic/${id}`), [router]);

  // Demo-Modus / kein Backend konfiguriert: NIE das leere rows-Template rendern.
  if (!IS_LIVE_BACKEND) {
    return (
      <EmptyState
        illustration="offline"
        title="Kein Backend verbunden"
        body="Diese Vorschau läuft ohne Live-Backend. Setze EXPO_PUBLIC_API_BASE_URL und starte neu, um aktuelle Themen zu laden."
      />
    );
  }

  // Erster Ladevorgang, noch keine (auch keine gecachten) Topics: Skeletons.
  if (topicCount === 0 && bulkFetchStatus === 'loading') {
    return <ThemenSkeletons />;
  }

  // Live verbunden, aber das Backend liefert aktuell keine Themen.
  if (topicCount === 0) {
    return (
      <EmptyState
        illustration="silence"
        title="Hier ist gerade Ruhe"
        body="Das Backend liefert aktuell keine Themen. Sobald sich etwas tut, erscheint es hier."
      />
    );
  }

  // Live-Daten vorhanden: Layout-Slots dynamisch füllen, leere Rows entfallen.
  if (liveRows.length === 0) return <FilterEmptyState filter={jurisFilter} />;

  return (
    <>
      {liveRows.map((row) => (
        <RenderRow key={row.id} row={row} onTopic={handleTopic} jurisFilter={jurisFilter} getTopic={getTopic} />
      ))}
    </>
  );
}

function ThemenSkeletons() {
  return (
    <>
      <View style={styles.rowSection}>
        <View style={styles.rowFeat}>
          <View style={{ flex: 1.6 }}>
            <TileSkeleton tall />
          </View>
          <View style={{ flex: 1, gap: 10 }}>
            <TileSkeleton />
            <TileSkeleton />
          </View>
        </View>
      </View>
      <View style={styles.rowSection}>
        <View style={styles.rowGrid}>
          <View style={{ flex: 1 }}>
            <TileSkeleton />
          </View>
          <View style={{ flex: 1 }}>
            <TileSkeleton />
          </View>
        </View>
      </View>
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

type RenderRowProps = {
  row: RowType;
  onTopic: (id: string) => void;
  jurisFilter: JurisFilter;
  getTopic: (id: string) => Topic | undefined;
};

const RenderRow = React.memo(function RenderRow({ row, onTopic, jurisFilter, getTopic }: RenderRowProps) {
  const router = useRouter();
  const activeCount = useMemo(() => {
    const ids: string[] = [
      ...(row.hero ? [row.hero] : []),
      ...(row.stack || []),
      ...(row.items || []),
    ];
    const matchesFilter = (id: string) => jurisFilter === 'alle' || getTopic(id)?.jurisdiction === jurisFilter;
    return ids.filter(matchesFilter).filter((id) => getTopic(id)?.activity === 'active').length;
  }, [row, jurisFilter, getTopic]);
  const renderRowContent = () => {
    if (row.layout === 'feat' && row.hero) {
      const heroId = row.hero;
      const stack = row.stack || [];
      return (
        <View style={styles.rowFeat}>
          <View style={{ flex: 1.6 }}>
            <TileGesetzgebungHero topic={getTopic(heroId)} onPress={() => onTopic(heroId)} />
          </View>
          <View style={{ flex: 1, gap: 10 }}>
            {stack.map((id) => (
              <TileSmall key={id} topic={getTopic(id)} onPress={() => onTopic(id)} style={styles.stackTile} />
            ))}
          </View>
        </View>
      );
    }
    if (row.layout === 'feat-quote' && row.hero) {
      const heroId = row.hero;
      const stack = row.stack || [];
      return (
        <View style={styles.rowFeat}>
          <View style={{ flex: 1.6 }}>
            <TileQuoteHero topic={getTopic(heroId)} onPress={() => onTopic(heroId)} />
          </View>
          <View style={{ flex: 1, gap: 10 }}>
            {stack.map((id) => (
              <TileQuoteSmall key={id} topic={getTopic(id)} onPress={() => onTopic(id)} style={styles.stackTile} />
            ))}
          </View>
        </View>
      );
    }
    if (row.layout === 'feat-intl' && row.hero) {
      const heroId = row.hero;
      const stack = row.stack || [];
      return (
        <View style={styles.rowFeat}>
          <View style={{ flex: 1.6 }}>
            <TileInternationalHero topic={getTopic(heroId)} onPress={() => onTopic(heroId)} />
          </View>
          <View style={{ flex: 1, gap: 10 }}>
            {stack.map((id) => (
              <TileSmall key={id} topic={getTopic(id)} onPress={() => onTopic(id)} style={styles.stackTile} />
            ))}
          </View>
        </View>
      );
    }
    if (row.layout === 'two' && row.items) {
      return (
        <View style={styles.rowGrid}>
          {row.items.map((id) => (
            <View key={id} style={{ flex: 1, minWidth: 0 }}>
              <TileUrteil topic={getTopic(id)} fristCfg={row.fristMap?.[id] || DEFAULT_FRIST_CFG} onPress={() => onTopic(id)} />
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
              <TilePerson topic={getTopic(id)} onPress={() => onTopic(id)} />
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
              <TileWahl topic={getTopic(id)} onPress={() => onTopic(id)} />
            </View>
          ))}
        </View>
      );
    }
    return null;
  };
  return (
    <View style={styles.rowSection}>
      <RowLabel
        icon={row.icon as IconName}
        label={activeCount > 0 ? `${row.label} · ${activeCount} aktiv` : row.label}
        onAllPress={() => router.push({ pathname: '/topics-list', params: { type: row.id } })}
      />
      {renderRowContent()}
    </View>
  );
});

// Akteure-Übersicht mit Live-Daten aus dem Backend (Parteien, Ministerien, Institutionen)
function AkteureView({ router, liveActors, loading, error }: { router: ReturnType<typeof useRouter>; liveActors: BackendActor[]; loading: boolean; error: string | null }) {
  const { colors } = useTheme();
  const grouped = useMemo(() => groupActors(liveActors), [liveActors]);
  const handleActor = (id: string) => router.push(`/actor/${id}`);

  const ROW_DEFS: { id: 'parteien' | 'ministerien' | 'institutionen'; label: string }[] = [
    { id: 'parteien', label: 'Parteien' },
    { id: 'ministerien', label: 'Ministerien' },
    { id: 'institutionen', label: 'Institutionen' },
  ];

  if (loading && liveActors.length === 0) {
    return (
      <View style={[styles.empty, { borderColor: colors.borderTertiary }]}>
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Akteure werden geladen …</Text>
        <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
          Parteien aus abgeordnetenwatch, Ministerien und Institutionen aus offiziellen RSS-Feeds.
        </Text>
      </View>
    );
  }

  if (error && liveActors.length === 0) {
    return (
      <View style={[styles.empty, { borderColor: colors.borderTertiary }]}>
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Backend nicht erreichbar</Text>
        <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
          {error}{'\n\n'}Stelle sicher, dass das POLITclarity-Backend läuft und EXPO_PUBLIC_API_BASE_URL gesetzt ist.
        </Text>
      </View>
    );
  }

  return (
    <>
      {ROW_DEFS.map((row) => {
        const items = grouped[row.id] || [];
        return (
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
              <Text style={[styles.actorRowLabelText, { color: colors.textPrimary }]}>
                {row.label}{items.length > 0 ? ` · ${items.length}` : ''}
              </Text>
              <Text style={[styles.actorRowLink, { color: colors.textTertiary }]}>alle ›</Text>
            </Pressable>
            <View style={styles.actorGrid}>
              {items.length === 0 ? (
                <Text style={[styles.actorCardRole, { color: colors.textTertiary, padding: 8 }]}>
                  Aktuell keine Daten erfasst.
                </Text>
              ) : (
                items.slice(0, 5).map((a) => (
                  <Pressable
                    key={a.id}
                    onPress={() => handleActor(a.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Profil von ${a.name} öffnen`}
                    style={({ pressed }) => [
                      styles.actorCard,
                      { backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary, borderColor: colors.borderTertiary },
                    ]}
                  >
                    <Avatar initials={a.initials} tint={a.tint as any} size={40} />
                    <View style={styles.actorCardText}>
                      <Text style={[styles.actorCardName, { color: colors.textPrimary }]} numberOfLines={1}>{a.name}</Text>
                      <Text style={[styles.actorCardRole, { color: colors.textTertiary }]} numberOfLines={1}>{a.role}</Text>
                      <Text style={[styles.actorCardTopics, { color: colors.textSecondary }]} numberOfLines={1}>{a.description}</Text>
                    </View>
                  </Pressable>
                ))
              )}
            </View>
          </View>
        );
      })}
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
  title: { ...typography.screenTitle, marginBottom: 4 },
  sub: { fontSize: 11.5 },
  toggle: { flexDirection: 'row', borderRadius: 10, padding: 3, marginBottom: 14 },
  toggleBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  toggleText: { fontSize: 13, fontWeight: '500' },
  filterRow: { marginBottom: 14 },
  rowSection: { marginBottom: 24 },
  rowFeat: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  rowGrid: { flexDirection: 'row', gap: 10 },
  quadGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quadCell: { width: '48%' },
  stackTile: { flex: 1 },
  actorRowLabel: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  actorRowLabelText: { fontSize: 13, fontWeight: '500', letterSpacing: -0.07 },
  actorRowLink: { fontSize: 11 },
  actorGrid: { gap: 8 },
  actorCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  actorCardText: { flex: 1 },
  actorCardName: { fontSize: 13.5, fontWeight: '500', marginBottom: 2 },
  actorCardRole: { fontSize: 11, letterSpacing: 0.2, marginBottom: 3 },
  actorCardTopics: { fontSize: 11.5, lineHeight: 15 },
  empty: { padding: 32, alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, marginTop: 12 },
  emptyTitle: { fontSize: 15, fontWeight: '500', marginBottom: 8 },
  emptyText: { fontSize: 12.5, lineHeight: 18, textAlign: 'center' },
});