import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { laendervergleiche } from '@/data/laendervergleich';

export default function LaendervergleichScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [topicIdx, setTopicIdx] = useState(0);
  const cmp = laendervergleiche[topicIdx];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Andere-Länder-Vergleich" subtitle="Wie regeln das andere?" />

        <View style={styles.tabs}>
          {laendervergleiche.map((c, i) => {
            const active = i === topicIdx;
            return (
              <Pressable
                key={i}
                onPress={() => setTopicIdx(i)}
                style={({ pressed }) => [
                  styles.tab,
                  {
                    backgroundColor: active ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
                    borderColor: active ? colors.textPrimary : colors.borderTertiary,
                  },
                ]}
              >
                <Text style={[styles.tabText, { color: active ? colors.bgPrimary : colors.textPrimary }]}>{c.topic}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.q, { color: colors.textPrimary }]}>{cmp.question}</Text>

        <View style={styles.list}>
          {cmp.laender.map((l, i) => (
            <View
              key={l.code}
              style={[
                styles.row,
                { backgroundColor: colors.bgSecondary, borderColor: i === 0 ? colors.borderInfo : colors.borderTertiary, borderWidth: i === 0 ? 1.2 : StyleSheet.hairlineWidth },
              ]}
            >
              <Text style={[styles.flag, { color: colors.textPrimary, backgroundColor: colors.bgTertiary }]}>{l.flag}</Text>
              <View style={{ flex: 1 }}>
                <View style={styles.rowHead}>
                  <Text style={[styles.country, { color: colors.textPrimary }]}>{l.name}</Text>
                  <Text style={[styles.value, { color: colors.textInfo }]}>{l.value}</Text>
                </View>
                <Text style={[styles.detail, { color: colors.textSecondary }]}>{l.detail}</Text>
                <Text style={[styles.source, { color: colors.textTertiary }]}>Quelle: {l.source}</Text>
              </View>
            </View>
          ))}
        </View>

        {cmp.topicId ? (
          <Pressable
            onPress={() => router.push(`/topic/${cmp.topicId}`)}
            style={({ pressed }) => [
              styles.linkBtn,
              { backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary, borderColor: colors.borderTertiary },
            ]}
          >
            <Text style={[styles.linkText, { color: colors.textPrimary }]}>Zur deutschen Debatte: {cmp.topic} ›</Text>
          </Pressable>
        ) : null}

        <Text style={[styles.foot, { color: colors.textTertiary }]}>
          Stand: 04/2026. Werte sind keine 1:1-Vergleiche – Sozialsysteme und Rechtskontexte unterscheiden sich erheblich.
          Die Daten dienen als Orientierung, nicht als Bewertung.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 18, flexWrap: 'wrap' },
  tab: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1 },
  tabText: { fontSize: 12, fontWeight: '500' },
  q: { fontSize: 18, fontWeight: '500', lineHeight: 24, marginBottom: 16, letterSpacing: -0.3 },
  list: { gap: 10, marginBottom: 18 },
  row: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 10 },
  flag: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, alignSelf: 'flex-start', overflow: 'hidden' },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 },
  country: { fontSize: 13, fontWeight: '500' },
  value: { fontSize: 13, fontWeight: '500' },
  detail: { fontSize: 12, lineHeight: 17, marginBottom: 4 },
  source: { fontSize: 10.5, letterSpacing: 0.2, fontStyle: 'italic' },
  linkBtn: { padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 14 },
  linkText: { fontSize: 13, fontWeight: '500' },
  foot: { fontSize: 11, lineHeight: 16, fontStyle: 'italic', marginTop: 6 },
});
