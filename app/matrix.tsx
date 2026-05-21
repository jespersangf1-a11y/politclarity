import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';

const PARTIES = ['SPD', 'CDU', 'Grüne', 'FDP', 'Linke', 'AfD'];

// Mock-Daten: Übereinstimmung in % der letzten 50 namentlichen Abstimmungen
const MATRIX: Record<string, Record<string, number>> = {
  SPD:    { SPD: 100, CDU: 38, 'Grüne': 78, FDP: 52, Linke: 64, AfD: 18 },
  CDU:    { SPD: 38, CDU: 100, 'Grüne': 24, FDP: 71, Linke: 12, AfD: 32 },
  'Grüne': { SPD: 78, CDU: 24, 'Grüne': 100, FDP: 41, Linke: 73, AfD: 9 },
  FDP:    { SPD: 52, CDU: 71, 'Grüne': 41, FDP: 100, Linke: 18, AfD: 28 },
  Linke:  { SPD: 64, CDU: 12, 'Grüne': 73, FDP: 18, Linke: 100, AfD: 11 },
  AfD:    { SPD: 18, CDU: 32, 'Grüne': 9, FDP: 28, Linke: 11, AfD: 100 },
};

function colorForPct(pct: number, accent: string, neutral: string, contrast: string) {
  // sehr einfache Mapping: <30 contrast (rot), 30-60 neutral, >60 accent (blau)
  if (pct >= 80) return accent;
  if (pct >= 50) return accent + '80'; // 50% transparency
  if (pct >= 25) return neutral;
  return contrast;
}

export default function MatrixScreen() {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Wer stimmt mit wem?" subtitle="Übereinstimmung in den letzten 50 namentlichen Abstimmungen" />

        <Text style={[styles.lead, { color: colors.textSecondary }]}>
          Hellblau = hohe Übereinstimmung. Grau = mittel. Rot = klare Gegnerschaft. Diagonale = 100%
          (jede Partei mit sich selbst).
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.matrix}>
            <View style={styles.row}>
              <View style={[styles.cell, styles.headerCell]} />
              {PARTIES.map((p) => (
                <View key={p} style={[styles.cell, styles.headerCell]}>
                  <Text style={[styles.headerText, { color: colors.textTertiary }]}>{p}</Text>
                </View>
              ))}
            </View>
            {PARTIES.map((rowParty) => (
              <View key={rowParty} style={styles.row}>
                <View style={[styles.cell, styles.headerCell, { alignItems: 'flex-start' }]}>
                  <Text style={[styles.headerText, { color: colors.textPrimary, fontWeight: '500' }]}>{rowParty}</Text>
                </View>
                {PARTIES.map((colParty) => {
                  const pct = MATRIX[rowParty]?.[colParty] ?? 0;
                  const isDiag = rowParty === colParty;
                  const bg = isDiag
                    ? colors.bgSecondary
                    : pct >= 70
                    ? colors.textInfo
                    : pct >= 50
                    ? colors.bgInfo
                    : pct >= 30
                    ? colors.bgSecondary
                    : colors.coral50;
                  const fg = pct >= 70 ? colors.bgPrimary : pct >= 50 ? colors.textInfo : pct < 30 ? colors.coral600 : colors.textSecondary;
                  return (
                    <View key={colParty} style={[styles.cell, { backgroundColor: bg }]}>
                      <Text style={[styles.cellText, { color: fg }]}>{isDiag ? '–' : `${pct}`}</Text>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>

        <View style={[styles.legend, { backgroundColor: colors.bgSecondary }]}>
          <Text style={[styles.legendTitle, { color: colors.textTertiary }]}>WIE LESEN</Text>
          <Text style={[styles.legendItem, { color: colors.textSecondary }]}>
            Werte zeigen, in wie viel Prozent der namentlichen Abstimmungen zwei Parteien gleich votiert haben.
            Eine SPD-Grünen-Übereinstimmung von 78% heißt: in 39 von 50 Fällen identisch.
          </Text>
          <Text style={[styles.legendItem, { color: colors.textSecondary }]}>
            Niedrige Werte mit der AfD spiegeln die Brandmauer wider; hohe Werte zwischen Koalitionspartnern
            sind koalitionslogisch erwartbar. Spannender sind die Mittelwerte.
          </Text>
        </View>

        <Text style={[styles.disclaimer, { color: colors.textTertiary }]}>
          Demo-Daten. Echte Pipeline würde namentliche Abstimmungen aus Plenarprotokollen über die letzten 50 Roll-Calls aggregieren.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const CELL_SIZE = 50;
const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  lead: { fontSize: 14, lineHeight: 21, marginBottom: 18 },
  matrix: { },
  row: { flexDirection: 'row' },
  cell: { width: CELL_SIZE, height: CELL_SIZE, alignItems: 'center', justifyContent: 'center', margin: 1, borderRadius: 4 },
  headerCell: { backgroundColor: 'transparent' },
  headerText: { fontSize: 11, letterSpacing: 0.2 },
  cellText: { fontSize: 12, fontWeight: '500' },
  legend: { padding: 14, borderRadius: 10, marginTop: 18 },
  legendTitle: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 8 },
  legendItem: { fontSize: 12.5, lineHeight: 18, marginBottom: 8 },
  disclaimer: { fontSize: 11, marginTop: 16, fontStyle: 'italic', letterSpacing: 0.1 },
});
