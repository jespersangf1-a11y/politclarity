import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, Pressable, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Avatar } from '@/components/Avatar';
import { PositionBadge } from '@/components/PositionBadge';

interface Abgeordnete {
  name: string;
  party: string;
  role: string;
  initials: string;
  tint: 'av-coral' | 'av-info' | 'av-teal' | 'av-purple' | 'av-amber';
  votes: { topic: string; topicId?: string; vote: 'ja' | 'nein' | 'enthalten' | 'abwesend'; stance?: 'pro' | 'contra' | 'mixed' }[];
  contact?: string;
}

const SAMPLE_ABG: Record<string, Abgeordnete[]> = {
  default: [
    {
      name: 'Anke Müller', party: 'SPD', role: 'Direktmandat WK 099', initials: 'AM', tint: 'av-coral',
      votes: [
        { topic: 'Bürgergeld-Reform', topicId: 'buergergeld', vote: 'ja', stance: 'pro' },
        { topic: 'Heizungsgesetz-Novelle', topicId: 'heizungsgesetz', vote: 'enthalten', stance: 'mixed' },
        { topic: 'AfD-Verbotsantrag', topicId: 'afd-verbot', vote: 'ja', stance: 'pro' },
      ],
      contact: 'mailto:anke.mueller@bundestag.de',
    },
    {
      name: 'Friedrich Berger', party: 'CDU', role: 'Listenmandat', initials: 'FB', tint: 'av-info',
      votes: [
        { topic: 'Bürgergeld-Reform', topicId: 'buergergeld', vote: 'nein', stance: 'contra' },
        { topic: 'Heizungsgesetz-Novelle', topicId: 'heizungsgesetz', vote: 'ja', stance: 'pro' },
        { topic: 'AfD-Verbotsantrag', topicId: 'afd-verbot', vote: 'nein', stance: 'contra' },
      ],
      contact: 'mailto:friedrich.berger@bundestag.de',
    },
    {
      name: 'Lina Hofer', party: 'Grüne', role: 'Listenmandat', initials: 'LH', tint: 'av-teal',
      votes: [
        { topic: 'Bürgergeld-Reform', topicId: 'buergergeld', vote: 'ja', stance: 'mixed' },
        { topic: 'Heizungsgesetz-Novelle', topicId: 'heizungsgesetz', vote: 'nein', stance: 'contra' },
        { topic: 'AfD-Verbotsantrag', topicId: 'afd-verbot', vote: 'ja', stance: 'pro' },
      ],
      contact: 'mailto:lina.hofer@bundestag.de',
    },
  ],
};

export default function WahlkreisScreen() {
  const { colors } = useTheme();
  const [plz, setPlz] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const abg = SAMPLE_ABG.default;
  const wkLabel = plz ? `Wahlkreis 099 (${plz})` : 'Wahlkreis 099';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Wahlkreis-Modus" subtitle="Was machen deine Abgeordneten" />

        {!submitted ? (
          <>
            <Text style={[styles.lead, { color: colors.textSecondary }]}>
              Gib deine Postleitzahl ein. Wir zeigen dir, wer deinen Wahlkreis im Bundestag vertritt – Direktmandat
              und Liste – und wie diese Personen bei aktuellen Gesetzen abgestimmt haben.
            </Text>
            <Text style={[styles.label, { color: colors.textTertiary }]}>POSTLEITZAHL</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.bgSecondary, borderColor: colors.borderSecondary }]}>
              <TextInput
                value={plz}
                onChangeText={setPlz}
                placeholder="z.B. 10115"
                placeholderTextColor={colors.textTertiary}
                keyboardType="numeric"
                maxLength={5}
                style={[styles.input, { color: colors.textPrimary }]}
              />
            </View>
            <Pressable
              onPress={() => setSubmitted(true)}
              disabled={plz.length !== 5}
              style={[styles.cta, { backgroundColor: plz.length === 5 ? colors.textPrimary : colors.borderSecondary }]}
            >
              <Text style={[styles.ctaText, { color: colors.bgPrimary }]}>Abgeordnete anzeigen</Text>
            </Pressable>
            <Text style={[styles.disclaimer, { color: colors.textTertiary }]}>
              Demo-Modus: zeigt Beispiel-Daten. Im Produktivbetrieb verbinden wir mit dem Abgeordnetenwatch-Datenbestand.
            </Text>
          </>
        ) : (
          <>
            <View style={styles.headerRow}>
              <Text style={[styles.wkLabel, { color: colors.textPrimary }]}>{wkLabel}</Text>
              <Pressable onPress={() => setSubmitted(false)} hitSlop={6}>
                <Text style={[styles.linkText, { color: colors.textInfo }]}>PLZ ändern</Text>
              </Pressable>
            </View>

            {abg.map((a) => (
              <View key={a.name} style={[styles.card, { borderColor: colors.borderTertiary }]}>
                <View style={styles.cardHeader}>
                  <Avatar initials={a.initials} tint={a.tint} size={44} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardName, { color: colors.textPrimary }]}>{a.name}</Text>
                    <Text style={[styles.cardRole, { color: colors.textTertiary }]}>{a.party} · {a.role}</Text>
                  </View>
                </View>
                <Text style={[styles.votesLabel, { color: colors.textTertiary }]}>JÜNGSTE ABSTIMMUNGEN</Text>
                {a.votes.map((v, i) => (
                  <View
                    key={i}
                    style={[
                      styles.voteRow,
                      i < a.votes.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderTertiary },
                    ]}
                  >
                    <Text style={[styles.voteTopic, { color: colors.textPrimary }]}>{v.topic}</Text>
                    <View style={styles.voteRight}>
                      <PositionBadge stance={v.stance} />
                      <View
                        style={[
                          styles.voteResult,
                          {
                            backgroundColor:
                              v.vote === 'ja' ? colors.teal50 : v.vote === 'nein' ? colors.coral50 : colors.bgSecondary,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.voteResultText,
                            {
                              color:
                                v.vote === 'ja' ? colors.teal600 : v.vote === 'nein' ? colors.coral600 : colors.textSecondary,
                            },
                          ]}
                        >
                          {v.vote.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
                {a.contact ? (
                  <Pressable
                    onPress={() => Linking.openURL(a.contact!).catch(() => {})}
                    style={[styles.contactBtn, { borderColor: colors.borderSecondary }]}
                  >
                    <Text style={[styles.contactText, { color: colors.textPrimary }]}>Schreib einen Brief →</Text>
                  </Pressable>
                ) : null}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  lead: { fontSize: 14, lineHeight: 21, marginBottom: 24 },
  label: { fontSize: 11, fontWeight: '500', letterSpacing: 0.4, marginBottom: 8 },
  inputWrap: { borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14 },
  input: { paddingVertical: 14, fontSize: 16 },
  cta: { marginTop: 18, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  ctaText: { fontSize: 14, fontWeight: '500' },
  disclaimer: { fontSize: 11.5, marginTop: 16, fontStyle: 'italic', lineHeight: 17 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  wkLabel: { fontSize: 17, fontWeight: '500', letterSpacing: -0.3 },
  linkText: { fontSize: 13 },
  card: { padding: 16, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  cardName: { fontSize: 15, fontWeight: '500' },
  cardRole: { fontSize: 12, marginTop: 2 },
  votesLabel: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 6 },
  voteRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, gap: 10 },
  voteTopic: { fontSize: 13, flex: 1 },
  voteRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  voteResult: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  voteResultText: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4 },
  contactBtn: { marginTop: 12, paddingVertical: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  contactText: { fontSize: 12.5, fontWeight: '500' },
});
