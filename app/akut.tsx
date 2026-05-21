import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { topics } from '@/data/topics';
import { Icon } from '@/components/Icon';
import { TrendArrow } from '@/components/TrendArrow';

function hoursAgoFromLabel(label: string): number {
  // Parses things like "vor 2 h", "vor 6 h", "vor 1 d", "vor 4 d", "vor 12 h"
  const m = label.match(/vor (\d+) (h|d|w)/);
  if (!m) return 999;
  const n = parseInt(m[1], 10);
  if (m[2] === 'h') return n;
  if (m[2] === 'd') return n * 24;
  if (m[2] === 'w') return n * 168;
  return 999;
}

function urgencyScore(t: { activity: string; trend?: string; lastUpdate: string; voteResult?: any; nextSteps: any[] }) {
  let s = 0;
  if (t.activity === 'active') s += 3;
  if (t.trend === 'up') s += 3;
  const hours = hoursAgoFromLabel(t.lastUpdate);
  if (hours < 6) s += 5;
  else if (hours < 24) s += 3;
  else if (hours < 72) s += 1;
  if (t.voteResult) s += 2;
  // nextSteps in coming days
  if (t.nextSteps.length > 0) {
    const first = t.nextSteps[0].date.toLowerCase();
    if (/\d{1,2}\.\s*(april|mai)/.test(first) || /^(in \d+ tagen)/.test(first)) s += 2;
  }
  return s;
}

export default function AkutScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const hot = useMemo(() => {
    return Object.values(topics)
      .map((t) => ({ topic: t, score: urgencyScore(t) }))
      .filter((x) => x.score >= 5)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }, []);

  const today = new Date();
  const dateLabel = today.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Akute Lage" />
        <View style={[styles.banner, { backgroundColor: colors.bgInfo, borderColor: colors.borderInfo }]}>
          <Icon name="alert" color={colors.textInfo} size={14} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.bannerText, { color: colors.textInfo }]}>
              {dateLabel} · {hot.length} {hot.length === 1 ? 'Vorgang' : 'Vorgänge'} mit hoher Bewegung
            </Text>
            <Text style={[styles.bannerSub, { color: colors.textInfo }]}>
              Nur Themen, die sich in den letzten Stunden aktiv verändert haben oder unmittelbar vor einer Verfahrensstufe stehen.
            </Text>
          </View>
        </View>

        {hot.length === 0 ? (
          <View style={[styles.empty, { borderColor: colors.borderTertiary }]}>
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              Aktuell ruhig. Keine besonderen Aktivitäten in den letzten 24 Stunden.
            </Text>
          </View>
        ) : (
          hot.map((h, i) => {
            const t = h.topic;
            return (
              <Pressable
                key={t.id}
                onPress={() => router.push(`/topic/${t.id}`)}
                style={({ pressed }) => [
                  styles.card,
                  {
                    backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
                    borderColor: i === 0 ? colors.borderInfo : colors.borderTertiary,
                    borderWidth: i === 0 ? 1.2 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                <View style={styles.cardHead}>
                  <Text style={[styles.cardJuris, { color: colors.textTertiary }]}>{t.juris}</Text>
                  <View style={styles.cardMeta}>
                    {t.trend ? <TrendArrow trend={t.trend} size={11} /> : null}
                    <Text style={[styles.cardLast, { color: colors.textTertiary }]}>{t.lastUpdate}</Text>
                  </View>
                </View>
                <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{t.title}</Text>
                <Text style={[styles.cardStatus, { color: colors.textSecondary }]} numberOfLines={3}>{t.statusSentence}</Text>
                {t.nextSteps.length > 0 ? (
                  <View style={[styles.next, { backgroundColor: colors.bgTertiary }]}>
                    <Text style={[styles.nextLabel, { color: colors.textTertiary }]}>NÄCHSTER SCHRITT</Text>
                    <Text style={[styles.nextText, { color: colors.textPrimary }]}>{t.nextSteps[0].date} · {t.nextSteps[0].text}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })
        )}

        <View style={[styles.footnote, { borderColor: colors.borderTertiary }]}>
          <Text style={[styles.footnoteText, { color: colors.textTertiary }]}>
            Sortierkriterium: Aktualität, Trend, Verfahrensstufe und unmittelbare Termine. Niedrige Aktivität wird hier nicht angezeigt; alles andere findest du in der Übersicht.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  banner: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 18 },
  bannerText: { fontSize: 13, fontWeight: '500' },
  bannerSub: { fontSize: 11.5, lineHeight: 16, marginTop: 4 },
  empty: { padding: 20, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, alignItems: 'center' },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
  card: { borderRadius: 12, padding: 16, marginBottom: 10 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardJuris: { fontSize: 11, fontWeight: '500', letterSpacing: 0.3 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardLast: { fontSize: 11 },
  cardTitle: { fontSize: 16, fontWeight: '500', lineHeight: 20, marginBottom: 6 },
  cardStatus: { fontSize: 13, lineHeight: 18, marginBottom: 10 },
  next: { padding: 10, borderRadius: 8 },
  nextLabel: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 3 },
  nextText: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  footnote: { marginTop: 18, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth },
  footnoteText: { fontSize: 11, lineHeight: 16, fontStyle: 'italic' },
});
