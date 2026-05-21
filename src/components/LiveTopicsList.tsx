import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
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

interface Props {
  jurisFilter: 'alle' | 'bund' | 'land' | 'eu' | 'international';
}

export function LiveTopicsList({ jurisFilter }: Props) {
  const { colors } = useTheme();
  const router = useRouter();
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

  const totalCount = Object.values(grouped).reduce((s, arr) => s + (arr?.length || 0), 0);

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

  const typeOrder: TopicType[] = ['urteile', 'gesetzgebung', 'internationales', 'wahlen', 'personalien', 'reden'];

  return (
    <View>
      {typeOrder.map((type) => {
        const list = grouped[type];
        if (!list || list.length === 0) return null;
        return (
          <View key={type} style={styles.group}>
            <View style={styles.groupHeader}>
              <Icon name={TYPE_ICON[type]} color={colors.textPrimary} size={14} />
              <Text style={[styles.groupLabel, { color: colors.textPrimary }]}>{TYPE_LABEL[type]}</Text>
              <Text style={[styles.groupCount, { color: colors.textTertiary }]}>{list.length}</Text>
            </View>
            <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
              {list.slice(0, 12).map((t, i) => (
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
                      borderBottomWidth: i < Math.min(list.length, 12) - 1 ? StyleSheet.hairlineWidth : 0,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.rowJuris, { color: colors.textTertiary }]} numberOfLines={1}>{t.juris}</Text>
                    <Text style={[styles.rowTitle, { color: colors.textPrimary }]} numberOfLines={2}>{t.title}</Text>
                    <Text style={[styles.rowStatus, { color: colors.textSecondary }]} numberOfLines={2}>
                      {(t.statusSentence || '').split('.')[0]}.
                    </Text>
                  </View>
                  <View style={styles.rowRight}>
                    {t.trend ? <TrendArrow trend={t.trend} size={10} /> : null}
                    <Text style={[styles.rowMeta, { color: colors.textTertiary }]}>{t.lastUpdate}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
            {list.length > 12 ? (
              <Text style={[styles.moreHint, { color: colors.textTertiary }]}>
                +{list.length - 12} weitere — Suche nutzen
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginBottom: 26 },
  groupHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  groupLabel: { fontSize: 13.5, fontWeight: '500', flex: 1 },
  groupCount: { fontSize: 11 },
  list: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12 },
  rowJuris: { fontSize: 10.5, letterSpacing: 0.2, marginBottom: 3 },
  rowTitle: { fontSize: 13.5, fontWeight: '500', lineHeight: 18, marginBottom: 3 },
  rowStatus: { fontSize: 12, lineHeight: 16 },
  rowRight: { alignItems: 'flex-end', gap: 4, minWidth: 56 },
  rowMeta: { fontSize: 10.5 },
  moreHint: { fontSize: 11, fontStyle: 'italic', marginTop: 8, textAlign: 'center' },
  loadingText: { fontSize: 13, textAlign: 'center', fontStyle: 'italic' },
});
