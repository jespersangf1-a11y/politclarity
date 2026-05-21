import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Avatar } from '@/components/Avatar';
import { politicians } from '@/data/politicians';

export default function PoliticiansScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [partyFilter, setPartyFilter] = useState<string>('alle');

  const allPoliticians = useMemo(() => Object.values(politicians), []);
  const parties = useMemo(() => {
    const set = new Set<string>();
    allPoliticians.forEach((p) => p.partyLabel && set.add(p.partyLabel));
    return Array.from(set);
  }, [allPoliticians]);

  const filtered = useMemo(() => {
    return allPoliticians.filter((p) => {
      if (partyFilter !== 'alle' && p.partyLabel !== partyFilter) return false;
      if (!q.trim()) return true;
      const needle = q.toLowerCase();
      return (
        p.name.toLowerCase().includes(needle) ||
        p.fullName.toLowerCase().includes(needle) ||
        (p.constituency || '').toLowerCase().includes(needle) ||
        p.schwerpunkte.some((s) => s.toLowerCase().includes(needle))
      );
    });
  }, [allPoliticians, q, partyFilter]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Politiker:innen" subtitle="Steckbriefe, Positionen, Abstimmungsverhalten" />

        <View style={[styles.searchWrap, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Name, Wahlkreis oder Schwerpunkt suchen…"
            placeholderTextColor={colors.textTertiary}
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
        </View>

        <View style={styles.tabs}>
          <FilterChip label="Alle" active={partyFilter === 'alle'} onPress={() => setPartyFilter('alle')} />
          {parties.map((p) => (
            <FilterChip key={p} label={p} active={partyFilter === p} onPress={() => setPartyFilter(p)} />
          ))}
        </View>

        <Text style={[styles.count, { color: colors.textTertiary }]}>{filtered.length} Profile</Text>

        <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
          {filtered.map((p, i) => (
            <Pressable
              key={p.id}
              onPress={() => router.push(`/politician/${p.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Profil von ${p.fullName} öffnen`}
              style={({ pressed }) => [
                styles.row,
                {
                  backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                  borderBottomColor: colors.borderTertiary,
                  borderBottomWidth: i < filtered.length - 1 ? StyleSheet.hairlineWidth : 0,
                },
              ]}
            >
              <Avatar initials={p.initials} tint={p.tint} size={48} />
              <View style={{ flex: 1 }}>
                <View style={styles.rowHead}>
                  <Text style={[styles.name, { color: colors.textPrimary }]}>{p.fullName}</Text>
                  {p.partyLabel ? <Text style={[styles.partyBadge, { color: colors.textInfo, backgroundColor: colors.bgInfo }]}>{p.partyLabel}</Text> : null}
                </View>
                <Text style={[styles.role, { color: colors.textTertiary }]} numberOfLines={1}>{p.role}</Text>
                <Text style={[styles.short, { color: colors.textSecondary }]} numberOfLines={2}>{p.shortDescription}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        {filtered.length === 0 ? (
          <View style={[styles.empty, { borderColor: colors.borderTertiary }]}>
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>Keine Treffer für deine Suche.</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        chipStyles.chip,
        {
          backgroundColor: active ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
          borderColor: active ? colors.textPrimary : colors.borderTertiary,
        },
      ]}
    >
      <Text style={[chipStyles.text, { color: active ? colors.bgPrimary : colors.textPrimary }]}>{label}</Text>
    </Pressable>
  );
}

const chipStyles = StyleSheet.create({
  chip: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1 },
  text: { fontSize: 12, fontWeight: '500' },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  searchWrap: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 4, marginBottom: 12 },
  searchInput: { fontSize: 13, paddingVertical: 10 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  count: { fontSize: 11, marginBottom: 10, letterSpacing: 0.2 },
  list: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, gap: 10 },
  name: { fontSize: 14, fontWeight: '500', flex: 1 },
  partyBadge: { fontSize: 10, fontWeight: '500', letterSpacing: 0.3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, overflow: 'hidden' },
  role: { fontSize: 11, marginBottom: 4, letterSpacing: 0.2 },
  short: { fontSize: 12, lineHeight: 17 },
  empty: { padding: 24, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, alignItems: 'center', marginTop: 12 },
  emptyText: { fontSize: 13 },
});
