import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Icon } from '@/components/Icon';

interface Petition {
  id: string;
  title: string;
  initiator: string;
  signatures: number;
  goal: number;
  topicId?: string;
  deadline: string;
  url?: string;
}

const PETITIONS: Petition[] = [
  { id: 'p1', title: 'Bürgergeld-Sanktionen aussetzen, bis BVerfG entschieden hat', initiator: 'Paritätischer Wohlfahrtsverband', signatures: 47823, goal: 50000, topicId: 'buergergeld', deadline: '15. Mai 2026', url: 'https://epetitionen.bundestag.de' },
  { id: 'p2', title: 'GEG-Novelle: Klimaziele nicht aufweichen', initiator: 'Bürger:innen-Initiative', signatures: 12450, goal: 25000, topicId: 'heizungsgesetz', deadline: '30. Mai 2026', url: 'https://epetitionen.bundestag.de' },
  { id: 'p3', title: 'EU-Lieferkettengesetz: Schwellenwerte beibehalten', initiator: 'Forum Fairer Handel', signatures: 89234, goal: 100000, topicId: 'eu-lieferkette', deadline: '8. Mai 2026', url: 'https://epetitionen.bundestag.de' },
  { id: 'p4', title: 'AfD-Verbotsverfahren: jetzt einleiten', initiator: 'Bürger:innen-Initiative', signatures: 156789, goal: 200000, topicId: 'afd-verbot', deadline: '7. Mai 2026', url: 'https://epetitionen.bundestag.de' },
  { id: 'p5', title: 'Klimaanpassung: Konkrete Maßnahmen für Kommunen', initiator: 'Deutscher Städtetag', signatures: 34567, goal: 50000, topicId: 'klimaurteil', deadline: '22. Juni 2026', url: 'https://epetitionen.bundestag.de' },
];

export default function PetitionsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Petitionen" subtitle="Aktive Bundestags-Petitionen, verknüpft mit Themen" />

        {PETITIONS.map((p) => {
          const pct = Math.min(100, Math.round((p.signatures / p.goal) * 100));
          return (
            <View key={p.id} style={[styles.card, { borderColor: colors.borderTertiary }]}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>{p.title}</Text>
              <Text style={[styles.initiator, { color: colors.textTertiary }]}>{p.initiator} · Frist {p.deadline}</Text>

              <View style={[styles.barTrack, { backgroundColor: colors.bgSecondary }]}>
                <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: colors.textInfo }]} />
              </View>
              <View style={styles.barLabels}>
                <Text style={[styles.barText, { color: colors.textPrimary }]}>{p.signatures.toLocaleString('de-DE')} Stimmen</Text>
                <Text style={[styles.barText, { color: colors.textTertiary }]}>Ziel: {p.goal.toLocaleString('de-DE')} ({pct}%)</Text>
              </View>

              <View style={[styles.actions, { borderTopColor: colors.borderTertiary }]}>
                {p.topicId ? (
                  <Pressable onPress={() => router.push(`/topic/${p.topicId}`)}>
                    <Text style={[styles.link, { color: colors.textInfo }]}>Thema öffnen ›</Text>
                  </Pressable>
                ) : <View />}
                <Pressable onPress={() => p.url && Linking.openURL(p.url).catch(() => {})}>
                  <Text style={[styles.link, { color: colors.textInfo, fontWeight: '500' }]}>Unterzeichnen ↗</Text>
                </Pressable>
              </View>
            </View>
          );
        })}

        <View style={[styles.disclaimer, { backgroundColor: colors.bgSecondary }]}>
          <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
            Daten aus dem Petitionsausschuss des Bundestags. POLITclarity verlinkt nur, sammelt keine Unterschriften.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  card: { padding: 16, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, marginBottom: 12 },
  title: { fontSize: 15, fontWeight: '500', lineHeight: 21, letterSpacing: -0.2, marginBottom: 6 },
  initiator: { fontSize: 11.5, marginBottom: 14, letterSpacing: 0.2 },
  barTrack: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  barFill: { height: '100%', borderRadius: 4 },
  barLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  barText: { fontSize: 12 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth },
  link: { fontSize: 13 },
  disclaimer: { padding: 14, borderRadius: 10, marginTop: 12 },
  disclaimerText: { fontSize: 12, lineHeight: 18, fontStyle: 'italic' },
});
