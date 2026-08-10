import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Share, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme, typography } from '@/theme/useTheme';
import { topics } from '@/data/topics';
import { useLiveTopic } from '@/hooks/useLiveTopic';
import { LiveIndicator } from '@/components/LiveIndicator';
import { useFollowStore } from '@/store/followStore';
import { Icon } from '@/components/Icon';
import { VoteBar } from '@/components/viz/VoteBar';
import { Timeline } from '@/components/viz/Timeline';
import { PositionBadge } from '@/components/PositionBadge';
import { TrendArrow } from '@/components/TrendArrow';
import { PerspectivesSection } from '@/components/topic/PerspectivesSection';
import { LargerContextSection } from '@/components/topic/LargerContextSection';
import { UpdateLogSection } from '@/components/topic/UpdateLogSection';
import { ConfidenceBadge } from '@/components/topic/ConfidenceBadge';
import { CivicActionSection } from '@/components/topic/CivicActionSection';
import { FactCheckSection } from '@/components/topic/FactCheckSection';
import { CalendarExport } from '@/components/topic/CalendarExport';
import { ReadAloudButton } from '@/components/topic/ReadAloudButton';
import { DataGapsSection } from '@/components/topic/DataGapsSection';
import { DeepDiveSection } from '@/components/DeepDiveSection';
import { topicDeepDive } from '@/data/vertiefen';
import { SourceTreeSheet } from '@/components/topic/SourceTreeSheet';
import { CorrectionButton } from '@/components/topic/CorrectionButton';
import { TransparencyFooter } from '@/components/TransparencyFooter';
import { UrgencyBadge, SectionFreshness, StaleWarning, SourceFreshness } from '@/components/FreshnessIndicator';
import { MethodologyInfo } from '@/components/MethodologyInfo';
import { SectionGroup } from '@/components/topic/SectionGroup';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import type { Quelle } from '@/data/types';
import { useSettingsStore } from '@/store/settingsStore';
import { haptics } from '@/utils/haptics';

