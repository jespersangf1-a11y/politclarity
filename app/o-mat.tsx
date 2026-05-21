import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';

interface Statement {
  id: string;
  thesis: string;
  topic: string;
  positions: { actor: string; agree: 'pro' | 'contra' | 'mixed' | 'neutral' }[];
}

const STATEMENTS: Statement[] = [
  {
    id: 's1',
    thesis: 'Bürgergeld-Sanktionen sollten verschärft werden.',
    topic: 'Bürgergeld',
    positions: [
      { actor: 'SPD', agree: 'mixed' },
      { actor: 'CDU/CSU', agree: 'pro' },
      { actor: 'Grüne', agree: 'contra' },
      { actor: 'FDP', agree: 'pro' },
      { actor: 'Linke', agree: 'contra' },
      { actor: 'AfD', agree: 'pro' },
    ],
  },
  {
    id: 's2',
    thesis: 'Das Tempo der Energiewende sollte beibehalten werden.',
    topic: 'Energiewende',
    positions: [
      { actor: 'SPD', agree: 'pro' },
      { actor: 'CDU/CSU', agree: 'contra' },
      { actor: 'Grüne', agree: 'pro' },
      { actor: 'FDP', agree: 'mixed' },
      { actor: 'Linke', agree: 'pro' },
      { actor: 'AfD', agree: 'contra' },
    ],
  },
  {
    id: 's3',
    thesis: 'Klimaanpassung sollte vom Bund verbindlich vorgegeben werden.',
    topic: 'Klimaurteil',
    positions: [
      { actor: 'SPD', agree: 'pro' },
      { actor: 'CDU/CSU', agree: 'mixed' },
      { actor: 'Grüne', agree: 'pro' },
      { actor: 'FDP', agree: 'contra' },
      { actor: 'Linke', agree: 'pro' },
      { actor: 'AfD', agree: 'contra' },
    ],
  },
  {
    id: 's4',
    thesis: 'Die EU-Lieferkettenrichtlinie sollte mit hohen Schwellenwerten gelten.',
    topic: 'EU-Lieferkette',
    positions: [
      { actor: 'SPD', agree: 'mixed' },
      { actor: 'CDU/CSU', agree: 'pro' },
      { actor: 'Grüne', agree: 'contra' },
      { actor: 'FDP', agree: 'pro' },
      { actor: 'Linke', agree: 'contra' },
      { actor: 'AfD', agree: 'mixed' },
    ],
  },
  {
    id: 's5',
    thesis: 'Migration: Verteilungsschlüssel sollten EU-einheitlich verbindlich sein.',
    topic: 'Migration',
    positions: [
      { actor: 'SPD', agree: 'pro' },
      { actor: 'CDU/CSU', agree: 'mixed' },
      { actor: 'Grüne', agree: 'pro' },
      { actor: 'FDP', agree: 'mixed' },
      { actor: 'Linke', agree: 'pro' },
      { actor: 'AfD', agree: 'contra' },
    ],
  },
];

