import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { topics } from '@/data/topics';
import { actors } from '@/data/actors';
import { Icon } from '@/components/Icon';
import { useSettingsStore } from '@/store/settingsStore';

export default function SucheScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const searchHistory = useSettingsStore((s) => s.searchHistory);
  const pushSearch = useSettingsStore((s) => s.pushSearch);
  const clearSearchHistory = useSettingsStore((s) => s.clearSearchHistory);

  const q = query.trim().toLowerCase();
  const tHits = useMemo(
    () =>
      Object.values(topics).filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.juris.toLowerCase().includes(q) ||
          t.statusSentence.toLowerCase().includes(q)
      ),
    [q]
  );
  const aHits = useMemo(
    () =>
      Object.values(actors).filter(
        (a) => a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)
      ),
    [q]
  );

  useEffect(() => {
    if (!q || q.length < 2) return;
    const t = setTimeout(() => pushSearch(query), 1200);
    return () => clearTimeout(t);
  }, [q, query, pushSearch]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Suche</Text>
            <Text style={[styles.sub, { color: colors.textTertiary }]}>Themen, Akteure, Stichworte</Text>
          </View>
        </View>

        <View
          style={[
            styles.inputWrap,
            { backgroundColor: colors.bgSecondary, borderColor: colors.borderSecondary },
          ]}
        >
          <Icon name="search" color={colors.textTertiary} size={16} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="z.B. Bürgergeld, BVerfG, Mindestlohn …"
            placeholderTextColor={colors.textTertiary}
            style={[styles.input, { color: colors.textPrimary }]}
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Suche nach Themen und Akteuren"
            accessibilityRole="search"
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Löschen">
              <Text style={[styles.clear, { color: colors.textTertiary }]}>×</Text>
            </Pressable>
          ) : null}
        </View>

        {!q && searchHistory.length > 0 && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>ZULETZT GESUCHT</Text>
              <Pressable onPress={clearSearchHistory} hitSlop={8}>
                <Text style={[styles.clearLink, { color: colors.textTertiary }]}>Leeren</Text>
              </Pressable>
            </View>
            <View style={styles.historyChips}>
              {searchHistory.map((h, i) => (
                <Pressable
                  key={i}
                  onPress={() => setQuery(h)}
                  style={({ pressed }) => [
                    styles.histChip,
                    {
                      backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                      borderColor: colors.borderSecondary,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Erneut suchen nach ${h}`}
                >
                  <Icon name="search" color={colors.textTertiary} size={11} />
                  <Text style={[styles.histText, { color: colors.textPrimary }]}>{h}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {!q && (
          <View>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>HÄUFIG GESUCHT</Text>
            <ResultRow onPress={() => router.push('/topic/buergergeld')} title="Bürgergeld-Reform" sub="Bundesrat berät" />
            <ResultRow onPress={() => router.push('/topic/klimaurteil')} title="Klimaurteil BVerfG" sub="Frist Q3 2026" />
            <ResultRow onPress={() => router.push('/actor/spd')} title="SPD" sub="Regierungspartei · Bund" />
            <ResultRow onPress={() => router.push('/actor/bverfg')} title="BVerfG" sub="Bundesverfassungsgericht" />
          </View>
        )}

        {q && tHits.length > 0 && (
          <View>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>THEMEN ({tHits.length})</Text>
            {tHits.map((t) => (
              <ResultRow key={t.id} onPress={() => router.push(`/topic/${t.id}`)} title={t.title} sub={t.juris} />
            ))}
          </View>
        )}

        {q && aHits.length > 0 && (
          <View>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>AKTEURE ({aHits.length})</Text>
            {aHits.map((a) => (
              <ResultRow key={a.id} onPress={() => router.push(`/actor/${a.id}`)} title={a.name} sub={a.role} />
            ))}
          </View>
        )}

        {q && tHits.length === 0 && aHits.length === 0 && (
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Keine Treffer</Text>
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>Für „{query}" wurde nichts gefunden.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ResultRow({ title, sub, onPress }: { title: string; sub: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${sub}`}
      style={({ pressed }) => [
        styles.resultRow,
        { backgroundColor: pressed ? colors.bgSecondary : 'transparent', borderBottomColor: colors.borderTertiary },
      ]}
    >
      <Text style={[styles.resultTitle, { color: colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.resultSub, { color: colors.textSecondary }]}>{sub}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  header: { marginBottom: 22 },
  title: { fontSize: 22, fontWeight: '500', letterSpacing: -0.5, lineHeight: 26 },
  sub: { fontSize: 12, marginTop: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 24,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 14 },
  clear: { fontSize: 22, lineHeight: 22, paddingHorizontal: 4 },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  sectionTag: { fontSize: 11, fontWeight: '500', marginTop: 8, marginBottom: 10, letterSpacing: 0.4 },
  clearLink: { fontSize: 11 },
  historyChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  histChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  histText: { fontSize: 12, fontWeight: '500' },
  resultRow: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginHorizontal: -8,
    borderRadius: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  resultTitle: { fontSize: 13, fontWeight: '500', marginBottom: 4 },
  resultSub: { fontSize: 12, lineHeight: 17 },
  empty: { paddingVertical: 60, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '500', marginBottom: 8 },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 19, paddingHorizontal: 30 },
});
