import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Icon } from '@/components/Icon';
import { topicDeepDive, diskursDeepDive, ReadingItem, typeLabel, ReadingType } from '@/data/vertiefen';
import { topics } from '@/data/topics';
import { diskurse } from '@/data/diskurs';

interface BibItem extends ReadingItem {
  bucket: 'einsteiger' | 'vertiefen' | 'primaer';
  context: 'topic' | 'diskurs';
  contextId: string;
  contextLabel: string;
}

function buildLibrary(): BibItem[] {
  const out: BibItem[] = [];
  Object.entries(topicDeepDive).forEach(([tid, bundle]) => {
    const t = topics[tid];
    if (!t) return;
    bundle.einsteiger.forEach((it) => out.push({ ...it, bucket: 'einsteiger', context: 'topic', contextId: tid, contextLabel: t.title }));
    bundle.vertiefen.forEach((it) => out.push({ ...it, bucket: 'vertiefen', context: 'topic', contextId: tid, contextLabel: t.title }));
    bundle.primaer.forEach((it) => out.push({ ...it, bucket: 'primaer', context: 'topic', contextId: tid, contextLabel: t.title }));
  });
  Object.entries(diskursDeepDive).forEach(([did, bundle]) => {
    const d = diskurse[did];
    if (!d) return;
    bundle.einsteiger.forEach((it) => out.push({ ...it, bucket: 'einsteiger', context: 'diskurs', contextId: did, contextLabel: d.title }));
    bundle.vertiefen.forEach((it) => out.push({ ...it, bucket: 'vertiefen', context: 'diskurs', contextId: did, contextLabel: d.title }));
    bundle.primaer.forEach((it) => out.push({ ...it, bucket: 'primaer', context: 'diskurs', contextId: did, contextLabel: d.title }));
  });
  return out;
}

type Filter = 'alle' | 'einsteiger' | 'vertiefen' | 'primaer';
type TypeFilter = 'alle' | ReadingType;

const TYPE_FILTERS: TypeFilter[] = ['alle', 'wissenschaft', 'gesetz', 'gerichtsurteil', 'lexikon', 'reportage', 'longread', 'podcast', 'video', 'whitepaper', 'verband'];

