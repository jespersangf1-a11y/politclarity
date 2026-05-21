import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { foerderungen, Foerderung } from '@/data/foerderungen';

const STATUS_LABELS: Record<Foerderung['status'], string> = {
  aktiv: 'Aktiv',
  beschlossen: 'Beschlossen',
  beantragt: 'In Beratung',
  auslaufend: 'Läuft aus',
};

export default function FoerderungenScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [filter, setFilter] = useState<'alle' | Foerderung['status']>('alle');

  const filtered = filter === 'alle' ? foerderungen : foerderungen.filter((f) => f.status === filter);

  const statusColor = (s: Foerderung['status']) => {
    switch (s) {
      case 'aktiv': return colors.teal600;
      case 'beschlossen': return colors.textInfo;
      case 'beantragt': return colors.amber600;
      case 'auslaufend': return colors.coral600;
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Förderungs-Tracker" subtitle="Wer bekommt wieviel Geld vom Staat" />

        <View style={styles.tabs}>
          {(['alle', 'aktiv', 'beschlossen', 'beantragt', 'auslaufend'] as const).map((k) => {
            const active = filter === k;
            return (
              <Pressable
                key={k}
                onPress={() => setFilter(k)}
                style={({ pressed }) => [
                  styles.tab,
                  {
                    backgroundColor: active ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
                    borderColor: active ? colors.textPrimary : colors.borderTertiary,
                  },
                ]}
              >
                <Text style={[styles.tabText, { color: active ? colors.bgPrimary : colors.textPrimary }]}>
                  {k === 'alle' ? 'Alle' : STATUS_LABELS[k]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.count, { color: colors.textTertiary }]}>{filtered.length} {filtered.length === 1 ? 'Förderung' : 'Förderungen'}</Text>

        {filtered.map((f) => (
          <View key={f.id} style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
            <View style={styles.cardHead}>
              <Text style={[styles.program, { color: colors.textTertiary }]}>{f.programLabel}</Text>
              <Text style={[styles.statusBadge, { color: statusColor(f.status), backgroundColor: colors.bgPrimary }]}>{STATUS_LABELS[f.status]}</Text>
            </View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{f.title}</Text>
            <View style={styles.amountRow}>
              <Text style={[styles.amount, { color: colors.textPrimary }]}>{f.amount}</Text>
              <Text style={[styles.beneficiary, { color: colors.textSecondary }]}>für {f.beneficiary}</Text>
            </View>
            <Text style={[styles.desc, { color: colors.textSecondary }]}>{f.description}</Text>
            <View style={styles.metaRow}>
              {f.startDate ? <Text style={[styles.meta, { color: colors.textTertiary }]}>Beginn: {f.startDate}</Text> : null}
              {f.endDate ? <Text style={[styles.meta, { color: colors.textTertiary }]}>Ende: {f.endDate}</Text> : null}
              <Text style={[styles.meta, { color: colors.textTertiary }]}>{f.source}</Text>
            </View>
            {f.topicId ? (
              <Pressable
                onPress={() => router.push(`/topic/${f.topicId}`)}
                style={({ pressed }) => [styles.linkBtn, { backgroundColor: pressed ? colors.bgTertiary : colors.bgPrimary, borderColor: colors.borderTertiary }]}
              >
                <Text style={[styles.linkText, { color: colors.textInfo }]}>Verwandtes Vorhaben öffnen ›</Text>
              </Pressable>
            ) : null}
          </View>
        ))}

        <Text style={[styles.foot, { color: colors.textTertiary }]}>
          Quelle: Förderdatenbank des Bundes, Pressemitteilungen der Ministerien, Bundesanzeiger.
          Beträge sind Plangrößen — Auszahlung kann abweichen.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  tab: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1 },
  tabText: { fontSize: 12, fontWeight: '500' },
  count: { fontSize: 11, marginBottom: 12, letterSpacing: 0.2 },
  card: { borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: StyleSheet.hairlineWidth },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  program: { fontSize: 11, fontWeight: '500', letterSpacing: 0.3 },
  statusBadge: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, overflow: 'hidden' },
  title: { fontSize: 15, fontWeight: '500', lineHeight: 20, marginBottom: 8 },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 8, flexWrap: 'wrap' },
  amount: { fontSize: 16, fontWeight: '500' },
  beneficiary: { fontSize: 12 },
  desc: { fontSize: 12.5, lineHeight: 18, marginBottom: 10 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 4 },
  meta: { fontSize: 10.5, letterSpacing: 0.2, fontStyle: 'italic' },
  linkBtn: { padding: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, marginTop: 8 },
  linkText: { fontSize: 12, fontWeight: '500' },
  foot: { fontSize: 11, lineHeight: 16, fontStyle: 'italic', marginTop: 12 },
});
