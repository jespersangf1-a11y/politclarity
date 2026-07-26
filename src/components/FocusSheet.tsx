import React from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { useFocusStore, ThemenBereich, QuellenTyp } from '@/store/focusStore';
import { haptics } from '@/utils/haptics';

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
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: colors.bgPrimary }]} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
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
                  <Pressable
                    key={t.key}
                    onPress={() => { haptics.select(); toggleThema(t.key); }}
                    style={({ pressed }) => [
                      styles.chip,
                      {
                        backgroundColor: active ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
                        borderColor: active ? colors.textPrimary : colors.borderTertiary,
                      },
                    ]}
                  >
                    {active ? <Icon name="check" color={colors.bgPrimary} size={11} /> : null}
                    <Text style={[styles.chipText, { color: active ? colors.bgPrimary : colors.textPrimary }]}>{t.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.sectionLabel, { color: colors.textTertiary, marginTop: 18 }]}>QUELLE / AKTEUR</Text>
            <View style={styles.chipGrid}>
              {QUELLEN.map((q) => {
                const active = quellen.includes(q.key);
                return (
                  <Pressable
                    key={q.key}
                    onPress={() => { haptics.select(); toggleQuelle(q.key); }}
                    style={({ pressed }) => [
                      styles.chip,
                      {
                        backgroundColor: active ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
                        borderColor: active ? colors.textPrimary : colors.borderTertiary,
                      },
                    ]}
                  >
                    {active ? <Icon name="check" color={colors.bgPrimary} size={11} /> : null}
                    <Text style={[styles.chipText, { color: active ? colors.bgPrimary : colors.textPrimary }]}>{q.label}</Text>
                  </Pressable>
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
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '85%' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.4)', alignSelf: 'center', marginTop: 10 },
  content: { padding: 20, paddingTop: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 18 },
  title: { fontSize: 18, fontWeight: '500', letterSpacing: -0.2, marginBottom: 4 },
  subtle: { fontSize: 12, lineHeight: 17 },
  resetBtn: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth },
  resetText: { fontSize: 11.5, fontWeight: '500' },
  sectionLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.5, marginBottom: 10 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1 },
  chipText: { fontSize: 12, fontWeight: '500' },
  applyBtn: { padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 22 },
  applyText: { fontSize: 13.5, fontWeight: '500' },
});
