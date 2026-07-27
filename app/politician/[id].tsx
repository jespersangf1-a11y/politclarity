import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking, Share, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { Avatar } from '@/components/Avatar';
import { politicians } from '@/data/politicians';
import { useLiveActors } from '@/hooks/useLiveActors';
import { useLiveDataStore } from '@/store/liveDataStore';
import { resolvePartyActorId } from '@/data/crossLinks';
import { PositionBadge } from '@/components/PositionBadge';
import { DeepDiveSection } from '@/components/DeepDiveSection';
import { politicianDeepDive } from '@/data/vertiefen';
import { TransparencyFooter } from '@/components/TransparencyFooter';
import { fetchPoliticianProfile, BackendPoliticianProfile } from '@/data/dataService';

const VOTE_LABEL: Record<'ja' | 'nein' | 'enthaltung' | 'nicht-da', string> = {
  ja: 'Ja',
  nein: 'Nein',
  enthaltung: 'Enthaltung',
  'nicht-da': 'nicht anwesend',
};

export default function PoliticianDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const { actors: liveActors } = useLiveActors();
  const liveTopicsMap = useLiveDataStore((s) => s.topics);

  const p = politicians[id || ''];
  const [bioOpen, setBioOpen] = useState(false);
  const [quellenOpen, setQuellenOpen] = useState(false);
  const [dynamic, setDynamic] = useState<BackendPoliticianProfile | null>(null);
  const [dynLoading, setDynLoading] = useState(false);
  const [dynError, setDynError] = useState<string | null>(null);

  useEffect(() => {
    if (p) return; // statisches Profil vorhanden — kein Backend nötig
    if (!id) return;
    let active = true;
    setDynLoading(true);
    setDynError(null);
    fetchPoliticianProfile(id)
      .then((profile) => {
        if (!active) return;
        if (profile) setDynamic(profile);
        else setDynError('Profil nicht im Backend gefunden.');
      })
      .catch((e) => { if (active) setDynError(e?.message || 'Fehler beim Laden'); })
      .finally(() => { if (active) setDynLoading(false); });
    return () => { active = false; };
  }, [id, p]);

  if (!p && dynLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]}>
        <View style={{ padding: 32, alignItems: 'center' }}>
          <ActivityIndicator color={colors.textSecondary} />
          <Text style={{ marginTop: 12, color: colors.textTertiary, fontSize: 12 }}>Profil wird geladen…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!p && dynamic) {
    return <DynamicPoliticianView profile={dynamic} onBack={() => router.back()} />;
  }

  if (!p) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]}>
        <View style={{ padding: 20 }}>
          <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={10} accessibilityRole="button">
            <Icon name="back" color={colors.textSecondary} size={18} />
            <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
          </Pressable>
          <Text style={{ marginTop: 20, color: colors.textPrimary, fontSize: 14 }}>
            Politiker:in nicht gefunden.{dynError ? `\n\n${dynError}` : ''}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const onShare = async () => {
    try {
      await Share.share({
        title: p.fullName,
        message: `${p.fullName}\n${p.role}\n${p.shortDescription}\n\npolitclarity://politician/${p.id}`,
      });
    } catch {}
  };

  const voteColor = (o: string) => {
    if (o === 'ja') return colors.teal600;
    if (o === 'nein') return colors.coral600;
    if (o === 'enthaltung') return colors.amber600;
    return colors.textTertiary;
  };

  const partyActorId = p.partyId ? resolvePartyActorId(p.partyId, liveActors) : undefined;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={10} accessibilityRole="button">
            <Icon name="back" color={colors.textSecondary} size={18} />
            <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
          </Pressable>
          <Pressable onPress={onShare} hitSlop={10} accessibilityRole="button" accessibilityLabel="Profil teilen">
            <Icon name="share" color={colors.textSecondary} size={18} />
          </Pressable>
        </View>

        <View style={styles.heroRow}>
          <Avatar initials={p.initials} tint={p.tint} size={80} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: colors.textPrimary }]}>{p.fullName}</Text>
            <Text style={[styles.role, { color: colors.textSecondary }]}>{p.role}</Text>
            {p.partyId && partyActorId ? (
              <Pressable onPress={() => router.push(`/actor/${partyActorId}`)} hitSlop={6}>
                <Text style={[styles.partyLink, { color: colors.textInfo }]}>Fraktion: {p.partyLabel} ›</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <Text style={[styles.lede, { color: colors.textPrimary }]}>{p.longDescription}</Text>

        {p.constituency ? (
          <View style={[styles.kvCard, { backgroundColor: colors.bgSecondary }]}>
            <Text style={[styles.sectionTag, { color: colors.textTertiary, marginTop: 0 }]}>WAHLKREIS</Text>
            <Text style={[styles.kvLine, { color: colors.textPrimary }]}>{p.constituency}</Text>
            {p.constituencyVote ? <Text style={[styles.kvSub, { color: colors.textSecondary }]}>{p.constituencyVote}</Text> : null}
            {p.listPlace ? <Text style={[styles.kvSub, { color: colors.textSecondary }]}>{p.listPlace}</Text> : null}
          </View>
        ) : null}

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>SCHWERPUNKTE</Text>
        <View style={styles.chips}>
          {p.schwerpunkte.map((s) => (
            <View key={s} style={[styles.chip, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
              <Text style={[styles.chipText, { color: colors.textPrimary }]}>{s}</Text>
            </View>
          ))}
        </View>

        {p.positions.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>POSITIONEN ZU AKTUELLEN VORHABEN</Text>
            {p.positions.map((pos, i) => {
              const linked = !!liveTopicsMap[pos.topicId];
              return (
                <Pressable
                  key={i}
                  onPress={() => linked && router.push(`/topic/${pos.topicId}`)}
                  disabled={!linked}
                  style={({ pressed }) => [
                    styles.posCard,
                    {
                      backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
                      borderColor: colors.borderTertiary,
                    },
                  ]}
                >
                  <View style={styles.posHead}>
                    <Text style={[styles.posTopic, { color: colors.textPrimary }]}>{pos.topicTitle}{linked ? ' ›' : ''}</Text>
                    <PositionBadge stance={pos.stance} />
                  </View>
                  <Text style={[styles.posText, { color: colors.textSecondary }]}>{pos.position}</Text>
                  {pos.evolution ? (
                    <Text style={[styles.posEvol, { color: colors.textTertiary }]}>Entwicklung: {pos.evolution}</Text>
                  ) : null}
                </Pressable>
              );
            })}
          </>
        ) : null}

        {p.recentStatements.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>JÜNGSTE AUSSAGEN</Text>
            {p.recentStatements.map((s, i) => (
              <View key={i} style={[styles.quoteCard, { borderColor: colors.borderTertiary }]}>
                <Text style={[styles.quoteText, { color: colors.textPrimary }]}>"{s.quote}"</Text>
                <Text style={[styles.quoteMeta, { color: colors.textTertiary }]}>{s.meta}</Text>
              </View>
            ))}
          </>
        ) : null}

        {p.recentVotes.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>ABSTIMMUNGSVERHALTEN</Text>
            <View style={[styles.voteList, { borderColor: colors.borderTertiary }]}>
              {p.recentVotes.map((v, i) => (
                <Pressable
                  key={i}
                  onPress={() => v.topicId && liveTopicsMap[v.topicId] && router.push(`/topic/${v.topicId}`)}
                  disabled={!v.topicId || !liveTopicsMap[v.topicId || '']}
                  style={({ pressed }) => [
                    styles.voteRow,
                    {
                      backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                      borderBottomColor: colors.borderTertiary,
                      borderBottomWidth: i < p.recentVotes.length - 1 ? StyleSheet.hairlineWidth : 0,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.voteTopic, { color: colors.textPrimary }]} numberOfLines={2}>{v.topicLabel}</Text>
                    <Text style={[styles.voteDate, { color: colors.textTertiary }]}>
                      {v.date}{v.context ? ` · ${v.context}` : ''}
                    </Text>
                  </View>
                  <Text style={[styles.voteOutcome, { color: voteColor(v.outcome), backgroundColor: colors.bgSecondary }]}>
                    {VOTE_LABEL[v.outcome]}
                  </Text>
                </Pressable>
              ))}
            </View>
            {p.attendance ? (
              <Text style={[styles.attendance, { color: colors.textTertiary }]}>
                Anwesenheit: Plenum {p.attendance.plenary} · Ausschüsse {p.attendance.ausschuss}
              </Text>
            ) : null}
          </>
        ) : null}

        {p.affiliations.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>MITGLIEDSCHAFTEN & MANDATE</Text>
            <View style={[styles.affList, { borderColor: colors.borderTertiary }]}>
              {p.affiliations.map((a, i) => (
                <View
                  key={i}
                  style={[
                    styles.affRow,
                    i < p.affiliations.length - 1 ? { borderBottomColor: colors.borderTertiary, borderBottomWidth: StyleSheet.hairlineWidth } : null,
                  ]}
                >
                  <Text style={[styles.affType, { color: colors.textTertiary }]}>{a.type.toUpperCase()}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.affLabel, { color: colors.textPrimary }]}>{a.label}</Text>
                    {a.role ? <Text style={[styles.affRole, { color: colors.textSecondary }]}>{a.role}{a.since ? ` · seit ${a.since}` : ''}</Text> : null}
                  </View>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {p.nebenEinkuenfte && p.nebenEinkuenfte.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>NEBENEINKÜNFTE</Text>
            <View style={[styles.affList, { borderColor: colors.borderTertiary }]}>
              {p.nebenEinkuenfte.map((n, i) => (
                <View
                  key={i}
                  style={[
                    styles.affRow,
                    i < p.nebenEinkuenfte!.length - 1 ? { borderBottomColor: colors.borderTertiary, borderBottomWidth: StyleSheet.hairlineWidth } : null,
                  ]}
                >
                  <Text style={[styles.affType, { color: colors.textTertiary }]}>{n.type.toUpperCase()}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.affLabel, { color: colors.textPrimary }]}>{n.source}</Text>
                    <Text style={[styles.affRole, { color: colors.textSecondary }]}>{n.amountRange}</Text>
                    <Text style={[styles.affRoleSub, { color: colors.textTertiary }]}>angegeben am {n.declared}</Text>
                  </View>
                </View>
              ))}
            </View>
            <Text style={[styles.foot, { color: colors.textTertiary }]}>
              Stufen entsprechen den Verhaltensregeln des Bundestags. Quelle: Verhaltensregeln-Verzeichnis.
            </Text>
          </>
        ) : null}

        {p.donations && p.donations.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>SPENDEN AN PARTEI/MANDAT</Text>
            <View style={[styles.affList, { borderColor: colors.borderTertiary }]}>
              {p.donations.map((d, i) => (
                <View
                  key={i}
                  style={[
                    styles.affRow,
                    i < p.donations!.length - 1 ? { borderBottomColor: colors.borderTertiary, borderBottomWidth: StyleSheet.hairlineWidth } : null,
                  ]}
                >
                  <Text style={[styles.affType, { color: colors.textTertiary }]}>{d.type.toUpperCase()}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.affLabel, { color: colors.textPrimary }]}>{d.donor}</Text>
                    <Text style={[styles.affRole, { color: colors.textSecondary }]}>{d.amount} · {d.date}</Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {p.controversies && p.controversies.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>KONTROVERSEN</Text>
            {p.controversies.map((c, i) => (
              <View key={i} style={[styles.controvCard, { borderColor: colors.borderTertiary }]}>
                <View style={styles.controvHead}>
                  <Text style={[styles.controvDate, { color: colors.textTertiary }]}>{c.date}</Text>
                  <Text
                    style={[
                      styles.controvStatus,
                      {
                        color: c.status === 'offen' ? colors.coral600 : c.status === 'gerichtlich' ? colors.amber600 : colors.textTertiary,
                        backgroundColor: colors.bgSecondary,
                      },
                    ]}
                  >
                    {c.status}
                  </Text>
                </View>
                <Text style={[styles.controvText, { color: colors.textPrimary }]}>{c.summary}</Text>
              </View>
            ))}
          </>
        ) : null}

        <Pressable
          onPress={() => setBioOpen((v) => !v)}
          style={[styles.acc, { borderTopColor: colors.borderTertiary, borderBottomColor: colors.borderTertiary }]}
        >
          <Text style={[styles.accLabel, { color: colors.textPrimary }]}>Werdegang & Biographie</Text>
          <Text style={[styles.accArrow, { color: colors.textTertiary, transform: [{ rotate: bioOpen ? '90deg' : '0deg' }] }]}>›</Text>
        </Pressable>
        {bioOpen ? (
          <View style={styles.accContent}>
            <Text style={[styles.bioLine, { color: colors.textSecondary }]}>Geboren: {p.bio.born}{p.bio.birthplace ? ` in ${p.bio.birthplace}` : ''}</Text>
            <Text style={[styles.bioLine, { color: colors.textSecondary }]}>In der Politik: {p.bio.inPoliticsSince}</Text>
            {p.bio.education ? <Text style={[styles.bioLine, { color: colors.textSecondary }]}>Ausbildung: {p.bio.education}</Text> : null}
            {p.bio.family ? <Text style={[styles.bioLine, { color: colors.textSecondary }]}>Privat: {p.bio.family}</Text> : null}
            <Text style={[styles.bioLine, { color: colors.textSecondary, marginTop: 8 }]}>{p.bio.background}</Text>
          </View>
        ) : null}

        {p.contact ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>KONTAKT</Text>
            <View style={[styles.contactCard, { borderColor: colors.borderTertiary }]}>
              {p.contact.email ? (
                <Pressable onPress={() => Linking.openURL(`mailto:${p.contact!.email}`).catch(() => {})}>
                  <Text style={[styles.contactLine, { color: colors.textInfo }]}>{p.contact.email}</Text>
                </Pressable>
              ) : null}
              {p.contact.office ? <Text style={[styles.contactLine, { color: colors.textPrimary }]}>{p.contact.office}</Text> : null}
              {p.contact.web ? (
                <Pressable onPress={() => Linking.openURL(p.contact!.web!).catch(() => {})}>
                  <Text style={[styles.contactLine, { color: colors.textInfo }]}>{p.contact.web}</Text>
                </Pressable>
              ) : null}
            </View>
          </>
        ) : null}

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>TIEFER RECHERCHIEREN</Text>
        <DeepDiveSection
          bundle={{
            intro: politicianDeepDive.intro,
            einsteiger: politicianDeepDive.general,
            vertiefen: [],
            primaer: [],
          }}
          variant="politician"
        />

        <TransparencyFooter
          entityType="politician"
          lastUpdate="vor 1 d"
          authorship="pipeline-redaktion"
          missing={[
            'Persönliche Aussagen werden nur erfasst, wenn dokumentiert (Plenum, Presse)',
            'Nebeneinkünfte unter den Stufen der Verhaltensregeln sind nicht erfasst',
            'Frühere Mandate vor 2017 sind aktuell nicht detailliert dokumentiert',
          ]}
        />

        <Pressable
          onPress={() => setQuellenOpen((v) => !v)}
          style={[styles.acc, { borderTopColor: colors.borderTertiary, borderBottomColor: colors.borderTertiary }]}
        >
          <Text style={[styles.accLabel, { color: colors.textPrimary }]}>Quellen ({p.quellen.length})</Text>
          <Text style={[styles.accArrow, { color: colors.textTertiary, transform: [{ rotate: quellenOpen ? '90deg' : '0deg' }] }]}>›</Text>
        </Pressable>
        {quellenOpen ? (
          <View style={styles.accContent}>
            {p.quellen.map((q, i) => (
              <View key={i} style={styles.quelleRow}>
                <Text style={[styles.quelleTier, { color: colors.textTertiary }]}>{q.tier.toUpperCase()}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.quelleTitle, { color: colors.textPrimary }]}>{q.title}</Text>
                  {q.date ? <Text style={[styles.quelleDate, { color: colors.textTertiary }]}>{q.date}</Text> : null}
                </View>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

// ============================================================
// Dynamisches Politiker:innen-Profil (aus abgeordnetenwatch + LLM)
// ============================================================
function DynamicPoliticianView({ profile, onBack }: { profile: BackendPoliticianProfile; onBack: () => void }) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={onBack} hitSlop={10} accessibilityRole="button">
            <Icon name="back" color={colors.textSecondary} size={18} />
            <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
          </Pressable>
        </View>

        <View style={styles.heroRow}>
          <Avatar initials={profile.initials} tint={profile.tint as any} size={80} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: colors.textPrimary }]}>{profile.fullName}</Text>
            <Text style={[styles.role, { color: colors.textSecondary }]}>{profile.role}</Text>
            {profile.constituency ? (
              <Text style={[styles.partyLink, { color: colors.textTertiary }]}>Wahlkreis: {profile.constituency}</Text>
            ) : null}
          </View>
        </View>

        <Text style={[styles.lede, { color: colors.textPrimary }]}>{profile.longDescription}</Text>

        {profile.schwerpunkte.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>SCHWERPUNKTE</Text>
            <View style={styles.chips}>
              {profile.schwerpunkte.map((s) => (
                <View key={s} style={[styles.chip, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
                  <Text style={[styles.chipText, { color: colors.textPrimary }]}>{s}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>WERDEGANG</Text>
        <View style={[styles.kvCard, { backgroundColor: colors.bgSecondary }]}>
          <Text style={[styles.kvLine, { color: colors.textPrimary }]}>Geboren: {profile.bio.born}</Text>
          <Text style={[styles.kvSub, { color: colors.textSecondary }]}>In der Politik: {profile.bio.inPoliticsSince}</Text>
          {profile.bio.education ? <Text style={[styles.kvSub, { color: colors.textSecondary }]}>Ausbildung: {profile.bio.education}</Text> : null}
          {profile.bio.background ? <Text style={[styles.kvSub, { color: colors.textSecondary, marginTop: 4 }]}>{profile.bio.background}</Text> : null}
        </View>

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>QUELLE</Text>
        <Pressable
          onPress={() => Linking.openURL(profile.source.url).catch(() => {})}
          style={[styles.contactCard, { borderColor: colors.borderTertiary }]}
        >
          <Text style={[styles.contactLine, { color: colors.textInfo }]}>{profile.source.name}</Text>
          <Text style={[styles.contactLine, { color: colors.textTertiary, fontSize: 11 }]}>{profile.source.url}</Text>
        </Pressable>

        <View style={[styles.kvCard, { backgroundColor: colors.bgSecondary, marginTop: 16 }]}>
          <Text style={[styles.sectionTag, { color: colors.textTertiary, marginTop: 0 }]}>
            HERKUNFT DIESES PROFILS
          </Text>
          <Text style={[styles.kvSub, { color: colors.textSecondary }]}>
            Generierungs-Modus: {profile.provenance.mode === 'llm' ? 'LLM-erweitert (Anthropic)' : 'Basis (nur abgeordnetenwatch)'}
          </Text>
          <Text style={[styles.kvSub, { color: colors.textTertiary, marginTop: 4, fontStyle: 'italic' }]}>
            {profile.provenance.note}
          </Text>
          <Text style={[styles.kvSub, { color: colors.textTertiary, marginTop: 4 }]}>
            Generiert am: {new Date(profile.generatedISO).toLocaleString('de-DE')}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 14 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
  name: { fontSize: 22, fontWeight: '500', letterSpacing: -0.5, lineHeight: 26, marginBottom: 4 },
  role: { fontSize: 12.5, fontWeight: '500', letterSpacing: 0.1, marginBottom: 6 },
  partyLink: { fontSize: 12, fontWeight: '500' },
  lede: { fontSize: 14.5, lineHeight: 22, marginBottom: 16, fontFamily: 'Georgia', letterSpacing: -0.05 },
  kvCard: { padding: 14, borderRadius: 10, marginBottom: 4 },
  kvLine: { fontSize: 13, fontWeight: '500', marginBottom: 4 },
  kvSub: { fontSize: 12, lineHeight: 17 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginTop: 24, marginBottom: 10, letterSpacing: 0.4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  chipText: { fontSize: 12, fontWeight: '500' },
  posCard: { padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 8 },
  posHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 10 },
  posTopic: { fontSize: 13.5, fontWeight: '500', flex: 1 },
  posText: { fontSize: 12.5, lineHeight: 18 },
  posEvol: { fontSize: 11, lineHeight: 15, marginTop: 6, fontStyle: 'italic' },
  quoteCard: { padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 8 },
  quoteText: { fontSize: 14, lineHeight: 20, fontFamily: 'Georgia', letterSpacing: -0.1, marginBottom: 6 },
  quoteMeta: { fontSize: 11, letterSpacing: 0.2 },
  voteList: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  voteRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  voteTopic: { fontSize: 13, fontWeight: '500', marginBottom: 3 },
  voteDate: { fontSize: 11, letterSpacing: 0.2 },
  voteOutcome: { fontSize: 11, fontWeight: '500', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, overflow: 'hidden' },
  attendance: { fontSize: 11, lineHeight: 16, marginTop: 8, fontStyle: 'italic' },
  affList: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  affRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12 },
  affType: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, minWidth: 60, marginTop: 2 },
  affLabel: { fontSize: 13, fontWeight: '500', marginBottom: 2 },
  affRole: { fontSize: 12, lineHeight: 16 },
  affRoleSub: { fontSize: 11, lineHeight: 15, marginTop: 2 },
  controvCard: { padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 8 },
  controvHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  controvDate: { fontSize: 11, letterSpacing: 0.2 },
  controvStatus: { fontSize: 10, fontWeight: '500', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, overflow: 'hidden', textTransform: 'uppercase' },
  controvText: { fontSize: 12.5, lineHeight: 18 },
  acc: { borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, marginTop: 22, paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  accLabel: { fontSize: 14 },
  accArrow: { fontSize: 16 },
  accContent: { paddingTop: 4, paddingBottom: 14 },
  bioLine: { fontSize: 13, lineHeight: 19, marginBottom: 4 },
  contactCard: { padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, gap: 6 },
  contactLine: { fontSize: 13 },
  quelleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8 },
  quelleTier: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, minWidth: 42, marginTop: 2 },
  quelleTitle: { fontSize: 12.5, lineHeight: 17 },
  quelleDate: { fontSize: 11, marginTop: 2 },
  foot: { fontSize: 11, lineHeight: 16, fontStyle: 'italic', marginTop: 6 },
});
