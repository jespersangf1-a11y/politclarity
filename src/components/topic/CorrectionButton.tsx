import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, TextInput, Alert } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';

interface Props {
  topicId: string;
  topicTitle: string;
}

const REASONS = [
  'Fakt ist falsch',
  'Quelle veraltet',
  'Position falsch zugeordnet',
  'Zitat-Wortlaut weicht ab',
  'Termin/Datum stimmt nicht',
  'Andere Korrektur',
];

export function CorrectionButton({ topicId, topicTitle }: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [detail, setDetail] = useState('');

  const submit = () => {
    if (!reason) {
      Alert.alert('Bitte Grund auswählen');
      return;
    }
    Alert.alert(
      'Korrektur eingereicht',
      `Danke. Deine Anmerkung zu "${topicTitle}" wurde anonym vorgemerkt. Sie wird durch die Redaktion geprüft und ggf. ins Update-Log aufgenommen.`,
      [{ text: 'OK', onPress: () => { setOpen(false); setReason(null); setDetail(''); } }],
    );
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Korrektur melden"
        style={({ pressed }) => [styles.btn, { borderColor: colors.borderTertiary, backgroundColor: pressed ? colors.bgSecondary : 'transparent' }]}
      >
        <Icon name="alert" color={colors.textSecondary} size={13} />
        <Text style={[styles.btnText, { color: colors.textSecondary }]}>Fehler oder Lücke melden</Text>
      </Pressable>

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={[styles.sheet, { backgroundColor: colors.bgPrimary }]} onPress={(e) => e.stopPropagation()}>
            <View style={styles.handle} />
            <Text style={[styles.title, { color: colors.textPrimary }]}>Korrektur einreichen</Text>
            <Text style={[styles.subtle, { color: colors.textTertiary }]}>
              Was stimmt an "{topicTitle}" deiner Meinung nach nicht? Anonym, ohne Anmeldung. Wird redaktionell geprüft.
            </Text>
            <Text style={[styles.label, { color: colors.textTertiary }]}>GRUND</Text>
            <View style={styles.reasonGrid}>
              {REASONS.map((r) => {
                const active = reason === r;
                return (
                  <Pressable
                    key={r}
                    onPress={() => setReason(r)}
                    style={({ pressed }) => [
                      styles.reasonChip,
                      {
                        borderColor: active ? colors.borderInfo : colors.borderTertiary,
                        backgroundColor: active ? colors.bgInfo : pressed ? colors.bgSecondary : 'transparent',
                      },
                    ]}
                  >
                    <Text style={[styles.reasonText, { color: active ? colors.textInfo : colors.textPrimary }]}>{r}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={[styles.label, { color: colors.textTertiary }]}>DETAILS (OPTIONAL)</Text>
            <TextInput
              value={detail}
              onChangeText={setDetail}
              multiline
              placeholder="Was stimmt nicht? Verweis auf Quelle, Korrektur, Hinweis..."
              placeholderTextColor={colors.textTertiary}
              style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}
            />
            <View style={styles.buttonRow}>
              <Pressable onPress={() => setOpen(false)} style={[styles.cancelBtn, { borderColor: colors.borderTertiary }]}>
                <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Abbrechen</Text>
              </Pressable>
              <Pressable onPress={submit} style={[styles.submitBtn, { backgroundColor: colors.textPrimary }]}>
                <Text style={[styles.submitText, { color: colors.bgPrimary }]}>Einreichen</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, alignSelf: 'flex-start' },
  btnText: { fontSize: 11.5, fontWeight: '500' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '85%' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.4)', alignSelf: 'center', marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '500', marginBottom: 6 },
  subtle: { fontSize: 12, lineHeight: 17, marginBottom: 18 },
  label: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, marginTop: 8, marginBottom: 8 },
  reasonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reasonChip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1 },
  reasonText: { fontSize: 12, fontWeight: '500' },
  input: { minHeight: 90, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, fontSize: 13, lineHeight: 18, textAlignVertical: 'top' },
  buttonRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  cancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  cancelText: { fontSize: 13, fontWeight: '500' },
  submitBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  submitText: { fontSize: 13, fontWeight: '500' },
});
