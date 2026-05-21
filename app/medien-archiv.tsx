import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Icon } from '@/components/Icon';
import { useMediaArchiveStore } from '@/store/mediaArchiveStore';
import type { MediaFormat } from '@/data/mediaAnalyses';

type FormatFilter = 'alle' | MediaFormat;

const FORMAT_LABEL: Record<FormatFilter, string> = {
  alle: 'Alle',
  talkshow: 'Talkshow',
  podcast: 'Podcast',
  artikel: 'Artikel',
  video: 'Video',
  rede: 'Rede',
  social: 'Social',
};

export default function MedienArchivScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const items = useMediaArchiveStore((s) => s.items);
  const [q, setQ] = useState('');
  const [fmt, setFmt] = useState<FormatFilter>('alle');
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    items.forEach((it) => it.userTags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (fmt !== 'alle' && it.format !== fmt) return false;
      if (tagFilter && !it.userTags.includes(tagFilter)) return false;
      if (!q.trim()) return true;
      const needle = q.toLowerCase();
      return (
        it.title.toLowerCase().includes(needle) ||
        it.source.toLowerCase().includes(needle) ||
        it.oneSentence.toLowerCase().includes(needle) ||
        (it.userNotes || '').toLowerCase().includes(needle) ||
        it.userTags.some((t) => t.toLowerCase().includes(needle))
      );
    });
  }, [items, q, fmt, tagFilter]);

  const formatCounts = useMemo(() => {
    const c: Record<MediaFormat, number> = { talkshow: 0, podcast: 0, artikel: 0, video: 0, rede: 0, social: 0 };
    items.forEach((it) => { c[it.format] = (c[it.format] || 0) + 1; });
    return c;
  }, [items]);

  const formatFilters: FormatFilter[] = ['alle', 'talkshow', 'podcast', 'artikel', 'video', 'rede', 'social'];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Mein Medien-Archiv" subtitle="Gespeicherte Analysen, durchsuchbar mit eigenen Notizen" />

        <Pressable
          onPress={() => router.push('/medien')}
          style={({ pressed }) => [
            styles.newBtn,
            { backgroundColor: pressed ? colors.bgTertiary : colors.textPrimary },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Neue Analyse starten"
        >
          <Icon name="plus" color={colors.bgPrimary} size={14} />
          <Text style={[styles.newBtnText, { color: colors.bgPrimary }]}>Neue Quelle einordnen</Text>
        </Pressable>

        {items.length === 0 ? (
          <View style={[styles.empty, { borderColor: colors.borderTertiary }]}>
            <Icon name="doc" color={colors.textTertiary} size={32} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Noch nichts im Archiv</Text>
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              Sobald du Podcasts, Talkshows oder Artikel analysieren lässt, landen sie hier — mit deinen eigenen
              Notizen und Tags.
            </Text>
          </View>
        ) : (
          <>
            <View style={[styles.searchWrap, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
              <Icon name="search" color={colors.textTertiary} size={14} />
              <TextInput
                value={q}
                onChangeText={setQ}
                placeholder="Titel, Quelle, Notiz, Tag suchen…"
                placeholderTextColor={colors.textTertiary}
                style={[styles.searchInput, { color: colors.textPrimary }]}
              />
            </View>

            <Text style={[styles.filterLabel, { color: colors.textTertiary }]}>FORMAT</Text>
            <View style={styles.chipRow}>
              {formatFilters.map((f) => {
                const active = fmt === f;
                const count = f === 'alle' ? items.length : (formatCounts[f] || 0);
                if (f !== 'alle' && count === 0) return null;
                return (
                  <Pressable
                    key={f}
                    onPress={() => setFmt(f)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={({ pressed }) => [
                      styles.chip,
                      {
                        backgroundColor: active ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
                        borderColor: active ? colors.textPrimary : colors.borderTertiary,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: active ? colors.bgPrimary : colors.textPrimary }]}>
                      {FORMAT_LABEL[f]} {count > 0 ? <Text style={{ opacity: 0.7 }}>· {count}</Text> : null}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {allTags.length > 0 ? (
              <>
                <Text style={[styles.filterLabel, { color: colors.textTertiary, marginTop: 12 }]}>TAGS</Text>
                <View style={styles.chipRow}>
                  <Pressable
                    onPress={() => setTagFilter(null)}
                    style={({ pressed }) => [
                      styles.chip,
                      {
                        backgroundColor: !tagFilter ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
                        borderColor: !tagFilter ? colors.textPrimary : colors.borderTertiary,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: !tagFilter ? colors.bgPrimary : colors.textPrimary }]}>Alle</Text>
                  </Pressable>
                  {allTags.map((t) => {
                    const active = tagFilter === t;
                    return (
                      <Pressable
                        key={t}
                        onPress={() => setTagFilter(active ? null : t)}
                        style={({ pressed }) => [
                          styles.chip,
                          {
                            backgroundColor: active ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
                            borderColor: active ? colors.textPrimary : colors.borderTertiary,
                          },
                        ]}
                      >
                        <Text style={[styles.chipText, { color: active ? colors.bgPrimary : colors.textPrimary }]}>{t}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}

            <Text style={[styles.count, { color: colors.textTertiary }]}>
              {filtered.length} {filtered.length === 1 ? 'Analyse' : 'Analysen'}
            </Text>

            {filtered.map((it) => {
              const depthLabel = it.depth === 'quick' ? 'Schnell' : it.depth === 'standard' ? 'Standard' : 'Deep';
              const empfColor =
                it.empfehlung === 'gut-recherchiert' ? colors.teal600 :
                it.empfehlung === 'hoertenswert' ? colors.textInfo :
                it.empfehlung === 'oberflaechlich' ? colors.amber600 :
                colors.coral600;
              const empfLabel: Record<typeof it.empfehlung, string> = {
                'gut-recherchiert': 'Gut recherchiert',
                'hoertenswert': 'Hörens-/Lesenswert',
                'oberflaechlich': 'Oberflächlich',
                'mit-vorsicht': 'Mit Vorsicht',
              };
              return (
                <Pressable
                  key={it.id}
                  onPress={() => router.push(`/medien-detail/${it.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={`Analyse ${it.title} öffnen`}
                  style={({ pressed }) => [
                    styles.card,
                    { backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary, borderColor: colors.borderTertiary },
                  ]}
                >
                  <View style={styles.cardHead}>
                    <Text style={[styles.format, { color: colors.textInfo, backgroundColor: colors.bgInfo }]}>{it.format.toUpperCase()}</Text>
                    <Text style={[styles.depthBadge, { color: colors.textTertiary }]}>{depthLabel}</Text>
                    <Text style={[styles.savedAt, { color: colors.textTertiary }]}>
                      {new Date(it.savedAt).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })}
                    </Text>
                  </View>
                  <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{it.title}</Text>
                  <Text style={[styles.cardSource, { color: colors.textTertiary }]}>{it.source} · {it.date}</Text>
                  <Text style={[styles.cardOne, { color: colors.textSecondary }]} numberOfLines={2}>{it.oneSentence}</Text>
                  <View style={styles.cardFooter}>
                    <Text style={[styles.empfBadge, { color: empfColor, backgroundColor: colors.bgSecondary }]}>
                      {empfLabel[it.empfehlung]}
                    </Text>
                    {it.userNotes ? (
                      <Text style={[styles.notesIcon, { color: colors.textInfo }]}>+ Notizen</Text>
                    ) : null}
                    {it.userTags.length > 0 ? (
                      <Text style={[styles.tagCount, { color: colors.textTertiary }]}>
                        {it.userTags.slice(0, 2).join(' · ')}{it.userTags.length > 2 ? ` +${it.userTags.length - 2}` : ''}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}

            {filtered.length === 0 ? (
              <View style={[styles.empty, { borderColor: colors.borderTertiary, marginTop: 12 }]}>
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Keine Treffer</Text>
                <Text style={[styles.emptyText, { color: colors.textTertiary }]}>Probiere andere Filter oder eine andere Suche.</Text>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  newBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 10, marginBottom: 16 },
  newBtnText: { fontSize: 13.5, fontWeight: '500' },
  empty: { padding: 32, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 14, fontWeight: '500' },
  emptyText: { fontSize: 12.5, lineHeight: 18, textAlign: 'center' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 2, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 14 },
  searchInput: { flex: 1, fontSize: 13, paddingVertical: 10 },
  filterLabel: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingVertical: 6, paddingHorizontal: 11, borderRadius: 14, borderWidth: 1 },
  chipText: { fontSize: 11.5, fontWeight: '500' },
  count: { fontSize: 11, marginTop: 14, marginBottom: 12, letterSpacing: 0.2 },
  card: { borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: StyleSheet.hairlineWidth },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  format: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  depthBadge: { fontSize: 10, fontWeight: '500' },
  savedAt: { fontSize: 10.5, marginLeft: 'auto' },
  cardTitle: { fontSize: 14, fontWeight: '500', lineHeight: 19, marginBottom: 3 },
  cardSource: { fontSize: 11, marginBottom: 6, letterSpacing: 0.2 },
  cardOne: { fontSize: 12, lineHeight: 17, marginBottom: 10 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  empfBadge: { fontSize: 10, fontWeight: '500', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  notesIcon: { fontSize: 10.5, fontWeight: '500' },
  tagCount: { fontSize: 10.5 },
});
