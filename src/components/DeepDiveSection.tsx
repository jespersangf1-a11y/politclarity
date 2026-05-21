import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Linking } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { DeepDiveBundle, ReadingItem, typeLabel } from '@/data/vertiefen';

interface Props {
  bundle: DeepDiveBundle;
  variant?: 'topic' | 'diskurs' | 'politician';
}

type Section = 'einsteiger' | 'vertiefen' | 'primaer';

const SECTION_LABEL: Record<Section, string> = {
  einsteiger: 'Wenn ich neu reinkomme',
  vertiefen: 'Wenn ich verstehen will',
  primaer: 'Originalquellen',
};

const SECTION_HINT: Record<Section, string> = {
  einsteiger: 'Erklärungen ohne Vorwissen, schnell konsumierbar',
  vertiefen: 'Studien, Hintergrund, längere Lektüren',
  primaer: 'Gesetze, Urteile, offizielle Dokumente',
};

export function DeepDiveSection({ bundle, variant = 'topic' }: Props) {
  const { colors } = useTheme();
  const [active, setActive] = useState<Section>('einsteiger');

  const items: ReadingItem[] =
    active === 'einsteiger' ? bundle.einsteiger :
    active === 'vertiefen' ? bundle.vertiefen :
    bundle.primaer;

  const tabs: Section[] = (['einsteiger', 'vertiefen', 'primaer'] as Section[])
    .filter((k) =>
      (k === 'einsteiger' && bundle.einsteiger.length > 0) ||
      (k === 'vertiefen' && bundle.vertiefen.length > 0) ||
      (k === 'primaer' && bundle.primaer.length > 0)
    );

  if (tabs.length === 0) return null;

  return (
    <View style={[styles.wrap, { borderColor: colors.borderTertiary }]}>
      <View style={styles.headerRow}>
        <Icon name="doc" color={colors.textInfo} size={14} />
        <Text style={[styles.title, { color: colors.textPrimary }]}>Tiefer einsteigen</Text>
      </View>
      <Text style={[styles.intro, { color: colors.textSecondary }]}>{bundle.intro}</Text>

      <View style={styles.tabsRow}>
        {tabs.map((k) => {
          const isActive = active === k;
          return (
            <Pressable
              key={k}
              onPress={() => setActive(k)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              style={({ pressed }) => [
                styles.tab,
                {
                  backgroundColor: isActive ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
                  borderColor: isActive ? colors.textPrimary : colors.borderTertiary,
                },
              ]}
            >
              <Text style={[styles.tabText, { color: isActive ? colors.bgPrimary : colors.textPrimary }]}>{SECTION_LABEL[k]}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.hint, { color: colors.textTertiary }]}>{SECTION_HINT[active]}</Text>

      <View style={styles.list}>
        {items.map((it, i) => (
          <ReadingRow key={`${it.title}-${i}`} item={it} first={i === 0} last={i === items.length - 1} />
        ))}
      </View>

      <Text style={[styles.disclaimer, { color: colors.textTertiary }]}>
        Externe Links öffnen außerhalb der App. POLITclarity verantwortet die Auswahl, nicht die Inhalte.
      </Text>
    </View>
  );
}

function ReadingRow({ item, first, last }: { item: ReadingItem; first: boolean; last: boolean }) {
  const { colors } = useTheme();
  const open = () => {
    if (item.url) {
      Linking.openURL(item.url).catch(() => {});
    }
  };
  const diffColor =
    item.difficulty === 'fortgeschritten' ? colors.coral600 :
    item.difficulty === 'mittel' ? colors.amber600 :
    item.difficulty === 'einsteiger' ? colors.teal600 :
    colors.textTertiary;

  return (
    <Pressable
      onPress={open}
      disabled={!item.url}
      accessibilityRole={item.url ? 'link' : undefined}
      accessibilityLabel={item.url ? `${item.title}, ${item.publisher}, externer Link` : item.title}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed && item.url ? colors.bgSecondary : 'transparent',
          borderTopColor: colors.borderTertiary,
          borderTopWidth: first ? 0 : StyleSheet.hairlineWidth,
        },
      ]}
    >
      <View style={styles.rowTop}>
        <Text style={[styles.typeBadge, { color: colors.textInfo, backgroundColor: colors.bgInfo }]}>{typeLabel(item.type).toUpperCase()}</Text>
        {item.difficulty ? (
          <Text style={[styles.diffBadge, { color: diffColor }]}>{item.difficulty}</Text>
        ) : null}
        {item.estimatedTime ? (
          <Text style={[styles.time, { color: colors.textTertiary }]}>{item.estimatedTime}</Text>
        ) : null}
        {item.url ? <View style={{ flex: 1, alignItems: 'flex-end' }}><Icon name="external" color={colors.textTertiary} size={12} /></View> : null}
      </View>
      <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{item.title}</Text>
      <Text style={[styles.publisher, { color: colors.textTertiary }]}>{item.publisher}</Text>
      <Text style={[styles.why, { color: colors.textSecondary }]}>{item.why}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 14, marginTop: 4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  title: { fontSize: 14, fontWeight: '500' },
  intro: { fontSize: 12, lineHeight: 17, marginBottom: 12 },
  tabsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 4 },
  tab: { paddingVertical: 7, paddingHorizontal: 11, borderRadius: 14, borderWidth: 1 },
  tabText: { fontSize: 11.5, fontWeight: '500' },
  hint: { fontSize: 11, marginTop: 8, marginBottom: 8, fontStyle: 'italic' },
  list: {},
  row: { paddingVertical: 12, paddingHorizontal: 4, marginHorizontal: -4, borderRadius: 6 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  typeBadge: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  diffBadge: { fontSize: 10, fontWeight: '500', letterSpacing: 0.2, textTransform: 'capitalize' },
  time: { fontSize: 10.5 },
  rowTitle: { fontSize: 13, fontWeight: '500', lineHeight: 18, marginBottom: 3 },
  publisher: { fontSize: 11, marginBottom: 6, letterSpacing: 0.2 },
  why: { fontSize: 12, lineHeight: 17 },
  disclaimer: { fontSize: 10.5, lineHeight: 15, marginTop: 14, fontStyle: 'italic' },
});
