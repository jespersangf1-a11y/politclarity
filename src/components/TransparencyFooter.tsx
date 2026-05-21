import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { MethodologyInfo } from '@/components/MethodologyInfo';

interface Props {
  entityType: 'topic' | 'diskurs' | 'politician' | 'medien-analyse' | 'akteur';
  lastUpdate: string;
  sourceCount?: { tier1: number; tier2: number; tier3: number };
  // Was wir nicht haben — Auswahl-Lücken
  missing?: string[];
  // Wer hat es geschrieben
  authorship?: 'pipeline' | 'pipeline-redaktion' | 'redaktion' | 'nutzer';
  // Wann wurde manuell zuletzt überprüft
  lastVerifiedManually?: string;
}

const AUTHORSHIP_LABEL: Record<NonNullable<Props['authorship']>, string> = {
  'pipeline': 'KI-Pipeline (vollautomatisch)',
  'pipeline-redaktion': 'KI-Pipeline mit redaktioneller Überprüfung',
  'redaktion': 'Redaktionell erstellt',
  'nutzer': 'Von dir erstellt',
};

const ENTITY_LABEL: Record<Props['entityType'], string> = {
  topic: 'Diese Themenseite',
  diskurs: 'Diese Diskurs-Seite',
  politician: 'Dieses Profil',
  'medien-analyse': 'Diese Medien-Analyse',
  akteur: 'Dieses Akteurs-Profil',
};

export function TransparencyFooter({
  entityType,
  lastUpdate,
  sourceCount,
  missing,
  authorship = 'pipeline',
  lastVerifiedManually,
}: Props) {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={[styles.wrap, { borderColor: colors.borderTertiary }]}>
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel="Transparenz-Informationen"
        style={({ pressed }) => [styles.header, { backgroundColor: pressed ? colors.bgSecondary : 'transparent' }]}
      >
        <View style={styles.headerLeft}>
          <Icon name="info" color={colors.textInfo} size={13} />
          <Text style={[styles.headerText, { color: colors.textPrimary }]}>Wie ist diese Seite entstanden?</Text>
        </View>
        <Text style={[styles.arrow, { color: colors.textTertiary, transform: [{ rotate: expanded ? '90deg' : '0deg' }] }]}>›</Text>
      </Pressable>

      {expanded ? (
        <View style={styles.body}>
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textTertiary }]}>ERSTELLT VON</Text>
            <Text style={[styles.value, { color: colors.textPrimary }]}>{AUTHORSHIP_LABEL[authorship]}</Text>
            <MethodologyInfo methodKey="pipeline" />
          </View>

          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.textTertiary }]}>ZULETZT AKTUALISIERT</Text>
            <Text style={[styles.value, { color: colors.textPrimary }]}>{lastUpdate}</Text>
          </View>

          {lastVerifiedManually ? (
            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textTertiary }]}>MANUELL VERIFIZIERT</Text>
              <Text style={[styles.value, { color: colors.textPrimary }]}>{lastVerifiedManually}</Text>
            </View>
          ) : null}

          {sourceCount ? (
            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textTertiary }]}>QUELLEN GEPRÜFT</Text>
              <Text style={[styles.value, { color: colors.textPrimary }]}>
                {sourceCount.tier1} Tier 1 · {sourceCount.tier2} Tier 2 · {sourceCount.tier3} Tier 3
              </Text>
            </View>
          ) : null}

          <View style={[styles.divider, { backgroundColor: colors.borderTertiary }]} />

          <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>BIAS-OFFENLEGUNG</Text>
          <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
            POLITclarity hat strukturelle Tendenzen: Tier-Hierarchie bevorzugt institutionalisierte Stimmen,
            Bundes-Vorgänge sind feiner erfasst als kommunale, Deutsch ist die Hauptsprache.
          </Text>
          <View style={styles.linkRow}>
            <MethodologyInfo methodKey="bias" inline={false} />
            <Text style={[styles.linkText, { color: colors.textInfo }]}>Mehr zu unserer Schlagseite</Text>
          </View>

          {missing && missing.length > 0 ? (
            <>
              <View style={[styles.divider, { backgroundColor: colors.borderTertiary }]} />
              <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>WAS HIER FEHLT</Text>
              <Text style={[styles.bodyText, { color: colors.textSecondary, marginBottom: 8 }]}>
                Was wir bewusst weggelassen oder noch nicht erfasst haben:
              </Text>
              {missing.map((m, i) => (
                <View key={i} style={styles.missingRow}>
                  <Text style={[styles.missingDot, { color: colors.textTertiary }]}>—</Text>
                  <Text style={[styles.missingText, { color: colors.textSecondary }]}>{m}</Text>
                </View>
              ))}
            </>
          ) : null}

          <View style={[styles.divider, { backgroundColor: colors.borderTertiary }]} />

          <Text style={[styles.note, { color: colors.textTertiary }]}>
            {ENTITY_LABEL[entityType]} folgt unserer öffentlichen Methodik. Fehler melden hilft direkt — die Pipeline
            lernt aus Korrekturen.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, marginTop: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerText: { fontSize: 13, fontWeight: '500' },
  arrow: { fontSize: 16 },
  body: { paddingHorizontal: 14, paddingBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  label: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, minWidth: 130 },
  value: { flex: 1, fontSize: 12.5 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 8 },
  sectionLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.4, marginTop: 10, marginBottom: 6 },
  bodyText: { fontSize: 12.5, lineHeight: 18 },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  linkText: { fontSize: 12, fontWeight: '500' },
  missingRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginBottom: 4 },
  missingDot: { fontSize: 13, minWidth: 10 },
  missingText: { flex: 1, fontSize: 12, lineHeight: 17 },
  note: { fontSize: 11, lineHeight: 16, fontStyle: 'italic' },
});
