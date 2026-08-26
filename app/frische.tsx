import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Icon } from '@/components/Icon';
import { URGENCY, UrgencyClass, ageHuman, nextScheduledCheck } from '@/data/freshness';
import { MethodologyInfo } from '@/components/MethodologyInfo';
import { useLiveDataStore } from '@/store/liveDataStore';
import { buildFreshnessRows, FreshnessRow } from '@/data/crossLinks';
import { EmptyState } from '@/components/EmptyState';

export default function FrischeScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const liveTopics = useLiveDataStore((s) => s.topics);
  // `mergeTopics` freezes `topic.lastCheckedISO` for content-unchanged topics,
  // so derive "last checked" from the store's actual per-topic fetch times
  // instead — otherwise topics polled every 2 min drift toward "alternd"/"veraltet".
  const lastFetchedAtByTopic = useLiveDataStore((s) => s.lastFetchedAtByTopic);
  const rows = useMemo(
    () => buildFreshnessRows(liveTopics, Date.now(), lastFetchedAtByTopic),
    [liveTopics, lastFetchedAtByTopic],
  );

  const stats = useMemo(() => {
    const s = { fresh: 0, aging: 0, stale: 0, unknown: 0 };
    rows.forEach((r) => { s[r.status]++; });
    return s;
  }, [rows]);

  const dotColor = (urgency: UrgencyClass) => {
    const c = URGENCY[urgency].color;
    if (c === 'red') return colors.live;
    if (c === 'amber') return colors.amber600;
    if (c === 'blue') return colors.textInfo;
    if (c === 'gray') return colors.textSecondary;
    return colors.textTertiary;
  };

  const statusColor = (s: FreshnessRow['status']) => {
    if (s === 'fresh') return colors.teal600;
    if (s === 'aging') return colors.amber600;
    if (s === 'stale') return colors.coral600;
    return colors.textTertiary;
  };

  const statusLabel = (s: FreshnessRow['status']) => {
    if (s === 'fresh') return 'frisch';
    if (s === 'aging') return 'alternd';
    if (s === 'stale') return 'veraltet';
    return 'unbekannt';
  };

  if (rows.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <ScreenHeader title="Daten-Frische" subtitle="Wie aktuell ist welches Thema — und wann ist der nächste Check fällig" />
          <EmptyState
            illustration="offline"
            title="Noch keine Frische-Daten"
            body="Sobald das Backend Themen liefert, siehst du hier für jedes Thema die Aktualitätsklasse und wann der nächste Check fällig ist."
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Daten-Frische" subtitle="Wie aktuell ist welches Thema — und wann ist der nächste Check fällig" />

        <View style={[styles.statsBox, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
          <StatBlock label="frisch" value={stats.fresh} color={colors.teal600} />
          <StatBlock label="alternd" value={stats.aging} color={colors.amber600} />
          <StatBlock label="veraltet" value={stats.stale} color={colors.coral600} />
          {stats.unknown > 0 ? <StatBlock label="unbekannt" value={stats.unknown} color={colors.textTertiary} /> : null}
        </View>

        <View style={styles.legendRow}>
          <Text style={[styles.legendTag, { color: colors.textTertiary }]}>SO LESEN</Text>
          <MethodologyInfo methodKey="freshness-section" size={11} />
        </View>
        <Text style={[styles.legendText, { color: colors.textSecondary }]}>
          Jedes Thema hat eine Aktualitätsklasse, die festlegt wie oft wir es prüfen. Grün = frisch, gelb = alternd,
          rot = älter als das Prüfintervall. Tippe auf eine Klasse, um die Methodik zu sehen.
        </Text>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>NACH KLASSE GRUPPIERT</Text>

        {(['realtime', 'breaking', 'active', 'regular', 'background'] as UrgencyClass[]).map((cls) => {
          const group = rows.filter((r) => r.urgency === cls);
          if (group.length === 0) return null;
          const cfg = URGENCY[cls];
          return (
            <View key={cls} style={styles.group}>
              <View style={styles.groupHead}>
                <View style={[styles.urgDot, { backgroundColor: dotColor(cls) }]} />
                <Text style={[styles.groupLabel, { color: colors.textPrimary }]}>{cfg.label}</Text>
                <Text style={[styles.groupFreq, { color: colors.textTertiary }]}>· {cfg.checkFreq}</Text>
                <MethodologyInfo methodKey={`urgency-${cls}`} size={11} />
                <Text style={[styles.groupCount, { color: colors.textTertiary }]}>{group.length}</Text>
              </View>
              <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
                {group.map((r, i) => (
                  <Pressable
                    key={r.id}
                    onPress={() => router.push(`/topic/${r.id}`)}
                    style={({ pressed }) => [
                      styles.row,
                      {
                        backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                        borderBottomColor: colors.borderTertiary,
                        borderBottomWidth: i < group.length - 1 ? StyleSheet.hairlineWidth : 0,
                      },
                    ]}
                  >
                    <View style={[styles.statusDot, { backgroundColor: statusColor(r.status) }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{r.title}</Text>
                      <Text style={[styles.rowMeta, { color: colors.textTertiary }]}>
                        {r.lastCheckedISO ? (
                          <>
                            geprüft {ageHuman(r.lastCheckedISO)} · {statusLabel(r.status)} · nächster Check {nextScheduledCheck(r.urgency, r.lastCheckedISO)}
                          </>
                        ) : (
                          <>Prüfdaten noch nicht erfasst</>
                        )}
                      </Text>
                    </View>
                    <Icon name="chevron" color={colors.textTertiary} size={12} />
                  </Pressable>
                ))}
              </View>
            </View>
          );
        })}

        <Text style={[styles.foot, { color: colors.textTertiary }]}>
          Dieser Screen zeigt, wie der Daten-Stand aussieht. Wenn ein Thema „veraltet" erscheint, läuft im Hintergrund schon
          die nächste Prüfung — der Indikator hilft dir nur zu sehen, wo du dem Stand etwas weniger trauen solltest.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBlock({ label, value, color }: { label: string; value: number; color: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.statBlock}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textTertiary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  statsBox: { flexDirection: 'row', borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 14, justifyContent: 'space-around', marginBottom: 14 },
  statBlock: { alignItems: 'center', gap: 3 },
  statValue: { fontSize: 22, fontWeight: '500', letterSpacing: -0.5 },
  statLabel: { fontSize: 10.5, letterSpacing: 0.3, textTransform: 'lowercase' },
  legendRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 6 },
  legendTag: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4 },
  legendText: { fontSize: 12, lineHeight: 17, marginBottom: 4 },
  tag: { fontSize: 11, fontWeight: '500', marginTop: 22, marginBottom: 12, letterSpacing: 0.4 },
  group: { marginBottom: 18 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  urgDot: { width: 8, height: 8, borderRadius: 4 },
  groupLabel: { fontSize: 13.5, fontWeight: '500' },
  groupFreq: { fontSize: 11 },
  groupCount: { fontSize: 11, marginLeft: 'auto' },
  list: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  rowTitle: { fontSize: 13, fontWeight: '500', marginBottom: 3 },
  rowMeta: { fontSize: 10.5, lineHeight: 14 },
  foot: { fontSize: 11, lineHeight: 16, fontStyle: 'italic', marginTop: 6 },
});
