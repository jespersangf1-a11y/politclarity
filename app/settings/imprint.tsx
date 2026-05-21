import React from 'react';
import { Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';

export default function ImprintScreen() {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Impressum" />
        <Text style={[styles.tag, { color: colors.textTertiary }]}>ANBIETER</Text>
        <Text style={[styles.body, { color: colors.textPrimary }]}>POLITclarity GmbH (in Gründung)</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>—{"\n"}Berlin{"\n"}Deutschland</Text>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>KONTAKT</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>kontakt@politclarity.example</Text>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>VERANTWORTLICH I.S.D. § 18 ABS. 2 MSTV</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>—</Text>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>HAFTUNGSAUSSCHLUSS</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Die App stellt automatisch aggregierte Informationen aus offiziellen Quellen bereit. Trotz
          sorgfältiger Pipeline und Quellenkonsens-Regeln können Fehler auftreten. Verbindliche
          Auskünfte gibt nur die jeweilige Originalquelle.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  tag: { fontSize: 11, fontWeight: '500', marginTop: 24, marginBottom: 10, letterSpacing: 0.4 },
  body: { fontSize: 14, lineHeight: 21, marginBottom: 4 },
});
