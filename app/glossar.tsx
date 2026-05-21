import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { glossar } from '@/data/glossar';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Icon } from '@/components/Icon';

const CATEGORY_LABEL: Record<string, string> = {
  verfahren: 'Verfahren',
  institution: 'Institution',
  begriff: 'Begriff',
  recht: 'Recht',
};

export default function GlossarScreen() {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      [...glossar]
        .sort((a, b) => a.term.localeCompare(b.term))
        .filter((e) => !q || e.term.toLowerCase().includes(q) || e.definition.toLowerCase().includes(q)),
    [q]
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Glossar" subtitle="Begriffe aus Politik, Recht und Verfahren" />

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
            placeholder="z.B. Vermittlungsausschuss, Trilog …"
            placeholderTextColor={colors.textTertiary}
            style={[styles.input, { color: colors.textPrimary }]}
            autoCorrect={false}
          />
        </View>

        {filtered.map((e, i) => {
          const isOpen = openIdx === i;
          return (
            <Pressable
              key={e.term}
              onPress={() => setOpenIdx(isOpen ? null : i)}
              style={({ pressed }) => [
                styles.row,
                {
                  backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                  borderBottomColor: colors.borderTertiary,
                },
              ]}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              accessibilityLabel={`${e.term} – ${isOpen ? 'einklappen' : 'aufklappen'}`}
            >
              <View style={styles.termRow}>
                <Text style={[styles.term, { color: colors.textPrimary }]}>{e.term}</Text>
                {e.category ? (
                  <View style={[styles.catBadge, { backgroundColor: colors.bgSecondary }]}>
                    <Text style={[styles.catText, { color: colors.textTertiary }]}>{CATEGORY_LABEL[e.category]}</Text>
                  </View>
                ) : null}
              </View>
              {isOpen ? (
                <View style={styles.body}>
                  <Text style={[styles.definition, { color: colors.textSecondary }]}>{e.definition}</Text>
                  {e.related && e.related.length > 0 ? (
                    <View style={styles.related}>
                      <Text style={[styles.relatedLabel, { color: colors.textTertiary }]}>SIEHE AUCH</Text>
                      <Text style={[styles.relatedText, { color: colors.textPrimary }]}>{e.related.join(' · ')}</Text>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </Pressable>
          );
        })}

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>Kein Begriff gefunden für „{query}".</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 18,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 14 },
  row: { paddingVertical: 14, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  termRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  term: { fontSize: 15, fontWeight: '500', flex: 1 },
  catBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 4 },
  catText: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4 },
  body: { marginTop: 10 },
  definition: { fontSize: 13.5, lineHeight: 20 },
  related: { marginTop: 12 },
  relatedLabel: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 4 },
  relatedText: { fontSize: 12, lineHeight: 17 },
  empty: { paddingVertical: 60, alignItems: 'center' },
  emptyText: { fontSize: 13, textAlign: 'center' },
});
