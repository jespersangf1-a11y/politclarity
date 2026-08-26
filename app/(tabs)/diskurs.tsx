import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, RefreshControl, AppState } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme, typography } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { diskurse } from '@/data/diskurs';
import { MethodologyInfo } from '@/components/MethodologyInfo';
import { SAMPLE_MEDIA_ANALYSES } from '@/data/mediaAnalyses';
import { useLiveDiskurse } from '@/hooks/useLiveDiskurse';
import { haptics } from '@/utils/haptics';
import { TileSkeleton } from '@/components/Skeleton';

const HOTNESS_LABEL: Record<'mittel' | 'hoch' | 'sehr-hoch', string> = {
  mittel: 'mittel im Diskurs',
  hoch: 'stark im Diskurs',
  'sehr-hoch': 'dominant im Diskurs',
};

// Statische Moduldaten: einmalig auf Modulebene ableiten statt bei jedem Render.
const DISKURS_LIST = Object.values(diskurse);
const RECENT_ANALYSES = Object.values(SAMPLE_MEDIA_ANALYSES).slice(0, 3);

export default function DiskursTab() {
  const { colors } = useTheme();
  const router = useRouter();
  const list = DISKURS_LIST;
  const recentAnalyses = RECENT_ANALYSES;
  const { diskurse: liveList, loading: liveLoading, error: liveError, refresh: refreshDiskurse } = useLiveDiskurse();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    haptics.light();
    refreshDiskurse().finally(() => {
      setRefreshing(false);
      haptics.success();
    });
  }, [refreshDiskurse]);

  // App-Resume: Live-Diskurse neu laden.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshDiskurse();
    });
    return () => sub.remove();
  }, [refreshDiskurse]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.textTertiary} title="Aktualisiere…" titleColor={colors.textTertiary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.brand, { color: colors.textTertiary }]}>POLITCLARITY</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Im Diskurs</Text>
          <Text style={[styles.sub, { color: colors.textTertiary }]}>
            Talkshow-Themen, Streitfragen und Medien-Einordnung — alles, was nicht in einem formalen Verfahren steckt.
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/medien')}
          accessibilityRole="button"
          accessibilityLabel="Medien einordnen lassen"
          style={({ pressed }) => [
            styles.heroCta,
            { backgroundColor: pressed ? colors.bgTertiary : colors.textPrimary },
          ]}
        >
          <Icon name="speech" color={colors.bgPrimary} size={18} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroLabel, { color: colors.bgPrimary }]}>MEDIEN EINORDNEN</Text>
            <Text style={[styles.heroTitle, { color: colors.bgPrimary }]}>
              Talkshow, Podcast oder Artikel zusammenfassen lassen
            </Text>
          </View>
          <Icon name="chevron" color={colors.bgPrimary} size={16} />
        </Pressable>

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>LIVE-CLUSTER (LETZTE 7 TAGE)</Text>
        <Text style={[styles.sectionLead, { color: colors.textSecondary }]}>
          Aus den letzten 7 Tagen offizieller Tier-1-Quellen automatisch geclustert. Live aus dem Backend
          aggregiert — wenn ANTHROPIC_API_KEY gesetzt ist via LLM, sonst heuristisch.
        </Text>

        {liveLoading && liveList.length === 0 ? (
          <>
            <TileSkeleton />
            <TileSkeleton />
          </>
        ) : null}

        {liveError && liveList.length === 0 ? (
          <View style={[styles.diskursCard, { borderColor: colors.borderTertiary }]}>
            <Text style={{ color: colors.textTertiary, fontSize: 12 }}>
              Backend nicht erreichbar: {liveError}
            </Text>
          </View>
        ) : null}

        {liveList.length === 0 && !liveLoading && !liveError ? (
          <View style={[styles.diskursCard, { borderColor: colors.borderTertiary }]}>
            <Text style={{ color: colors.textTertiary, fontSize: 12 }}>
              Keine Live-Cluster — in den letzten 7 Tagen ließen sich keine Diskurse aggregieren.
            </Text>
          </View>
        ) : null}

        {liveList.map((d) => (
          <Pressable
            key={d.id}
            onPress={() => router.push(`/diskurs/${d.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`${d.title}, ${d.summary}`}
            style={({ pressed }) => [
              styles.diskursCard,
              { backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary, borderColor: colors.borderTertiary },
            ]}
          >
            <View style={styles.diskursHead}>
              <Text style={[styles.hotness, { color: d.provenance.mode === 'llm' ? colors.textInfo : colors.textTertiary, backgroundColor: colors.bgSecondary }]}>
                {d.provenance.mode === 'llm' ? 'LLM-CLUSTER' : 'HEURISTIK'}
              </Text>
              <Text style={[styles.update, { color: colors.textTertiary }]}>{d.itemCount} Quellen · {d.windowDays} Tage</Text>
            </View>
            <Text style={[styles.diskursTitle, { color: colors.textPrimary }]}>{d.title}</Text>
            <Text style={[styles.diskursOne, { color: colors.textSecondary }]}>{d.summary}</Text>
            {d.positions.length > 0 ? (
              <View style={[styles.kernfrage, { borderColor: colors.borderInfo }]}>
                <Text style={[styles.kernfrageLabel, { color: colors.textTertiary }]}>POSITIONEN</Text>
                <Text style={[styles.kernfrageText, { color: colors.textPrimary }]}>
                  {d.positions.slice(0, 2).map((p) => p.label).join(' · ')}
                  {d.positions.length > 2 ? ` +${d.positions.length - 2}` : ''}
                </Text>
              </View>
            ) : null}
            <View style={styles.metaRow}>
              {d.sources.slice(0, 3).map((s) => (
                <Text key={s} style={[styles.meta, { color: colors.textTertiary }]}>{s}</Text>
              ))}
            </View>
          </Pressable>
        ))}

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>HEISSE DEBATTEN (KURATIERT)</Text>
        <Text style={[styles.sectionLead, { color: colors.textSecondary }]}>
          Diese Themen prägen gerade öffentliche Debatten. Jede Seite zeigt die Lager, ihre Argumente, was belegt ist
          und welche Talking Points dich nicht überraschen sollten.
        </Text>

        {list.map((d) => (
          <Pressable
            key={d.id}
            onPress={() => router.push(`/diskurs/${d.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`${d.title}, ${d.oneliner}`}
            style={({ pressed }) => [
              styles.diskursCard,
              { backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary, borderColor: colors.borderTertiary },
            ]}
          >
            <View style={styles.diskursHead}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text
                  style={[
                    styles.hotness,
                    {
                      color: d.hotnessLevel === 'sehr-hoch' ? colors.coral600 : d.hotnessLevel === 'hoch' ? colors.amber600 : colors.textTertiary,
                      backgroundColor: colors.bgSecondary,
                    },
                  ]}
                >
                  {HOTNESS_LABEL[d.hotnessLevel]}
                </Text>
                <MethodologyInfo methodKey={`hotness-${d.hotnessLevel}`} size={11} />
              </View>
              <Text style={[styles.update, { color: colors.textTertiary }]}>{d.lastUpdate}</Text>
            </View>
            <Text style={[styles.diskursTitle, { color: colors.textPrimary }]}>{d.title}</Text>
            <Text style={[styles.diskursOne, { color: colors.textSecondary }]}>{d.oneliner}</Text>
            <View style={[styles.kernfrage, { borderColor: colors.borderInfo }]}>
              <Text style={[styles.kernfrageLabel, { color: colors.textTertiary }]}>KERNFRAGE</Text>
              <Text style={[styles.kernfrageText, { color: colors.textPrimary }]}>{d.kernfrage}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={[styles.meta, { color: colors.textTertiary }]}>{d.lager.length} Lager</Text>
              <Text style={[styles.meta, { color: colors.textTertiary }]}>{d.begriffe.length} Begriffe</Text>
              <Text style={[styles.meta, { color: colors.textTertiary }]}>{d.talkingPoints.length} Talking Points</Text>
            </View>
          </Pressable>
        ))}

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>JÜNGSTE MEDIEN-EINORDNUNGEN</Text>
        <Text style={[styles.sectionLead, { color: colors.textSecondary }]}>
          Beispiel-Analysen aus den letzten Tagen. Ergebnisse sind verlinkt mit Politiker:innen-Profilen, Topics und Diskursen.
        </Text>
        {recentAnalyses.map((a) => (
          <Pressable
            key={a.id}
            onPress={() => router.push('/medien')}
            accessibilityRole="button"
            accessibilityLabel={`${a.title}, ${a.oneSentence}`}
            style={({ pressed }) => [
              styles.medCard,
              { backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary, borderColor: colors.borderTertiary },
            ]}
          >
            <View style={styles.medHead}>
              <Text style={[styles.medFormat, { color: colors.textInfo, backgroundColor: colors.bgInfo }]}>
                {a.format.toUpperCase()}
              </Text>
              <Text style={[styles.medMeta, { color: colors.textTertiary }]}>{a.source} · {a.date}</Text>
            </View>
            <Text style={[styles.medTitle, { color: colors.textPrimary }]}>{a.title}</Text>
            <Text style={[styles.medOne, { color: colors.textSecondary }]} numberOfLines={2}>{a.oneSentence}</Text>
          </Pressable>
        ))}

        <Pressable
          onPress={() => router.push('/bibliothek')}
          style={({ pressed }) => [
            styles.smallCta,
            { borderColor: colors.borderTertiary, backgroundColor: pressed ? colors.bgSecondary : 'transparent' },
          ]}
        >
          <Icon name="doc" color={colors.textPrimary} size={14} />
          <Text style={[styles.smallCtaText, { color: colors.textPrimary }]}>Vertiefen-Bibliothek — Lektüren zu allen Themen</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/glossar')}
          style={({ pressed }) => [
            styles.smallCta,
            { borderColor: colors.borderTertiary, backgroundColor: pressed ? colors.bgSecondary : 'transparent' },
          ]}
        >
          <Icon name="doc" color={colors.textPrimary} size={14} />
          <Text style={[styles.smallCtaText, { color: colors.textPrimary }]}>Begriffe nachschlagen — Glossar öffnen</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/erklaer')}
          style={({ pressed }) => [
            styles.smallCta,
            { borderColor: colors.borderTertiary, backgroundColor: pressed ? colors.bgSecondary : 'transparent' },
          ]}
        >
          <Icon name="info" color={colors.textPrimary} size={14} />
          <Text style={[styles.smallCtaText, { color: colors.textPrimary }]}>Politikbildung in 2 Minuten — wie Verfahren ablaufen</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  header: { marginBottom: 20 },
  brand: { fontSize: 11, fontWeight: '500', letterSpacing: 1.0 },
  title: { ...typography.screenTitle, marginTop: 4 },
  sub: { fontSize: 12.5, lineHeight: 18, marginTop: 8 },
  heroCta: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 12, marginBottom: 24 },
  heroLabel: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.6 },
  heroTitle: { fontSize: 14, fontWeight: '500', lineHeight: 19, marginTop: 2 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginTop: 18, marginBottom: 8, letterSpacing: 0.4 },
  sectionLead: { fontSize: 12, lineHeight: 17, marginBottom: 14 },
  diskursCard: { borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: StyleSheet.hairlineWidth },
  diskursHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  hotness: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4, overflow: 'hidden', textTransform: 'uppercase' },
  update: { fontSize: 10.5 },
  diskursTitle: { fontSize: 17, fontWeight: '500', lineHeight: 22, marginBottom: 6, letterSpacing: -0.2 },
  diskursOne: { fontSize: 12.5, lineHeight: 18, marginBottom: 10 },
  kernfrage: { borderLeftWidth: 2, paddingLeft: 10, paddingVertical: 4, marginBottom: 10 },
  kernfrageLabel: { fontSize: 9, fontWeight: '500', letterSpacing: 0.4, marginBottom: 3 },
  kernfrageText: { fontSize: 12.5, fontWeight: '500', lineHeight: 17 },
  metaRow: { flexDirection: 'row', gap: 14 },
  meta: { fontSize: 10.5 },
  medCard: { borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: StyleSheet.hairlineWidth },
  medHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  medFormat: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4, overflow: 'hidden' },
  medMeta: { fontSize: 10.5 },
  medTitle: { fontSize: 13, fontWeight: '500', marginBottom: 3, lineHeight: 17 },
  medOne: { fontSize: 11.5, lineHeight: 16 },
  smallCta: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginTop: 8 },
  smallCtaText: { fontSize: 12.5, fontWeight: '500' },
});
