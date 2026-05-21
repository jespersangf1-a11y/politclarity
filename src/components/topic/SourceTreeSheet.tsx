import React from 'react';
import { View, Text, StyleSheet, Modal, Pressable, ScrollView, Linking } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import type { Quelle } from '@/data/types';
import { SourceFreshness } from '@/components/FreshnessIndicator';

interface Props {
  visible: boolean;
  source: Quelle | null;
  onClose: () => void;
  related?: Quelle[];
}

const TIER_DESCRIPTIONS: Record<string, string> = {
  'Tier 1': 'Primärquelle: Drucksachen, Plenarprotokolle, Gerichtsurteile, offizielle Pressemitteilungen.',
  'Tier 2': 'Sekundärquelle: Stellungnahmen von Parteien, Verbänden, Ministerien zu Drittthemen.',
  'Tier 3': 'Berichterstattung: Etablierte Medien, die Tier-1- und Tier-2-Inhalte aufgreifen.',
};

const TIER_RANK: Record<string, number> = { 'Tier 1': 1, 'Tier 2': 2, 'Tier 3': 3 };

export function SourceTreeSheet({ visible, source, onClose, related = [] }: Props) {
  const { colors } = useTheme();
  if (!source) return null;

  const sameTier = related.filter((q) => q.tier === source.tier && q.title !== source.title);
  const otherTiers = related.filter((q) => q.tier !== source.tier);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: colors.bgPrimary }]} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <View style={styles.headerRow}>
              <Icon name="tree" color={colors.textInfo} size={16} />
              <Text style={[styles.headerText, { color: colors.textPrimary }]}>Quellen-Stammbaum</Text>
            </View>
            <Text style={[styles.subtle, { color: colors.textTertiary }]}>
              Woher diese Information stammt und welche anderen Quellen den gleichen Sachverhalt belegen oder widerspiegeln.
            </Text>

            <View style={[styles.primary, { backgroundColor: colors.bgSecondary, borderColor: colors.borderInfo }]}>
              <View style={styles.tierBadgeRow}>
                <Text style={[styles.tierBadge, { color: colors.textInfo, backgroundColor: colors.bgInfo }]}>
                  {source.tier.toUpperCase()}
                </Text>
                <Text style={[styles.tierLabel, { color: colors.textTertiary }]}>Diese Quelle</Text>
              </View>
              <Text style={[styles.title, { color: colors.textPrimary }]}>{source.title}</Text>
              {source.date ? <Text style={[styles.meta, { color: colors.textTertiary }]}>Datum: {source.date}</Text> : null}
              {source.page ? <Text style={[styles.meta, { color: colors.textTertiary }]}>{source.page}</Text> : null}
              <SourceFreshness lastVerifiedISO={source.lastVerifiedISO} targetDays={source.verificationTargetDays} />
              {source.extractedFact ? (
                <View style={[styles.factCard, { borderColor: colors.borderTertiary }]}>
                  <Text style={[styles.factLabel, { color: colors.textTertiary }]}>EXTRAHIERTE AUSSAGE</Text>
                  <Text style={[styles.factText, { color: colors.textPrimary }]}>"{source.extractedFact}"</Text>
                  {source.extractor ? (
                    <Text style={[styles.meta, { color: colors.textTertiary, marginTop: 6 }]}>
                      Extrahiert von {source.extractor}
                      {typeof source.confidence === 'number' ? ` · Konfidenz ${Math.round(source.confidence * 100)}%` : ''}
                    </Text>
                  ) : null}
                </View>
              ) : null}
              <Text style={[styles.tierDesc, { color: colors.textSecondary }]}>{TIER_DESCRIPTIONS[source.tier]}</Text>
              {source.url ? (
                <Pressable onPress={() => Linking.openURL(source.url!).catch(() => {})} style={styles.openBtn}>
                  <Icon name="external" color={colors.textInfo} size={14} />
                  <Text style={[styles.openText, { color: colors.textInfo }]}>Quelle öffnen</Text>
                </Pressable>
              ) : null}
            </View>

            {sameTier.length > 0 ? (
              <>
                <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>WEITERE BELEGE GLEICHER STUFE</Text>
                {sameTier.map((q, idx) => (
                  <RelatedRow key={`s-${idx}`} quelle={q} colors={colors} />
                ))}
              </>
            ) : null}

            {otherTiers.length > 0 ? (
              <>
                <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>VERWANDTE QUELLEN ANDERER STUFEN</Text>
                {otherTiers
                  .sort((a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier])
                  .map((q, idx) => (
                    <RelatedRow key={`o-${idx}`} quelle={q} colors={colors} />
                  ))}
              </>
            ) : null}

            <Pressable onPress={onClose} style={[styles.closeBtn, { borderColor: colors.borderTertiary }]}>
              <Text style={[styles.closeText, { color: colors.textPrimary }]}>Schließen</Text>
            </Pressable>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function RelatedRow({ quelle, colors }: { quelle: Quelle; colors: any }) {
  return (
    <View style={[styles.relatedRow, { borderColor: colors.borderTertiary }]}>
      <Text style={[styles.relatedTier, { color: colors.textTertiary }]}>{quelle.tier.toUpperCase()}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[styles.relatedTitle, { color: colors.textPrimary }]}>{quelle.title}</Text>
        {quelle.date ? <Text style={[styles.meta, { color: colors.textTertiary }]}>{quelle.date}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '85%' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.4)', alignSelf: 'center', marginTop: 10, marginBottom: 4 },
  scroll: { padding: 20, paddingTop: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  headerText: { fontSize: 16, fontWeight: '500' },
  subtle: { fontSize: 12, lineHeight: 17, marginBottom: 16 },
  primary: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 16 },
  tierBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  tierBadge: { fontSize: 10, fontWeight: '500', letterSpacing: 0.5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, overflow: 'hidden' },
  tierLabel: { fontSize: 11, letterSpacing: 0.3 },
  title: { fontSize: 14, fontWeight: '500', lineHeight: 19, marginBottom: 4 },
  meta: { fontSize: 11, lineHeight: 15 },
  factCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, padding: 10, marginTop: 10, marginBottom: 10 },
  factLabel: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, marginBottom: 4 },
  factText: { fontSize: 12.5, lineHeight: 17, fontStyle: 'italic' },
  tierDesc: { fontSize: 11.5, lineHeight: 16, marginTop: 10 },
  openBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  openText: { fontSize: 12, fontWeight: '500' },
  sectionLabel: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, marginTop: 14, marginBottom: 8 },
  relatedRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 10, paddingHorizontal: 10, borderRadius: 6, borderWidth: StyleSheet.hairlineWidth, marginBottom: 6 },
  relatedTier: { fontSize: 10, fontWeight: '500', letterSpacing: 0.3, minWidth: 42, marginTop: 2 },
  relatedTitle: { fontSize: 12.5, lineHeight: 17 },
  closeBtn: { marginTop: 18, paddingVertical: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  closeText: { fontSize: 13, fontWeight: '500' },
});
