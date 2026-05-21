import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { erklaerstuecke } from '@/data/erklaerstuecke';

export default function ErklaerListScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Politikbildung in 2 Minuten" subtitle="Wie politische Verfahren wirklich ablaufen" />

        {erklaerstuecke.map((e) => (
          <Pressable
            key={e.id}
            onPress={() => router.push(`/erklaer/${e.id}`)}
            style={({ pressed }) => [
              styles.card,
              { backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary, borderColor: colors.borderTertiary },
            ]}
          >
            <Text style={[styles.duration, { color: colors.textInfo }]}>{e.duration.toUpperCase()}</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{e.title}</Text>
            <Text style={[styles.steps, { color: colors.textSecondary }]}>{e.steps.length} Schritte · {e.category}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  card: { padding: 16, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, marginBottom: 10 },
  duration: { fontSize: 11, fontWeight: '500', letterSpacing: 0.6, marginBottom: 6 },
  title: { fontSize: 17, fontWeight: '500', letterSpacing: -0.3, lineHeight: 22, marginBottom: 4 },
  steps: { fontSize: 12, letterSpacing: 0.2 },
});
