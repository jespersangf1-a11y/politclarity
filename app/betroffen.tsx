import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';

export default function BetroffenScreen() {
  const { colors } = useTheme();
  const [income, setIncome] = useState('');
  const [household, setHousehold] = useState('1');
  const [hausbesitz, setHausbesitz] = useState<'ja' | 'nein' | ''>('');
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(() => {
    const inc = parseFloat(income.replace(',', '.')) || 0;
    const hh = parseInt(household) || 1;
    const buergergeldRegel = 563 + (hh - 1) * 506;
    const eligible = inc < buergergeldRegel * 1.2 && inc > 0;
    return {
      buergergeld: { betroffen: eligible || inc === 0, betrag: buergergeldRegel },
      heizungsgesetz: { betroffen: hausbesitz === 'ja' },
      lieferkette: { betroffen: false },
    };
  }, [income, household, hausbesitz]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Bist du betroffen?" subtitle="Konkrete Auswirkungen aktueller Vorhaben" />

        <Text style={[styles.lead, { color: colors.textSecondary }]}>
          Beantworte ein paar einfache Fragen. Wir zeigen dir, welche aktuellen Politik-Vorhaben dich konkret
          betreffen – mit der jeweiligen Auswirkung. Die Daten bleiben lokal auf deinem Gerät.
        </Text>

        <Text style={[styles.label, { color: colors.textTertiary }]}>HAUSHALTS-EINKOMMEN PRO MONAT (€)</Text>
        <View style={[styles.inputWrap, { backgroundColor: colors.bgSecondary, borderColor: colors.borderSecondary }]}>
          <TextInput
            value={income}
            onChangeText={setIncome}
            placeholder="z.B. 2400"
            placeholderTextColor={colors.textTertiary}
            keyboardType="numeric"
            style={[styles.input, { color: colors.textPrimary }]}
          />
        </View>

        <Text style={[styles.label, { color: colors.textTertiary }]}>PERSONEN IM HAUSHALT</Text>
        <View style={styles.choices}>
          {['1', '2', '3', '4', '5+'].map((n) => (
            <Pressable
              key={n}
              onPress={() => setHousehold(n)}
              style={[
                styles.choice,
                { borderColor: colors.borderSecondary, backgroundColor: household === n ? colors.textPrimary : 'transparent' },
              ]}
            >
              <Text style={[styles.choiceText, { color: household === n ? colors.bgPrimary : colors.textPrimary }]}>{n}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.textTertiary }]}>EIGENTÜMER VON IMMOBILIE</Text>
        <View style={styles.choices}>
          {(['ja', 'nein'] as const).map((v) => (
            <Pressable
              key={v}
              onPress={() => setHausbesitz(v)}
              style={[
                styles.choice,
                { borderColor: colors.borderSecondary, backgroundColor: hausbesitz === v ? colors.textPrimary : 'transparent' },
              ]}
            >
              <Text style={[styles.choiceText, { color: hausbesitz === v ? colors.bgPrimary : colors.textPrimary }]}>{v[0].toUpperCase() + v.slice(1)}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => setCalculated(true)}
          style={[styles.cta, { backgroundColor: colors.textPrimary }]}
        >
          <Text style={[styles.ctaText, { color: colors.bgPrimary }]}>Auswirkung berechnen</Text>
        </Pressable>

        {calculated ? (
          <View style={styles.results}>
            <Text style={[styles.resultsLabel, { color: colors.textTertiary }]}>FÜR DICH RELEVANT</Text>

            <ResultCard
              relevant={result.buergergeld.betroffen}
              title="Bürgergeld-Reform"
              detail={
                result.buergergeld.betroffen
                  ? `Dein Haushalt liegt im Schwellenbereich. Der neue Regelsatz für ${household} Person(en) wäre ca. ${result.buergergeld.betrag} €/Monat. Verschärfte Sanktionsregeln treten am 1.7. in Kraft.`
                  : 'Aufgrund deines Einkommens nicht direkt betroffen.'
              }
            />
            <ResultCard
              relevant={result.heizungsgesetz.betroffen}
              title="Heizungsgesetz-Novelle"
              detail={
                result.heizungsgesetz.betroffen
                  ? 'Als Eigentümer:in bist du direkt betroffen. Übergangsfristen für Bestandsbauten werden voraussichtlich verlängert. Förderwege werden vereinfacht.'
                  : 'Als Mieter:in nur indirekt betroffen (über Kalt-/Warmmiete).'
              }
            />
            <ResultCard
              relevant={result.lieferkette.betroffen}
              title="EU-Lieferkettengesetz"
              detail="Betrifft v.a. Unternehmen ab definierter Größe. Privat: indirekt über Lebensmittel- und Textilpreise."
            />

            <Text style={[styles.disclaimer, { color: colors.textTertiary, backgroundColor: colors.bgSecondary }]}>
              Diese Berechnung ist eine grobe Orientierung, kein Rechtsrat. Für verbindliche Auskünfte wende dich
              an die zuständige Behörde oder Beratungsstelle.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function ResultCard({ relevant, title, detail }: { relevant: boolean; title: string; detail: string }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        resultStyles.card,
        { backgroundColor: relevant ? colors.bgInfo : colors.bgSecondary, borderColor: relevant ? colors.textInfo : colors.borderTertiary },
      ]}
    >
      <View style={resultStyles.header}>
        <View
          style={[resultStyles.dot, { backgroundColor: relevant ? colors.textInfo : colors.borderSecondary }]}
        />
        <Text style={[resultStyles.tag, { color: relevant ? colors.textInfo : colors.textTertiary }]}>
          {relevant ? 'BETRIFFT DICH' : 'EHER NICHT BETROFFEN'}
        </Text>
      </View>
      <Text style={[resultStyles.title, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[resultStyles.detail, { color: colors.textSecondary }]}>{detail}</Text>
    </View>
  );
}

const resultStyles = StyleSheet.create({
  card: { padding: 14, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, marginBottom: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  tag: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4 },
  title: { fontSize: 14, fontWeight: '500', marginBottom: 6 },
  detail: { fontSize: 13, lineHeight: 19 },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  lead: { fontSize: 14, lineHeight: 21, marginBottom: 24 },
  label: { fontSize: 11, fontWeight: '500', letterSpacing: 0.4, marginTop: 16, marginBottom: 8 },
  inputWrap: { borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14 },
  input: { paddingVertical: 12, fontSize: 15 },
  choices: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  choice: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, minWidth: 50, alignItems: 'center' },
  choiceText: { fontSize: 13.5, fontWeight: '500' },
  cta: { marginTop: 28, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  ctaText: { fontSize: 14, fontWeight: '500' },
  results: { marginTop: 28 },
  resultsLabel: { fontSize: 11, fontWeight: '500', letterSpacing: 0.4, marginBottom: 12 },
  disclaimer: { fontSize: 12, lineHeight: 18, padding: 14, borderRadius: 10, marginTop: 8, fontStyle: 'italic' },
});
