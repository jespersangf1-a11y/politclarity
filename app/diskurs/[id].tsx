import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme, typography } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { diskurse } from '@/data/diskurs';
import { DeepDiveSection } from '@/components/DeepDiveSection';
import { diskursDeepDive } from '@/data/vertiefen';
import { TransparencyFooter } from '@/components/TransparencyFooter';
import { politicians } from '@/data/politicians';
import { useLiveDiskurs } from '@/hooks/useLiveDiskurse';
import { useLiveDataStore } from '@/store/liveDataStore';
import { Skeleton, TileSkeleton } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';

const STATUS_COLOR_KEY: Record<'bestätigt' | 'bestritten' | 'teilweise' | 'unbelegt', 'teal' | 'coral' | 'amber' | 'tertiary'> = {
  'bestätigt': 'teal',
  'bestritten': 'coral',
  'teilweise': 'amber',
  'unbelegt': 'tertiary',
};

export default function DiskursDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const liveTopicsMap = useLiveDataStore((s) => s.topics);

  const d = diskurse[id || ''];
  const [historyOpen, setHistoryOpen] = useState(false);
  const [quellenOpen, setQuellenOpen] = useState(false);
  const isLiveId = (id || '').startsWith('diskurs-');
  const { diskurs: liveD, loading: liveLoading, error: liveError } = useLiveDiskurs(isLiveId ? id : undefined);

  if (!d && isLiveId) {
    if (liveLoading && !liveD) {
      return (
        <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <Skeleton height={11} width={120} />
            <Skeleton height={28} width="80%" style={{ marginTop: 10 }} />
            <Skeleton height={16} width="95%" style={{ marginTop: 14 }} />
            <Skeleton height={16} width="70%" style={{ marginTop: 8 }} />
            <TileSkeleton tall />
          </ScrollView>
        </SafeAreaView>
      );
    }
    if (liveD) {
      return (
        <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
              <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={10}>
                <Icon name="back" color={colors.textSecondary} size={18} />
                <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
              </Pressable>
            </View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{liveD.title}</Text>
            <Text style={[styles.oneliner, { color: colors.textSecondary }]}>{liveD.summary}</Text>

            {liveD.positions.length > 0 ? (
              <>
                <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>POSITIONEN</Text>
                {liveD.positions.map((p, i) => (
                  <View key={i} style={[styles.lagerCard, { borderColor: colors.borderTertiary }]}>
                    <Text style={[styles.lagerName, { color: colors.textPrimary }]}>{p.label}</Text>
                    <Text style={[styles.lagerCore, { color: colors.textSecondary }]}>{p.text}</Text>
                  </View>
                ))}
              </>
            ) : null}

            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>QUELLEN ({liveD.links.length})</Text>
            <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
              {liveD.links.map((l, i) => (
                <Pressable
                  key={i}
                  onPress={() => Linking.openURL(l.url).catch(() => {})}
                  style={({ pressed }) => [
                    styles.linkRow,
                    {
                      backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                      borderBottomColor: colors.borderTertiary,
                      borderBottomWidth: i < liveD.links.length - 1 ? StyleSheet.hairlineWidth : 0,
                    },
                  ]}
                >
                  <Text style={[styles.linkSource, { color: colors.textTertiary }]}>{l.source.toUpperCase()}</Text>
                  <Text style={[styles.linkTitle, { color: colors.textPrimary }]} numberOfLines={3}>{l.title}</Text>
                </Pressable>
              ))}
            </View>

            <View style={[styles.metaBox, { backgroundColor: colors.bgSecondary }]}>
              <Text style={[styles.sectionTag, { color: colors.textTertiary, marginTop: 0 }]}>HERKUNFT</Text>
              <Text style={{ color: colors.textSecondary, fontSize: 12, lineHeight: 17 }}>
                Modus: {liveD.provenance.mode === 'llm' ? 'LLM-aggregiert (Anthropic)' : 'Keyword-Heuristik'}
              </Text>
              <Text style={{ color: colors.textTertiary, fontSize: 11, lineHeight: 16, marginTop: 4, fontStyle: 'italic' }}>
                {liveD.provenance.note}
              </Text>
              <Text style={{ color: colors.textTertiary, fontSize: 11, lineHeight: 16, marginTop: 4 }}>
                Fenster: {liveD.windowDays} Tage · Quellen: {liveD.itemCount} · Generiert: {new Date(liveD.generatedISO).toLocaleString('de-DE')}
              </Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      );
    }
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
        <View style={styles.notFoundHeader}>
          <ScreenHeader title="" onBack={() => router.back()} />
        </View>
        <EmptyState
          illustration="search"
          title="Diskurs nicht gefunden"
          body={liveError || 'Für diesen Diskurs liegen aktuell keine Daten vor.'}
        />
      </SafeAreaView>
    );
  }

  if (!d) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
        <View style={styles.notFoundHeader}>
          <ScreenHeader title="" onBack={() => router.back()} />
        </View>
        <EmptyState
          illustration="search"
          title="Diskurs nicht gefunden"
          body="Für diese ID liegen keine Daten vor — weder live noch kuratiert."
        />
      </SafeAreaView>
    );
  }

  const colorFor = (status: 'bestätigt' | 'bestritten' | 'teilweise' | 'unbelegt') => {
    const key = STATUS_COLOR_KEY[status];
    if (key === 'teal') return colors.teal600;
    if (key === 'coral') return colors.coral600;
    if (key === 'amber') return colors.amber600;
    return colors.textTertiary;
  };

  const onShare = async () => {
    try {
      await Share.share({ title: d.title, message: `${d.title}\n${d.oneliner}\n\npolitclarity://diskurs/${d.id}` });
    } catch {}
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={10} accessibilityRole="button">
            <Icon name="back" color={colors.textSecondary} size={18} />
            <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
          </Pressable>
          <Pressable onPress={onShare} hitSlop={10} accessibilityRole="button">
            <Icon name="share" color={colors.textSecondary} size={18} />
          </Pressable>
        </View>

        <Text style={[styles.eyebrow, { color: colors.textTertiary }]}>IM DISKURS</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{d.title}</Text>
        <Text style={[styles.oneliner, { color: colors.textSecondary }]}>{d.oneliner}</Text>

        <View style={[styles.heroCard, { backgroundColor: colors.bgInfo, borderColor: colors.borderInfo }]}>
          <Text style={[styles.heroLabel, { color: colors.textInfo }]}>WARUM JETZT</Text>
          <Text style={[styles.heroText, { color: colors.textInfo }]}>{d.whyHotNow}</Text>
        </View>

        <View style={[styles.kernfrage, { borderColor: colors.borderInfo }]}>
          <Text style={[styles.kernfrageLabel, { color: colors.textTertiary }]}>KERNFRAGE</Text>
          <Text style={[styles.kernfrageText, { color: colors.textPrimary }]}>{d.kernfrage}</Text>
        </View>

        {d.dimensionen.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>WAS DIE DEBATTE OFT VERMISCHT</Text>
            <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
              {d.dimensionen.map((dim, i) => (
                <View
                  key={i}
                  style={[
                    styles.dimRow,
                    { borderBottomColor: colors.borderTertiary, borderBottomWidth: i < d.dimensionen.length - 1 ? StyleSheet.hairlineWidth : 0 },
                  ]}
                >
                  <View style={[styles.bullet, { backgroundColor: colors.textInfo }]} />
                  <Text style={[styles.dimText, { color: colors.textPrimary }]}>{dim}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {d.begriffe.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>SCHLÜSSELBEGRIFFE</Text>
            {d.begriffe.map((b, i) => (
              <View key={i} style={[styles.begriffCard, { backgroundColor: colors.bgSecondary }]}>
                <Text style={[styles.begriffName, { color: colors.textPrimary }]}>{b.begriff}</Text>
                <Text style={[styles.begriffDef, { color: colors.textSecondary }]}>{b.bedeutung}</Text>
                {b.hinweis ? (
                  <Text style={[styles.begriffHinweis, { color: colors.amber600 }]}>⚠ {b.hinweis}</Text>
                ) : null}
              </View>
            ))}
          </>
        ) : null}

        {d.lager.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>WELCHE LAGER STREITEN</Text>
            {d.lager.map((l, i) => (
              <View key={l.id} style={[styles.lagerCard, { borderColor: colors.borderTertiary }]}>
                <Text style={[styles.lagerLabel, { color: colors.textPrimary }]}>{l.label}</Text>
                <Text style={[styles.lagerDesc, { color: colors.textSecondary }]}>{l.beschreibung}</Text>
                <Text style={[styles.lagerVon, { color: colors.textTertiary }]}>
                  Vertreten u. a. von: {l.vertretenVon.join(', ')}
                </Text>
                {l.kernArgumente.length > 0 ? (
                  <View style={[styles.argList, { borderTopColor: colors.borderTertiary }]}>
                    <Text style={[styles.argLabel, { color: colors.textTertiary }]}>KERNARGUMENTE</Text>
                    {l.kernArgumente.map((arg, j) => (
                      <View key={j} style={styles.argRow}>
                        <Text style={[styles.argBullet, { color: colors.textTertiary }]}>›</Text>
                        <Text style={[styles.argText, { color: colors.textPrimary }]}>{arg}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ))}
          </>
        ) : null}

        {d.schluesselPersonen.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>SCHLÜSSELFIGUREN</Text>
            <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
              {d.schluesselPersonen.map((p, i) => (
                <Pressable
                  key={i}
                  onPress={() => p.politicianId && politicians[p.politicianId] && router.push(`/politician/${p.politicianId}`)}
                  disabled={!p.politicianId || !politicians[p.politicianId || '']}
                  style={({ pressed }) => [
                    styles.personRow,
                    {
                      backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                      borderBottomColor: colors.borderTertiary,
                      borderBottomWidth: i < d.schluesselPersonen.length - 1 ? StyleSheet.hairlineWidth : 0,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.personName, { color: colors.textPrimary }]}>
                      {p.name}{p.politicianId && politicians[p.politicianId] ? ' ›' : ''}
                    </Text>
                    <Text style={[styles.personRole, { color: colors.textTertiary }]}>{p.rolle}</Text>
                    <Text style={[styles.personPos, { color: colors.textSecondary }]}>{p.position}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        {d.talkingPoints.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>TYPISCHE TALKING POINTS — UND WAS DRAN IST</Text>
            {d.talkingPoints.map((t, i) => (
              <View key={i} style={[styles.tpCard, { borderColor: colors.borderTertiary }]}>
                <View style={styles.tpHead}>
                  <Text
                    style={[
                      styles.tpStatus,
                      { color: colorFor(t.status), backgroundColor: colors.bgSecondary },
                    ]}
                  >
                    {t.status.toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.tpClaim, { color: colors.textPrimary }]}>"{t.punkt}"</Text>
                <Text style={[styles.tpEinordnung, { color: colors.textSecondary }]}>{t.einordnung}</Text>
                {t.quellen && t.quellen.length > 0 ? (
                  <Text style={[styles.tpQuellen, { color: colors.textTertiary }]}>
                    Belege: {t.quellen.join(' · ')}
                  </Text>
                ) : null}
              </View>
            ))}
          </>
        ) : null}

        {d.faktenStand.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>HARTE FAKTEN ZUM MERKEN</Text>
            {d.faktenStand.map((f, i) => (
              <View key={i} style={[styles.factCard, { backgroundColor: colors.bgSecondary }]}>
                <Text style={[styles.factClaim, { color: colors.textPrimary }]}>{f.claim}</Text>
                <Text style={[styles.factDetail, { color: colors.textSecondary }]}>{f.detail}</Text>
                <Text style={[styles.factMeta, { color: colors.textTertiary }]}>
                  Quelle: {f.by}{f.sources ? ` · ${f.sources.join(' · ')}` : ''}
                </Text>
              </View>
            ))}
          </>
        ) : null}

        {d.rotFlaggen.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>WORAUF DU ACHTEN SOLLTEST</Text>
            <View style={[styles.warnBox, { backgroundColor: colors.bgInfo, borderColor: colors.coral600 }]}>
              {d.rotFlaggen.map((flag, i) => (
                <View key={i} style={styles.warnRow}>
                  <Text style={[styles.warnFlag, { color: colors.coral600 }]}>!</Text>
                  <Text style={[styles.warnText, { color: colors.textPrimary }]}>{flag}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {d.fragenZumNachhaken.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>FRAGEN ZUM NACHHAKEN</Text>
            <View style={[styles.askBox, { backgroundColor: colors.bgSecondary }]}>
              {d.fragenZumNachhaken.map((q, i) => (
                <Text key={i} style={[styles.askText, { color: colors.textPrimary }]}>
                  {i + 1}. {q}
                </Text>
              ))}
            </View>
          </>
        ) : null}

        {d.medienOrte.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>WO DER DISKURS LÄUFT</Text>
            <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
              {d.medienOrte.map((m, i) => (
                <View
                  key={i}
                  style={[
                    styles.mediaRow,
                    { borderBottomColor: colors.borderTertiary, borderBottomWidth: i < d.medienOrte.length - 1 ? StyleSheet.hairlineWidth : 0 },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.mediaTitle, { color: colors.textPrimary }]}>{m.medium}</Text>
                    <Text style={[styles.mediaMeta, { color: colors.textTertiary }]}>{m.format} · {m.datum}</Text>
                  </View>
                  <Text style={[styles.mediaWorum, { color: colors.textSecondary }]}>{m.worumGehtsBei}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {d.empfohlen.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>VERTIEFEN & WEITERLESEN</Text>
            <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
              {d.empfohlen.map((e, i) => (
                <Pressable
                  key={i}
                  onPress={() => e.url && Linking.openURL(e.url).catch(() => {})}
                  disabled={!e.url}
                  style={({ pressed }) => [
                    styles.recRow,
                    {
                      backgroundColor: pressed && e.url ? colors.bgSecondary : 'transparent',
                      borderBottomColor: colors.borderTertiary,
                      borderBottomWidth: i < d.empfohlen.length - 1 ? StyleSheet.hairlineWidth : 0,
                    },
                  ]}
                >
                  <Text style={[styles.recType, { color: colors.textTertiary }]}>{e.type.toUpperCase()}</Text>
                  <Text style={[styles.recLabel, { color: colors.textPrimary }]}>{e.label}</Text>
                  {e.url ? <Icon name="external" color={colors.textTertiary} size={12} /> : null}
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        {(() => {
          const linkedIds = (d.verbundeneTopics || []).filter((tid) => liveTopicsMap[tid]);
          if (linkedIds.length === 0) return null;
          return (
            <>
              <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>VERBUNDENE FORMALE VORHABEN</Text>
              <View style={styles.topicLinks}>
                {linkedIds.map((tid) => {
                  const t = liveTopicsMap[tid];
                  return (
                    <Pressable
                      key={tid}
                      onPress={() => router.push(`/topic/${tid}`)}
                      style={({ pressed }) => [
                        styles.topicLinkCard,
                        {
                          backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
                          borderColor: colors.borderTertiary,
                        },
                      ]}
                    >
                      <Text style={[styles.topicLinkJuris, { color: colors.textTertiary }]}>{t.juris}</Text>
                      <Text style={[styles.topicLinkTitle, { color: colors.textPrimary }]}>{t.title} ›</Text>
                      <Text style={[styles.topicLinkStatus, { color: colors.textSecondary }]} numberOfLines={2}>
                        {t.statusSentence.split('.')[0]}.
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          );
        })()}

        {diskursDeepDive[d.id] ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>TIEFER EINSTEIGEN</Text>
            <DeepDiveSection bundle={diskursDeepDive[d.id]} variant="diskurs" />
          </>
        ) : null}

        <Pressable
          onPress={() => setHistoryOpen((v) => !v)}
          style={[styles.acc, { borderTopColor: colors.borderTertiary, borderBottomColor: colors.borderTertiary }]}
        >
          <Text style={[styles.accLabel, { color: colors.textPrimary }]}>Wie sind wir hierher gekommen ({d.historisch.length} Schritte)</Text>
          <Text style={[styles.accArrow, { color: colors.textTertiary, transform: [{ rotate: historyOpen ? '90deg' : '0deg' }] }]}>›</Text>
        </Pressable>
        {historyOpen ? (
          <View style={styles.accContent}>
            {d.historisch.map((h, i) => (
              <View key={i} style={styles.histRow}>
                <Text style={[styles.histYear, { color: colors.textTertiary }]}>{h.jahr}</Text>
                <Text style={[styles.histText, { color: colors.textPrimary }]}>{h.was}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <TransparencyFooter
          entityType="diskurs"
          lastUpdate={d.lastUpdate}
          authorship="pipeline-redaktion"
          missing={[
            'Wir wählen Lager und Begriffe redaktioneller aus als bei formalen Topics',
            'Es gibt oft mehr als die hier gezeigten Lager — wir bündeln, um Übersicht zu halten',
            'Talking-Point-Erfassung priorisiert große Sender — kleinere Formate seltener',
          ]}
        />

        <Pressable
          onPress={() => setQuellenOpen((v) => !v)}
          style={[styles.acc, { borderTopColor: colors.borderTertiary, borderBottomColor: colors.borderTertiary }]}
        >
          <Text style={[styles.accLabel, { color: colors.textPrimary }]}>Quellen ({d.quellen.length})</Text>
          <Text style={[styles.accArrow, { color: colors.textTertiary, transform: [{ rotate: quellenOpen ? '90deg' : '0deg' }] }]}>›</Text>
        </Pressable>
        {quellenOpen ? (
          <View style={styles.accContent}>
            {d.quellen.map((q, i) => (
              <View key={i} style={styles.quelleRow}>
                <Text style={[styles.quelleTier, { color: colors.textTertiary }]}>{q.tier.toUpperCase()}</Text>
                <Text style={[styles.quelleTitle, { color: colors.textPrimary }]}>{q.title}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  notFoundHeader: { paddingHorizontal: 20, paddingTop: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 14 },
  eyebrow: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.6, marginBottom: 4 },
  title: { ...typography.screenTitle, marginBottom: 8 },
  oneliner: { fontSize: 14, lineHeight: 20, marginBottom: 16 },
  heroCard: { padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 16 },
  heroLabel: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, marginBottom: 6 },
  heroText: { fontSize: 13.5, lineHeight: 19 },
  kernfrage: { borderLeftWidth: 3, paddingLeft: 12, paddingVertical: 6, marginBottom: 4 },
  kernfrageLabel: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 4 },
  kernfrageText: { fontSize: 16, fontWeight: '500', lineHeight: 22, letterSpacing: -0.2 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginTop: 24, marginBottom: 10, letterSpacing: 0.4 },
  list: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  dimRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 14 },
  bullet: { width: 6, height: 6, borderRadius: 3 },
  dimText: { fontSize: 13, flex: 1, lineHeight: 18 },
  begriffCard: { padding: 14, borderRadius: 10, marginBottom: 8 },
  begriffName: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  begriffDef: { fontSize: 12.5, lineHeight: 18 },
  begriffHinweis: { fontSize: 11.5, lineHeight: 16, marginTop: 8, fontStyle: 'italic' },
  lagerCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 14, marginBottom: 10 },
  lagerName: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  lagerCore: { fontSize: 12.5, lineHeight: 18 },
  linkRow: { padding: 12 },
  linkSource: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 4 },
  linkTitle: { fontSize: 12.5, lineHeight: 17 },
  metaBox: { padding: 14, borderRadius: 10, marginTop: 16 },
  lagerLabel: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  lagerDesc: { fontSize: 12.5, lineHeight: 18, marginBottom: 8 },
  lagerVon: { fontSize: 11, fontStyle: 'italic', marginBottom: 6 },
  argList: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8, marginTop: 4 },
  argLabel: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 4 },
  argRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 4 },
  argBullet: { fontSize: 12, marginTop: 1 },
  argText: { flex: 1, fontSize: 12, lineHeight: 17 },
  personRow: { paddingVertical: 12, paddingHorizontal: 14 },
  personName: { fontSize: 13.5, fontWeight: '500', marginBottom: 2 },
  personRole: { fontSize: 11, marginBottom: 4, letterSpacing: 0.2 },
  personPos: { fontSize: 12, lineHeight: 17 },
  tpCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 14, marginBottom: 8 },
  tpHead: { flexDirection: 'row', marginBottom: 8 },
  tpStatus: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, overflow: 'hidden' },
  tpClaim: { fontSize: 14, lineHeight: 20, marginBottom: 6, fontFamily: 'Georgia', letterSpacing: -0.1 },
  tpEinordnung: { fontSize: 12.5, lineHeight: 18 },
  tpQuellen: { fontSize: 11, lineHeight: 15, marginTop: 6, fontStyle: 'italic' },
  factCard: { padding: 14, borderRadius: 10, marginBottom: 8 },
  factClaim: { fontSize: 13.5, fontWeight: '500', lineHeight: 19, marginBottom: 4 },
  factDetail: { fontSize: 12, lineHeight: 17, marginBottom: 6 },
  factMeta: { fontSize: 10.5, fontStyle: 'italic' },
  warnBox: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 8 },
  warnRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  warnFlag: { fontSize: 16, fontWeight: '700', minWidth: 14 },
  warnText: { flex: 1, fontSize: 12.5, lineHeight: 18 },
  askBox: { padding: 14, borderRadius: 10, gap: 8 },
  askText: { fontSize: 13, lineHeight: 19 },
  mediaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12 },
  mediaTitle: { fontSize: 12.5, fontWeight: '500', marginBottom: 2 },
  mediaMeta: { fontSize: 11, letterSpacing: 0.2 },
  mediaWorum: { flex: 1.4, fontSize: 11.5, lineHeight: 16 },
  recRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  recType: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, minWidth: 60 },
  recLabel: { flex: 1, fontSize: 12.5, lineHeight: 17 },
  topicLinks: { gap: 8 },
  topicLinkCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 12 },
  topicLinkJuris: { fontSize: 11, fontWeight: '500', letterSpacing: 0.2, marginBottom: 4 },
  topicLinkTitle: { fontSize: 13.5, fontWeight: '500', marginBottom: 4 },
  topicLinkStatus: { fontSize: 11.5, lineHeight: 16 },
  acc: { borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, marginTop: 22, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  accLabel: { fontSize: 14 },
  accArrow: { fontSize: 16 },
  accContent: { paddingTop: 4, paddingBottom: 14 },
  histRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  histYear: { fontSize: 11, fontWeight: '500', minWidth: 56 },
  histText: { flex: 1, fontSize: 12.5, lineHeight: 18 },
  quelleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 6 },
  quelleTier: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, minWidth: 42, marginTop: 2 },
  quelleTitle: { flex: 1, fontSize: 12, lineHeight: 17 },
});