export default function TopicDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const isFollowing = useFollowStore((s) => s.isFollowingTopic);
  const toggleTopic = useFollowStore((s) => s.toggleTopic);

  const [activeSource, setActiveSource] = useState<Quelle | null>(null);
  const readingLevel = useSettingsStore((s) => s.readingLevel);
  const live = useLiveTopic(id || '');

  const topic = live.topic || topics[id || ''];
  if (!topic) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
        <View style={styles.notFoundHeader}>
          <ScreenHeader title="" onBack={() => router.back()} />
        </View>
        <EmptyState
          illustration="search"
          title="Thema nicht gefunden"
          body="Für diese ID liegen keine Daten vor. Möglicherweise wurde das Thema archiviert oder der Link ist veraltet."
        />
      </SafeAreaView>
    );
  }

  const followed = isFollowing(topic.id);

  const statusSentence = readingLevel === 'einfach' && topic.einfacheSprache
    ? topic.einfacheSprache.statusSentence
    : readingLevel === 'junior' && topic.juniorMode
      ? topic.juniorMode.statusSentence
      : topic.statusSentence;
  const statusFull = readingLevel === 'einfach' && topic.einfacheSprache
    ? topic.einfacheSprache.statusFull
    : readingLevel === 'junior' && topic.juniorMode
      ? topic.juniorMode.statusFull
      : topic.statusFull;
  const readAloudText = `${topic.title}. ${statusSentence}. ${statusFull}`;

  const onShare = async () => {
    try {
      await Share.share({
        title: topic.title,
        message: `${topic.title}\n${topic.statusSentence}\n\npolitclarity://topic/${topic.id}`,
      });
    } catch {}
  };

  // Hint-Strings für klappbare Gruppen — zeigen Inhalt im eingeklappten Zustand
  const conflictHint = [
    topic.factCheck?.length ? `${topic.factCheck.length} Faktenchecks` : null,
    topic.streitpunkte?.length ? `${topic.streitpunkte.length} Streitpunkte` : null,
    topic.perspectives?.length ? `${topic.perspectives.length} Sichtweisen` : null,
    topic.dataGaps?.length ? `${topic.dataGaps.length} offene Lücken` : null,
  ].filter(Boolean).join(' · ');

  const impactHint = [
    topic.auswirkungen?.length ? `${topic.auswirkungen.length} Gruppen betroffen` : null,
    topic.civicActions?.length ? `${topic.civicActions.length} Handlungsmöglichkeiten` : null,
    topic.largerContext ? 'eingeordnet im Programm' : null,
  ].filter(Boolean).join(' · ');

  const backgroundHint = [
    topic.hintergrund ? 'Hintergrund' : null,
    topic.updateLog?.length ? `${topic.updateLog.length} Änderungen` : null,
    topic.verlauf?.length ? `${topic.verlauf.length} Stationen` : null,
    topic.quellen?.length ? `${topic.quellen.length} Quellen` : null,
  ].filter(Boolean).join(' · ');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={10}>
            <Icon name="back" color={colors.textSecondary} size={18} />
            <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
          </Pressable>
          <View style={styles.headerActions}>
            <LiveIndicator compact onPress={() => live.refresh()} />
            <Pressable onPress={onShare} hitSlop={10} style={styles.iconBtn}>
              <Icon name="share" color={colors.textSecondary} size={18} />
            </Pressable>
            <Pressable
              onPress={() => { haptics.medium(); toggleTopic(topic.id); }}
              style={[styles.followBtn, { backgroundColor: followed ? colors.textPrimary : 'transparent', borderColor: followed ? colors.textPrimary : colors.borderSecondary }]}
              hitSlop={6}
            >
              <Icon name={followed ? 'check' : 'plus'} color={followed ? colors.bgPrimary : colors.textPrimary} size={14} />
              <Text style={[styles.followText, { color: followed ? colors.bgPrimary : colors.textPrimary }]}>{followed ? 'Folge ich' : 'Folgen'}</Text>
            </Pressable>
          </View>
        </View>

        {/* TITLE + META */}
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{topic.title}</Text>
          {topic.trend ? (
            <View style={[styles.trendBadge, { backgroundColor: colors.bgInfo }]}>
              <TrendArrow trend={topic.trend} size={11} />
              <Text style={[styles.trendText, { color: colors.textInfo }]}>
                {topic.trend === 'up' ? 'in Bewegung' : topic.trend === 'down' ? 'beruhigt' : 'stabil'}
              </Text>
              <MethodologyInfo methodKey={topic.trend === 'up' ? 'trend-up' : topic.trend === 'down' ? 'trend-down' : 'trend-flat'} size={10} />
            </View>
          ) : null}
        </View>
        <Text style={[styles.sub, { color: colors.textTertiary }]}>{topic.juris}</Text>

        {topic.urgencyClass ? (
          <View style={{ flexDirection: 'row', marginBottom: 14 }}>
            <UrgencyBadge urgency={topic.urgencyClass} lastCheckedISO={topic.lastCheckedISO} />
          </View>
        ) : null}

        {topic.urgencyClass && topic.lastCheckedISO ? (
          <StaleWarning urgency={topic.urgencyClass} lastCheckedISO={topic.lastCheckedISO} />
        ) : null}

        {/* PRIMÄR: Status — immer sichtbar */}
        <View style={[styles.statusCard, { backgroundColor: colors.bgSecondary }]}>
          <Text style={[styles.statusText, { color: colors.textPrimary }]}>{statusSentence}</Text>
          <View style={[styles.confidenceRow, { borderTopColor: colors.borderTertiary }]}>
            {topic.confidence ? <ConfidenceBadge confidence={topic.confidence} /> : <View />}
            <ReadAloudButton text={readAloudText} label="Vorlesen" />
          </View>
          {readingLevel !== 'standard' ? (
            <Text style={[styles.readingNote, { color: colors.textTertiary }]}>
              {readingLevel === 'einfach' ? 'Einfache Sprache aktiv' : 'Junior-Modus aktiv'}
            </Text>
          ) : null}
        </View>

        {topic.voteResult ? (
          <View style={{ marginTop: 10 }}>
            <VoteBar yes={topic.voteResult.yes} no={topic.voteResult.no} abstain={topic.voteResult.abstain} context={topic.voteResult.context} />
          </View>
        ) : null}

        <Text style={[styles.bodyText, { color: colors.textSecondary }]}>{statusFull}</Text>

        {topic.fullText ? (
          <View style={[styles.fullTextCard, { backgroundColor: colors.bgSecondary }]}>
            <Text style={[styles.fullTextLabel, { color: colors.textTertiary }]}>
              {(topic.fullTextLabel || 'Im Wortlaut').toUpperCase()}
            </Text>
            {topic.fullText.split('\n\n').map((para, i, arr) => (
              <Text key={i} style={[styles.fullTextPara, { color: colors.textPrimary, marginBottom: i < arr.length - 1 ? 12 : 0 }]}>
                {para}
              </Text>
            ))}
            {topic.fullTextSource ? (
              <Text style={[styles.fullTextSource, { color: colors.textTertiary }]}>{topic.fullTextSource}</Text>
            ) : null}
          </View>
        ) : null}

        {/* GRUPPE 1: Termine — wichtige Inline-Sektion, immer sichtbar */}
        {topic.nextSteps.length > 0 ? (
          <View style={styles.nextStepsBlock}>
            <Text style={[styles.groupHeader, { color: colors.textTertiary }]}>WAS ALS NÄCHSTES ANSTEHT</Text>
            <SectionFreshness lastCheckedISO={topic.sectionFreshness?.nextSteps?.lastCheckedISO} urgency={topic.urgencyClass || 'regular'} changedRecently={topic.sectionFreshness?.nextSteps?.changedRecently} />
            <View>
              {topic.nextSteps.map((s, i) => (
                <View key={i} style={[styles.timelineRow, i < topic.nextSteps.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderTertiary }]}>
                  <Text style={[styles.timelineDate, { color: colors.textTertiary }]}>{s.date}</Text>
                  <Text style={[styles.timelineText, { color: colors.textPrimary }]}>{s.text}</Text>
                </View>
              ))}
            </View>
            <CalendarExport topicTitle={topic.title} steps={topic.nextSteps} />
          </View>
        ) : null}

        {/* GRUPPE 2: Akteure & Positionen — immer sichtbar */}
        {topic.actorPositions.length > 0 ? (
          <View style={styles.positionsBlock}>
            <Text style={[styles.groupHeader, { color: colors.textTertiary }]}>WER VERTRITT WAS</Text>
            <View>
              {topic.actorPositions.map((p, i) => (
                <Pressable
                  key={i}
                  onPress={() => router.push(`/actor/${p.actorId}`)}
                  style={({ pressed }) => [styles.actorRow, { backgroundColor: pressed ? colors.bgSecondary : 'transparent', borderBottomColor: colors.borderTertiary, borderBottomWidth: i < topic.actorPositions.length - 1 ? StyleSheet.hairlineWidth : 0 }]}
                >
                  <View style={styles.actorRowHeader}>
                    <Text style={[styles.actorRowName, { color: colors.textPrimary }]}>{p.actor} ›</Text>
                    <PositionBadge stance={p.stance} />
                  </View>
                  <Text style={[styles.actorRowPos, { color: colors.textSecondary }]}>{p.position}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {/* === KLAPPBARE GRUPPEN === */}

        {/* GRUPPE 3: Worum gestritten wird */}
        {(topic.factCheck?.length || topic.streitpunkte?.length || topic.perspectives?.length || topic.dataGaps?.length) ? (
          <SectionGroup title="Worum gestritten wird" hint={conflictHint} defaultOpen={false}>
            {topic.perspectives && topic.perspectives.length > 0 ? (
              <>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>MEHRERE SICHTWEISEN</Text>
                <PerspectivesSection perspectives={topic.perspectives} />
              </>
            ) : null}
            {topic.streitpunkte.length > 0 ? (
              <>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>STREITPUNKTE</Text>
                <View>
                  {topic.streitpunkte.map((s, i) => (
                    <View key={i} style={[styles.streitRow, i < topic.streitpunkte.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderTertiary }]}>
                      <Text style={[styles.streitText, { color: colors.textSecondary }]}>
                        <Text style={{ color: colors.textPrimary, fontWeight: '500' }}>{s.headline}</Text>
                        {' — '}{s.detail}
                      </Text>
                    </View>
                  ))}
                </View>
              </>
            ) : null}
            {topic.factCheck && topic.factCheck.length > 0 ? (
              <>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>AUSSAGEN IM FAKTENCHECK</Text>
                <FactCheckSection claims={topic.factCheck} />
              </>
            ) : null}
            {topic.dataGaps && topic.dataGaps.length > 0 ? (
              <>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>WAS WIR NICHT WISSEN</Text>
                <DataGapsSection gaps={topic.dataGaps} />
              </>
            ) : null}
          </SectionGroup>
        ) : null}

        {/* GRUPPE 4: Was es bedeutet */}
        {(topic.auswirkungen?.length || topic.civicActions?.length || topic.largerContext) ? (
          <SectionGroup title="Was es bedeutet" hint={impactHint} defaultOpen={false}>
            {topic.largerContext ? (
              <>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>IM GRÖSSEREN KONTEXT</Text>
                <LargerContextSection context={topic.largerContext} />
              </>
            ) : null}
            {topic.auswirkungen.length > 0 ? (
              <>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>AUSWIRKUNGEN</Text>
                <View>
                  {topic.auswirkungen.map((a, i) => (
                    <View key={i} style={[styles.auswCard, { backgroundColor: colors.bgSecondary, marginBottom: i < topic.auswirkungen.length - 1 ? 8 : 0 }]}>
                      <Text style={[styles.auswGroup, { color: colors.textPrimary }]}>{a.group}</Text>
                      <Text style={[styles.auswDetail, { color: colors.textSecondary }]}>{a.detail}</Text>
                    </View>
                  ))}
                </View>
              </>
            ) : null}
            {topic.civicActions && topic.civicActions.length > 0 ? (
              <>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>WAS DU TUN KANNST</Text>
                <CivicActionSection actions={topic.civicActions} />
              </>
            ) : null}
          </SectionGroup>
        ) : null}

        {/* GRUPPE 5: Hintergrund, Verlauf, Quellen */}
        {(topic.hintergrund || topic.updateLog?.length || topic.verlauf?.length || topic.quellen?.length) ? (
          <SectionGroup title="Hintergrund & Quellen" hint={backgroundHint} defaultOpen={false}>
            {topic.hintergrund ? (
              <>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>HINTERGRUND</Text>
                <Text style={[styles.accText, { color: colors.textSecondary }]}>{topic.hintergrund}</Text>
              </>
            ) : null}
            {topic.updateLog && topic.updateLog.length > 0 ? (
              <>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>WAS WURDE GEÄNDERT</Text>
                <UpdateLogSection entries={topic.updateLog} />
              </>
            ) : null}
            {topic.verlauf.length > 0 ? (
              <>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>VERLAUF</Text>
                <Timeline items={topic.verlauf.map((v, i) => ({ date: v.date, event: v.event, highlight: i === topic.verlauf.length - 1 }))} />
              </>
            ) : null}
            {topic.quellen.length > 0 ? (
              <>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>QUELLEN</Text>
                {topic.quellen.map((q, i) => (
                  <Pressable
                    key={i}
                    onPress={() => setActiveSource(q)}
                    style={({ pressed }) => [styles.sourceRow, { backgroundColor: pressed ? colors.bgSecondary : 'transparent', marginHorizontal: -8, paddingHorizontal: 8, borderRadius: 6 }]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.sourceTitle, { color: colors.textPrimary }]}>{q.title}</Text>
                      {q.date ? <Text style={[styles.sourceMeta, { color: colors.textTertiary }]}>{q.date}</Text> : null}
                      <SourceFreshness lastVerifiedISO={q.lastVerifiedISO} targetDays={q.verificationTargetDays} />
                    </View>
                    <View style={styles.sourceRight}>
                      <Text style={[styles.sourceTier, { color: colors.textTertiary }]}>{q.tier.toUpperCase()}</Text>
                      <Icon name="chevron" color={colors.textTertiary} size={13} />
                    </View>
                  </Pressable>
                ))}
              </>
            ) : null}
            {topicDeepDive[topic.id] ? (
              <View style={{ marginTop: 14 }}>
                <Text style={[styles.subHeader, { color: colors.textTertiary }]}>TIEFER EINSTEIGEN</Text>
                <DeepDiveSection bundle={topicDeepDive[topic.id]} variant="topic" />
              </View>
            ) : null}
          </SectionGroup>
        ) : null}

        {/* GRUPPE 6: Verwandte Themen */}
        {topic.relatedTopics && topic.relatedTopics.length > 0 ? (
          <SectionGroup title="Verwandte Themen" badge={topic.relatedTopics.length} defaultOpen={false}>
            <View style={styles.relatedList}>
              {topic.relatedTopics.map((rid) => {
                const rt = topics[rid];
                if (!rt) return null;
                return (
                  <Pressable key={rid} onPress={() => router.push(`/topic/${rid}`)} style={({ pressed }) => [styles.relatedCard, { backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary, borderColor: colors.borderTertiary }]}>
                    <Text style={[styles.relatedJuris, { color: colors.textTertiary }]}>{rt.juris}</Text>
                    <Text style={[styles.relatedTitle, { color: colors.textPrimary }]} numberOfLines={2}>{rt.title}</Text>
                    <Text style={[styles.relatedStatus, { color: colors.textSecondary }]} numberOfLines={2}>{rt.statusSentence.split('.')[0]}.</Text>
                  </Pressable>
                );
              })}
            </View>
          </SectionGroup>
        ) : null}

        {/* GRUPPE 7: Transparenz */}
        <SectionGroup title="Wie ist diese Seite entstanden?" defaultOpen={false}>
          <TransparencyFooter
            entityType="topic"
            lastUpdate={topic.lastUpdate}
            sourceCount={topic.sourceCount}
            authorship="pipeline"
            missing={[
              'Kommunale Auswirkungen pro Bundesland sind nicht erfasst',
              'Verbandsstellungnahmen kleinerer Akteure landen seltener im Update-Log',
              'Soziale Medien sind aktuell nicht systematisch ausgewertet',
            ]}
          />
          <View style={{ marginTop: 12 }}>
            <CorrectionButton topicId={topic.id} topicTitle={topic.title} />
          </View>
        </SectionGroup>

        <View style={[styles.lastUpdated, { borderTopColor: colors.borderTertiary }]}>
          <Text style={{ color: colors.textTertiary, fontSize: 11 }}>
            Zuletzt aktualisiert {topic.lastUpdate}
            {topic.sourceCount ? ` · ${topic.sourceCount.tier1 + topic.sourceCount.tier2 + topic.sourceCount.tier3} Quellen geprüft` : topic.quellen.length ? ` · ${topic.quellen.length} Quellen` : ''}
          </Text>
        </View>
      </ScrollView>
      <SourceTreeSheet
        visible={!!activeSource}
        source={activeSource}
        onClose={() => setActiveSource(null)}
        related={topic.quellen}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  notFoundHeader: { paddingHorizontal: 20, paddingTop: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 14 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: { padding: 4 },
  followBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth },
  followText: { fontSize: 12, fontWeight: '500' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  title: { ...typography.screenTitle, marginBottom: 4, flex: 1 },
  trendBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginTop: 6 },
  trendText: { fontSize: 11, fontWeight: '500', letterSpacing: 0.1 },
  sub: { fontSize: 12, fontWeight: '500', letterSpacing: 0.2, marginBottom: 14 },
  statusCard: { borderRadius: 10, paddingHorizontal: 18, paddingVertical: 16, marginBottom: 14 },
  statusText: { fontSize: 14, fontWeight: '500', lineHeight: 21, letterSpacing: -0.07 },
  confidenceRow: { marginTop: 10, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  readingNote: { fontSize: 11, fontStyle: 'italic', marginTop: 8 },
  bodyText: { fontSize: 14, lineHeight: 21, marginTop: 6, marginBottom: 4 },
  fullTextCard: { padding: 18, borderRadius: 12, marginTop: 14 },
  fullTextLabel: { fontSize: 11, fontWeight: '500', letterSpacing: 0.4, marginBottom: 10 },
  fullTextPara: { fontSize: 14.5, lineHeight: 22, fontFamily: 'Georgia', letterSpacing: -0.05 },
  fullTextSource: { fontSize: 11, marginTop: 14, letterSpacing: 0.2, fontStyle: 'italic' },
  groupHeader: { fontSize: 11, fontWeight: '500', marginTop: 26, marginBottom: 10, letterSpacing: 0.4 },
  subHeader: { fontSize: 10.5, fontWeight: '500', marginTop: 16, marginBottom: 8, letterSpacing: 0.4 },
  nextStepsBlock: { marginBottom: 4 },
  positionsBlock: { marginBottom: 14 },
  timelineRow: { flexDirection: 'row', alignItems: 'baseline', paddingVertical: 8, gap: 14 },
  timelineDate: { fontSize: 12, minWidth: 96 },
  timelineText: { fontSize: 13, flex: 1, lineHeight: 18 },
  actorRow: { paddingVertical: 12, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: 6 },
  actorRowHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  actorRowName: { fontSize: 13, fontWeight: '500' },
  actorRowPos: { fontSize: 12.5, lineHeight: 18 },
  streitRow: { paddingVertical: 10 },
  streitText: { fontSize: 13, lineHeight: 19 },
  auswCard: { padding: 14, borderRadius: 10 },
  auswGroup: { fontSize: 12, fontWeight: '500', marginBottom: 3 },
  auswDetail: { fontSize: 13, lineHeight: 19 },
  accText: { fontSize: 13, lineHeight: 20 },
  sourceRow: { paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sourceTitle: { fontSize: 13 },
  sourceMeta: { fontSize: 11, marginTop: 2, letterSpacing: 0.2 },
  sourceTier: { fontSize: 10.5, letterSpacing: 0.4, fontWeight: '500' },
  sourceRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  relatedList: { gap: 8 },
  relatedCard: { borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, padding: 14 },
  relatedJuris: { fontSize: 11, fontWeight: '500', letterSpacing: 0.2, marginBottom: 4 },
  relatedTitle: { fontSize: 14, fontWeight: '500', lineHeight: 19, marginBottom: 4 },
  relatedStatus: { fontSize: 12, lineHeight: 17 },
  lastUpdated: { marginTop: 24, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth },
});
