import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useFocusStore, ThemenBereich, QuellenTyp } from '@/store/focusStore';
import { haptics } from '@/utils/haptics';
import { SelectableChip } from '@/components/ui/SelectableChip';

const THEMEN: { key: ThemenBereich; label: string }[] = [
  { key: 'soziales', label: 'Soziales & Arbeit' },
  { key: 'klima', label: 'Klima & Umwelt' },
  { key: 'wirtschaft', label: 'Wirtschaft & Finanzen' },
  { key: 'innen', label: 'Inneres & Migration' },
  { key: 'aussen', label: 'Außen & Sicherheit' },
  { key: 'justiz', label: 'Justiz & Recht' },
  { key: 'bildung', label: 'Bildung & Forschung' },
  { key: 'digital', label: 'Digital & Tech' },
  { key: 'verkehr', label: 'Verkehr & Wohnen' },
  { key: 'gesundheit', label: 'Gesundheit' },
];

const QUELLEN: { key: QuellenTyp; label: string }[] = [
  { key: 'parlament', label: 'Parlamente' },
  { key: 'regierung', label: 'Regierungen' },
  { key: 'ministerium', label: 'Ministerien' },
  { key: 'gericht', label: 'Gerichte' },
  { key: 'eu', label: 'EU-Institutionen' },
  { key: 'international', label: 'International' },
];

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function FocusSheet({ visible, onClose }: Props) {
  const { colors } = useTheme();
  const themen = useFocusStore((s) => s.themen);
  const quellen = useFocusStore((s) => s.quellen);
  const toggleThema = useFocusStore((s) => s.toggleThema);
  const toggleQuelle = useFocusStore((s) => s.toggleQuelle);
  const reset = useFocusStore((s) => s.reset);

  const totalActive = themen.length + quellen.length;

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>Fokus setzen</Text>
                <Text style={[styles.subtle, { color: colors.textTertiary }]}>
                  Multi-Select. Filter werden gespeichert — Übersicht zeigt nur Themen, die mindestens einen aktiven Filter pro Dimension erfüllen.
                </Text>
              </View>
              {totalActive > 0 ? (
                <Pressable
                  onPress={() => { haptics.light(); reset(); }}
                  hitSlop={6}
                  style={({ pressed }) => [styles.resetBtn, { backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary, borderColor: colors.borderTertiary }]}
                >
                  <Text style={[styles.resetText, { color: colors.textPrimary }]}>Zurücksetzen</Text>
                </Pressable>
              ) : null}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>THEMENBEREICH</Text>
            <View style={styles.chipGrid}>
              {THEMEN.map((t) => {
                const active = themen.includes(t.key);
                return (
                  <SelectableChip key={t.key} label={t.label} selected={active} onPress={() => toggleThema(t.key)} />
                );
              })}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.textTertiary, marginTop: 18 }]}>QUELLE / AKTEUR</Text>
            <View style={styles.chipGrid}>
              {QUELLEN.map((q) => {
                const active = quellen.includes(q.key);
                return (
                  <SelectableChip key={q.key} label={q.label} selected={active} onPress={() => toggleQuelle(q.key)} />
                );
              })}
            </View>

            <Pressable
              onPress={onClose}
              style={({ pressed }) => [styles.applyBtn, { backgroundColor: pressed ? colors.textSecondary : colors.textPrimary }]}
            >
              <Text style={[styles.applyText, { color: colors.bgPrimary }]}>
                {totalActive === 0 ? 'Schließen' : `${totalActive} Filter anwenden`}
              </Text>
            </Pressable>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingTop: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 18 },
  title: { fontSize: 18, fontWeight: '500', letterSpacing: -0.2, marginBottom: 4 },
  subtle: { fontSize: 12, lineHeight: 17 },
  resetBtn: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth },
  resetText: { fontSize: 11.5, fontWeight: '500' },
  sectionLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.5, marginBottom: 10 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  applyBtn: { padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 22 },
  applyText: { fontSize: 13.5, fontWeight: '500' },
});