export default function OMatScreen() {
  const { colors } = useTheme();
  const [answers, setAnswers] = useState<Record<string, 'pro' | 'contra' | 'neutral'>>({});
  const [done, setDone] = useState(false);

  const setAnswer = (id: string, val: 'pro' | 'contra' | 'neutral') => {
    setAnswers((a) => ({ ...a, [id]: val }));
  };

  const overlap = () => {
    const actors = ['SPD', 'CDU/CSU', 'Grüne', 'FDP', 'Linke', 'AfD'];
    return actors.map((act) => {
      let score = 0;
      let answered = 0;
      STATEMENTS.forEach((s) => {
        const my = answers[s.id];
        const their = s.positions.find((p) => p.actor === act)?.agree;
        if (!my || !their || my === 'neutral' || their === 'neutral') return;
        answered++;
        if (my === 'pro' && their === 'pro') score += 1;
        else if (my === 'contra' && their === 'contra') score += 1;
        else if (their === 'mixed') score += 0.5;
      });
      return { actor: act, pct: answered > 0 ? Math.round((score / answered) * 100) : 0 };
    }).sort((a, b) => b.pct - a.pct);
  };

  const allAnswered = STATEMENTS.every((s) => answers[s.id]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Auf welcher Seite stehe ich?" subtitle="Übereinstimmung mit Akteuren bei aktuellen Vorhaben" />

        {!done ? (
          <>
            <Text style={[styles.lead, { color: colors.textSecondary }]}>
              Stimm fünf konkreten Thesen aus laufenden Vorhaben zu oder lehn sie ab. Am Ende siehst du, mit welchen
              Akteuren du am häufigsten übereinstimmst – inklusive aller Schattierungen.
            </Text>

            {STATEMENTS.map((s, i) => (
              <View key={s.id} style={[styles.card, { borderColor: colors.borderTertiary }]}>
                <Text style={[styles.tag, { color: colors.textTertiary }]}>FRAGE {i + 1} VON {STATEMENTS.length} · {s.topic.toUpperCase()}</Text>
                <Text style={[styles.thesis, { color: colors.textPrimary }]}>{s.thesis}</Text>
                <View style={styles.choices}>
                  {(['pro', 'contra', 'neutral'] as const).map((v) => (
                    <Pressable
                      key={v}
                      onPress={() => setAnswer(s.id, v)}
                      style={[
                        styles.choice,
                        {
                          borderColor: colors.borderSecondary,
                          backgroundColor: answers[s.id] === v ? colors.textPrimary : 'transparent',
                        },
                      ]}
                    >
                      <Text style={[styles.choiceText, { color: answers[s.id] === v ? colors.bgPrimary : colors.textPrimary }]}>
                        {v === 'pro' ? 'Stimme zu' : v === 'contra' ? 'Lehne ab' : 'Neutral'}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}

            <Pressable
              onPress={() => setDone(true)}
              disabled={!allAnswered}
              style={[
                styles.cta,
                { backgroundColor: allAnswered ? colors.textPrimary : colors.borderSecondary },
              ]}
            >
              <Text style={[styles.ctaText, { color: colors.bgPrimary }]}>Auswertung anzeigen</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={[styles.lead, { color: colors.textSecondary }]}>
              Übereinstimmung mit den größten Akteuren bei diesen fünf konkreten Vorhaben:
            </Text>
            {overlap().map((o) => (
              <View key={o.actor} style={[styles.resultRow, { backgroundColor: colors.bgSecondary }]}>
                <View style={styles.resultLeft}>
                  <Text style={[styles.resultActor, { color: colors.textPrimary }]}>{o.actor}</Text>
                  <View style={[styles.bar, { backgroundColor: colors.bgPrimary }]}>
                    <View style={[styles.barFill, { width: `${o.pct}%`, backgroundColor: colors.textInfo }]} />
                  </View>
                </View>
                <Text style={[styles.resultPct, { color: colors.textPrimary }]}>{o.pct}%</Text>
              </View>
            ))}
            <Text style={[styles.disclaimer, { color: colors.textTertiary, backgroundColor: colors.bgSecondary }]}>
              Diese Auswertung ist keine Wahlempfehlung. Sie zeigt nur, wo deine Position bei einem konkreten kleinen
              Ausschnitt mit dem dokumentierten Verhalten der Akteure übereinstimmt.
            </Text>
            <Pressable
              onPress={() => { setDone(false); setAnswers({}); }}
              style={[styles.resetBtn, { borderColor: colors.borderSecondary }]}
            >
              <Text style={[styles.resetText, { color: colors.textPrimary }]}>Nochmal von vorn</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  lead: { fontSize: 14, lineHeight: 21, marginBottom: 22 },
  card: { padding: 16, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, marginBottom: 12 },
  tag: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 8 },
  thesis: { fontSize: 16, fontWeight: '500', lineHeight: 22, letterSpacing: -0.2, marginBottom: 14 },
  choices: { flexDirection: 'row', gap: 6 },
  choice: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  choiceText: { fontSize: 12.5, fontWeight: '500' },
  cta: { marginTop: 16, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  ctaText: { fontSize: 14, fontWeight: '500' },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 10, marginBottom: 8 },
  resultLeft: { flex: 1, gap: 6 },
  resultActor: { fontSize: 14, fontWeight: '500' },
  bar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%' },
  resultPct: { fontSize: 16, fontWeight: '500', minWidth: 50, textAlign: 'right', letterSpacing: -0.3 },
  disclaimer: { fontSize: 12, lineHeight: 18, padding: 14, borderRadius: 10, marginTop: 16, fontStyle: 'italic' },
  resetBtn: { marginTop: 16, paddingVertical: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  resetText: { fontSize: 13, fontWeight: '500' },
});
