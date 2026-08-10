import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView, Animated } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import {
  UrgencyClass, URGENCY, getFreshnessStatus, ageHuman, ageMinutes, nextScheduledCheck,
} from '@/data/freshness';

// 1. Urgency-Badge (kleines Klassen-Label oben am Topic, tappbar)
export function UrgencyBadge({ urgency, lastCheckedISO }: { urgency: UrgencyClass; lastCheckedISO?: string }) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const cfg = URGENCY[urgency];

  const pulse = React.useRef(new Animated.Value(1)).current;
  React.useEffect(() => {
    if (urgency === 'realtime') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 0.4, duration: 800, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
        ]),
      );
      loop.start();
      return () => loop.stop();
    }
  }, [urgency, pulse]);

  const dotColor =
    cfg.color === 'red' ? colors.live :
    cfg.color === 'amber' ? colors.amber600 :
    cfg.color === 'blue' ? colors.textInfo :
    cfg.color === 'gray' ? colors.textSecondary :
    colors.textTertiary;

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Aktualitätsklasse: ${cfg.label}`}
        style={({ pressed }) => [
          styles.urgencyBadge,
          { backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary, borderColor: colors.borderTertiary },
        ]}
      >
        <Animated.View style={[styles.dot, { backgroundColor: dotColor, opacity: pulse }]} />
        <Text style={[styles.urgencyText, { color: colors.textPrimary }]}>{cfg.label}</Text>
        <Text style={[styles.urgencyFreq, { color: colors.textTertiary }]}>· {cfg.checkFreq}</Text>
      </Pressable>

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={[styles.sheet, { backgroundColor: colors.bgPrimary }]} onPress={(e) => e.stopPropagation()}>
            <View style={styles.handle} />
            <ScrollView contentContainerStyle={styles.sheetContent}>
              <View style={styles.sheetHeader}>
                <View style={[styles.dot, { backgroundColor: dotColor, width: 12, height: 12, borderRadius: 6 }]} />
                <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>Aktualitäts­klasse: {cfg.label}</Text>
              </View>
              <Text style={[styles.sheetShort, { color: colors.textSecondary }]}>{cfg.short}</Text>

              <Text style={[styles.sheetSectionLabel, { color: colors.textTertiary }]}>PRÜF-FREQUENZ</Text>
              <Text style={[styles.sheetBody, { color: colors.textPrimary }]}>{cfg.checkFreq}</Text>

              <Text style={[styles.sheetSectionLabel, { color: colors.textTertiary }]}>BEISPIEL</Text>
              <Text style={[styles.sheetBody, { color: colors.textSecondary }]}>{cfg.example}</Text>

              {lastCheckedISO ? (
                <>
                  <Text style={[styles.sheetSectionLabel, { color: colors.textTertiary }]}>LETZTER CHECK</Text>
                  <Text style={[styles.sheetBody, { color: colors.textPrimary }]}>{ageHuman(lastCheckedISO)} — Nächster geplanter Check: {nextScheduledCheck(urgency, lastCheckedISO)}</Text>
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

// 2. SectionFreshness — kleiner Marker in einer Sektion: Punkt + "geprüft vor X"
export function SectionFreshness({
  lastCheckedISO,
  urgency = 'regular',
  changedRecently,
}: {
  lastCheckedISO?: string;
  urgency?: UrgencyClass;
  changedRecently?: boolean;
}) {
  const { colors } = useTheme();
  if (!lastCheckedISO) return null;
  const cfg = URGENCY[urgency];
  const status = getFreshnessStatus(lastCheckedISO, cfg.staleAfterMin);
  const age = ageHuman(lastCheckedISO);

  const dotColor =
    status === 'fresh' ? colors.teal600 :
    status === 'aging' ? colors.amber600 :
    colors.coral600;

  const label =
    status === 'fresh' ? 'frisch' :
    status === 'aging' ? 'alternd' :
    'veraltet';

  return (
    <View style={styles.sectionRow}>
      <View style={[styles.smallDot, { backgroundColor: dotColor }]} />
      <Text style={[styles.sectionAge, { color: colors.textTertiary }]}>
        geprüft {age} · {label}
      </Text>
      {changedRecently ? (
        <View style={[styles.newPill, { backgroundColor: colors.bgInfo }]}>
          <Text style={[styles.newPillText, { color: colors.textInfo }]}>FRISCH</Text>
        </View>
      ) : null}
    </View>
  );
}

// 3. StaleWarning — wenn deutlich überfällig
export function StaleWarning({
  lastCheckedISO,
  urgency,
}: { lastCheckedISO?: string; urgency: UrgencyClass }) {
  const { colors } = useTheme();
  if (!lastCheckedISO) return null;
  const cfg = URGENCY[urgency];
  const age = ageMinutes(lastCheckedISO);
  if (age <= cfg.staleAfterMin) return null;

  return (
    <View style={[styles.warn, { backgroundColor: colors.bgInfo, borderColor: colors.coral600 }]}>
      <Icon name="alert" color={colors.coral600} size={14} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.warnTitle, { color: colors.coral600 }]}>Diese Daten sind älter als geplant</Text>
        <Text style={[styles.warnText, { color: colors.textPrimary }]}>
          Klasse „{cfg.label}" sieht eine Prüfung {cfg.checkFreq} vor. Letzter Check: {ageHuman(lastCheckedISO)}.
          Hier könnten neue Informationen fehlen.
        </Text>
      </View>
    </View>
  );
}

// 4. SourceFreshness — bei jeder Quelle: wann zuletzt manuell verifiziert
export function SourceFreshness({
  lastVerifiedISO, targetDays,
}: { lastVerifiedISO?: string; targetDays?: number }) {
  const { colors } = useTheme();
  if (!lastVerifiedISO) {
    return (
      <Text style={[styles.srcLine, { color: colors.textTertiary }]}>
        Frische unbekannt
      </Text>
    );
  }
  const ageMin = ageMinutes(lastVerifiedISO);
  const targetMin = (targetDays ?? 30) * 24 * 60;
  const ratio = ageMin / targetMin;

  const status: 'fresh' | 'aging' | 'stale' =
    ratio < 0.5 ? 'fresh' :
    ratio < 1 ? 'aging' :
    'stale';

  const color =
    status === 'fresh' ? colors.teal600 :
    status === 'aging' ? colors.amber600 :
    colors.coral600;

  return (
    <View style={styles.srcWrap}>
      <View style={[styles.smallDot, { backgroundColor: color }]} />
      <Text style={[styles.srcLine, { color: colors.textTertiary }]}>
        Verifiziert {ageHuman(lastVerifiedISO)}
        {targetDays ? ` · Prüf-Intervall ${targetDays} d` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  urgencyBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth, alignSelf: 'flex-start',
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  urgencyText: { fontSize: 11, fontWeight: '500' },
  urgencyFreq: { fontSize: 10 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '85%' },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.4)', alignSelf: 'center', marginTop: 10 },
  sheetContent: { padding: 20, paddingTop: 12 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  sheetTitle: { fontSize: 18, fontWeight: '500', letterSpacing: -0.2 },
  sheetShort: { fontSize: 13.5, lineHeight: 19, marginBottom: 16, fontStyle: 'italic' },
  sheetSectionLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.4, marginTop: 14, marginBottom: 6 },
  sheetBody: { fontSize: 13.5, lineHeight: 19 },
  closeBtn: { padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', marginTop: 22 },
  closeText: { fontSize: 13, fontWeight: '500' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2, marginBottom: 6 },
  smallDot: { width: 6, height: 6, borderRadius: 3 },
  sectionAge: { fontSize: 10.5, letterSpacing: 0.2 },
  newPill: { paddingHorizontal: 5, paddingVertical: 2, borderRadius: 3, marginLeft: 4 },
  newPillText: { fontSize: 8.5, fontWeight: '700', letterSpacing: 0.5 },
  warn: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12, borderRadius: 10, borderWidth: 1, marginVertical: 8 },
  warnTitle: { fontSize: 12, fontWeight: '600', marginBottom: 3, letterSpacing: 0.2 },
  warnText: { fontSize: 11.5, lineHeight: 16 },
  srcWrap: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  srcLine: { fontSize: 10.5 },
});
