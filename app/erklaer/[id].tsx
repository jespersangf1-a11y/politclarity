import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { erklaerstuecke } from '@/data/erklaerstuecke';

export default function ErklaerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const e = erklaerstuecke.find((x) => x.id === (id || ''));

  if (!e) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
        <Text style={{ padding: 20, color: colors.textPrimary }}>Erklärstück nicht gefunden.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title={e.title} subtitle={`${e.duration} · ${e.steps.length} Schritte`} />

        {e.steps.map((s, i) => (
          <View key={i} style={[styles.stepCard, { borderColor: colors.borderTertiary }]}>
            <View style={[styles.numCircle, { backgroundColor: colors.bgInfo }]}>
              <Text style={[styles.num, { color: colors.textInfo }]}>{i + 1}</Text>
            </View>
            <Text style={[styles.headline, { color: colors.textPrimary }]}>{s.headline}</Text>
            <Text style={[styles.text, { color: colors.textSecondary }]}>{s.text}</Text>
          </View>
        ))}

        {e.related && e.related.length > 0 ? (
          <View style={[styles.related, { backgroundColor: colors.bgSecondary }]}>
            <Text style={[styles.relatedLabel, { color: colors.textTertiary }]}>SIEHE AUCH IM GLOSSAR</Text>
            <Text style={[styles.relatedText, { color: colors.textPrimary }]}>{e.related.join(' · ')}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  stepCard: { padding: 16, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, marginBottom: 10 },
  numCircle: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  num: { fontSize: 13, fontWeight: '500' },
  headline: { fontSize: 16, fontWeight: '500', letterSpacing: -0.2, marginBottom: 6 },
  text: { fontSize: 14, lineHeight: 21 },
  related: { padding: 14, borderRadius: 10, marginTop: 14 },
  relatedLabel: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 6 },
  relatedText: { fontSize: 13, lineHeight: 18 },
});