export default function BibliothekScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const all = useMemo(buildLibrary, []);
  const [q, setQ] = useState('');
  const [bucket, setBucket] = useState<Filter>('alle');
  const [type, setType] = useState<TypeFilter>('alle');

  const filtered = useMemo(() => {
    return all.filter((it) => {
      if (bucket !== 'alle' && it.bucket !== bucket) return false;
      if (type !== 'alle' && it.type !== type) return false;
      if (!q.trim()) return true;
      const needle = q.toLowerCase();
      return (
        it.title.toLowerCase().includes(needle) ||
        it.publisher.toLowerCase().includes(needle) ||
        it.contextLabel.toLowerCase().includes(needle) ||
        it.why.toLowerCase().includes(needle)
      );
    });
  }, [all, q, bucket, type]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ScreenHeader
          title="Vertiefen-Bibliothek"
          subtitle="Kuratierte Lektüren zu Themen und Diskursen"
        />

        <Text style={[styles.lead, { color: colors.textSecondary }]}>
          {all.length} ausgewählte Quellen — vom Wikipedia-Einstieg bis zum BVerfG-Urteil. Tippe einen Eintrag,
          um die externe Quelle zu öffnen, oder springe zum verknüpften Thema in der App.
        </Text>

        <View style={[styles.searchWrap, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
          <Icon name="search" color={colors.textTertiary} size={14} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Titel, Quelle, Thema, Begründung…"
            placeholderTextColor={colors.textTertiary}
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
        </View>

        <Text style={[styles.filterLabel, { color: colors.textTertiary }]}>TIEFE</Text>
        <View style={styles.chipRow}>
          {(['alle', 'einsteiger', 'vertiefen', 'primaer'] as Filter[]).map((b) => (
            <Chip key={b} label={b === 'alle' ? 'Alle' : b === 'einsteiger' ? 'Einsteiger' : b === 'vertiefen' ? 'Vertiefen' : 'Originalquellen'} active={bucket === b} onPress={() => setBucket(b)} />
          ))}
        </View>

        <Text style={[styles.filterLabel, { color: colors.textTertiary, marginTop: 12 }]}>TYP</Text>
        <View style={styles.chipRow}>
          {TYPE_FILTERS.map((t) => (
            <Chip
              key={t}
              label={t === 'alle' ? 'Alle Typen' : typeLabel(t)}
              active={type === t}
              onPress={() => setType(t)}
              size="sm"
            />
          ))}
        </View>

        <Text style={[styles.count, { color: colors.textTertiary }]}>{filtered.length} {filtered.length === 1 ? 'Quelle' : 'Quellen'}</Text>

        {filtered.map((it, i) => (
          <BibCard key={`${it.title}-${i}`} item={it} onContextOpen={(ctx, id) =>
            ctx === 'topic' ? router.push(`/topic/${id}`) : router.push(`/diskurs/${id}`)
          } />
        ))}

        {filtered.length === 0 ? (
          <View style={[styles.empty, { borderColor: colors.borderTertiary }]}>
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>Keine Treffer für deine Filter.</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Chip({ label, active, onPress, size = 'md' }: { label: string; active: boolean; onPress: () => void; size?: 'sm' | 'md' }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        chipStyles.chip,
        size === 'sm' ? chipStyles.sm : chipStyles.md,
        {
          backgroundColor: active ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
          borderColor: active ? colors.textPrimary : colors.borderTertiary,
        },
      ]}
    >
      <Text style={[chipStyles.text, size === 'sm' && chipStyles.smText, { color: active ? colors.bgPrimary : colors.textPrimary }]}>{label}</Text>
    </Pressable>
  );
}

function BibCard({ item, onContextOpen }: { item: BibItem; onContextOpen: (ctx: 'topic' | 'diskurs', id: string) => void }) {
  const { colors } = useTheme();
  const diffColor =
    item.difficulty === 'fortgeschritten' ? colors.coral600 :
    item.difficulty === 'mittel' ? colors.amber600 :
    item.difficulty === 'einsteiger' ? colors.teal600 :
    colors.textTertiary;

  const bucketLabel = item.bucket === 'einsteiger' ? 'Einstieg' : item.bucket === 'vertiefen' ? 'Vertiefen' : 'Primärquelle';

  return (
    <View style={[styles.card, { borderColor: colors.borderTertiary, backgroundColor: colors.bgPrimary }]}>
      <View style={styles.cardHead}>
        <Text style={[styles.typeBadge, { color: colors.textInfo, backgroundColor: colors.bgInfo }]}>{typeLabel(item.type).toUpperCase()}</Text>
        <Text style={[styles.bucketBadge, { color: colors.textTertiary }]}>{bucketLabel}</Text>
        {item.difficulty ? (
          <Text style={[styles.diff, { color: diffColor }]}>{item.difficulty}</Text>
        ) : null}
        {item.estimatedTime ? (
          <Text style={[styles.time, { color: colors.textTertiary }]}>{item.estimatedTime}</Text>
        ) : null}
      </View>
      <Pressable
        onPress={() => item.url && Linking.openURL(item.url).catch(() => {})}
        disabled={!item.url}
        accessibilityRole={item.url ? 'link' : undefined}
        style={({ pressed }) => [
          styles.titleBox,
          { backgroundColor: pressed && item.url ? colors.bgSecondary : 'transparent' },
        ]}
      >
        <View style={styles.titleRow}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{item.title}</Text>
          {item.url ? <Icon name="external" color={colors.textTertiary} size={13} /> : null}
        </View>
        <Text style={[styles.publisher, { color: colors.textTertiary }]}>{item.publisher}</Text>
      </Pressable>
      <Text style={[styles.why, { color: colors.textSecondary }]}>{item.why}</Text>
      <Pressable
        onPress={() => onContextOpen(item.context, item.contextId)}
        style={({ pressed }) => [
          styles.contextLink,
          { backgroundColor: pressed ? colors.bgSecondary : colors.bgSecondary, borderColor: colors.borderTertiary },
        ]}
      >
        <Text style={[styles.contextType, { color: colors.textTertiary }]}>{item.context === 'topic' ? 'ZUM VORHABEN' : 'ZUM DISKURS'}</Text>
        <Text style={[styles.contextLabel, { color: colors.textPrimary }]}>{item.contextLabel} ›</Text>
      </Pressable>
    </View>
  );
}

const chipStyles = StyleSheet.create({
  chip: { borderRadius: 14, borderWidth: 1 },
  md: { paddingVertical: 7, paddingHorizontal: 12 },
  sm: { paddingVertical: 5, paddingHorizontal: 10 },
  text: { fontSize: 12, fontWeight: '500' },
  smText: { fontSize: 11 },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  lead: { fontSize: 12.5, lineHeight: 18, marginBottom: 16 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 2, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 14 },
  searchInput: { flex: 1, fontSize: 13, paddingVertical: 10 },
  filterLabel: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  count: { fontSize: 11, marginTop: 14, marginBottom: 12, letterSpacing: 0.2 },
  card: { borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: StyleSheet.hairlineWidth },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8, flexWrap: 'wrap' },
  typeBadge: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  bucketBadge: { fontSize: 10, letterSpacing: 0.2 },
  diff: { fontSize: 10, fontWeight: '500', textTransform: 'capitalize' },
  time: { fontSize: 10.5, marginLeft: 'auto' },
  titleBox: { padding: 4, marginHorizontal: -4, borderRadius: 6, marginBottom: 6 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  cardTitle: { flex: 1, fontSize: 13.5, fontWeight: '500', lineHeight: 18 },
  publisher: { fontSize: 11, marginTop: 3, letterSpacing: 0.2 },
  why: { fontSize: 12, lineHeight: 17, marginBottom: 10 },
  contextLink: { padding: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, gap: 2 },
  contextType: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4 },
  contextLabel: { fontSize: 12, fontWeight: '500' },
  empty: { padding: 24, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, alignItems: 'center', marginTop: 12 },
  emptyText: { fontSize: 13 },
});
