import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { methodology } from '@/data/methodology';

interface Props {
  methodKey: string;
  size?: number;
  inline?: boolean; // wenn true: kleines ⓘ neben Text, sonst alleinstehender Button
}

export function MethodologyInfo({ methodKey, size = 13, inline = true }: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const entry = methodology[methodKey];
  if (!entry) return null;

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Methodik: ${entry.title}`}
        style={inline ? styles.inlineBtn : styles.standaloneBtn}
      >
        <Icon name="info" color={colors.textTertiary} size={size} />
      </Pressable>
      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={[styles.sheet, { backgroundColor: colors.bgPrimary }]} onPress={(e) => e.stopPropagation()}>
            <View style={styles.handle} />
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
              <View style={styles.headerRow}>
                <Icon name="info" color={colors.textInfo} size={14} />
                <Text style={[styles.eyebrow, { color: colors.textInfo }]}>METHODIK</Text>
              </View>
              <Text style={[styles.title, { color: colors.textPrimary }]}>{entry.title}</Text>
              <Text style={[styles.short, { color: colors.textSecondary }]}>{entry.short}</Text>
              <Text style={[styles.long, { color: colors.textPrimary }]}>{entry.long}</Text>

              {entry.criteria && entry.criteria.length > 0 ? (
                <>
                  <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>KRITERIEN</Text>
                  {entry.criteria.map((c, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <View style={[styles.bullet, { backgroundColor: colors.textInfo }]} />
                      <Text style={[styles.bulletText, { color: colors.textPrimary }]}>{c}</Text>
                    </View>
                  ))}
                </>
              ) : null}

              {entry.limits && entry.limits.length > 0 ? (
                <>
                  <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>EHRLICHE EINSCHRÄNKUNGEN</Text>
                  <View style={[styles.limitsBox, { borderColor: colors.amber600, backgroundColor: colors.bgInfo }]}>
                    {entry.limits.map((l, i) => (
                      <View key={i} style={styles.limitRow}>
                        <Text style={[styles.limitDot, { color: colors.amber600 }]}>!</Text>
                        <Text style={[styles.limitText, { color: colors.textPrimary }]}>{l}</Text>
                      </View>
                    ))}
                  </View>
                </>
              ) : null}

              {entry.example ? (
                <>
                  <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>BEISPIEL</Text>
                  <Text style={[styles.example, { color: colors.textSecondary }]}>{entry.example}</Text>
                </>
              ) : null}

              <Pressable
                onPress={() => setOpen(false)}
                style={({ pressed }) => [styles.closeBtn, { borderColor: colors.borderTertiary, backgroundColor: pressed ? colors.bgSecondary : 'transparent' }]}
              >
                <Text style={[styles.closeText, { color: colors.textPrimary }]}>Schließen</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  inlineBtn: { marginLeft: 4, padding: 2 },
  standaloneBtn: { padding: 6 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '85%' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.4)', alignSelf: 'center', marginTop: 10 },
  content: { padding: 20, paddingTop: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  eyebrow: { fontSize: 10, fontWeight: '600', letterSpacing: 0.5 },
  title: { fontSize: 19, fontWeight: '500', letterSpacing: -0.3, lineHeight: 24, marginBottom: 6 },
  short: { fontSize: 13.5, lineHeight: 19, marginBottom: 12, fontStyle: 'italic' },
  long: { fontSize: 14, lineHeight: 21 },
  sectionLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.5, marginTop: 18, marginBottom: 8 },
  bulletRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginBottom: 8 },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
  bulletText: { flex: 1, fontSize: 13, lineHeight: 19 },
  limitsBox: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 8 },
  limitRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  limitDot: { fontSize: 14, fontWeight: '700', minWidth: 12 },
  limitText: { flex: 1, fontSize: 12.5, lineHeight: 18 },
  example: { fontSize: 12.5, lineHeight: 18, fontStyle: 'italic' },
  closeBtn: { padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', marginTop: 22 },
  closeText: { fontSize: 13, fontWeight: '500' },
});
