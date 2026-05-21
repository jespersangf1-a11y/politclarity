import React from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { useSettingsStore } from '@/store/settingsStore';
import { ScreenHeader } from '@/components/ScreenHeader';

const DAYS: Array<{ k: 'mon'|'tue'|'wed'|'thu'|'fri'|'sat'|'sun'; l: string }> = [
  { k: 'mon', l: 'Mo' }, { k: 'tue', l: 'Di' }, { k: 'wed', l: 'Mi' },
  { k: 'thu', l: 'Do' }, { k: 'fri', l: 'Fr' }, { k: 'sat', l: 'Sa' }, { k: 'sun', l: 'So' },
];

const TYPES: Array<{ k: keyof ReturnType<typeof useSettingsStore.getState>['notificationPrefs']['types']; l: string; sub: string }> = [
  { k: 'gesetzgebung', l: 'Gesetzgebung', sub: 'Bundestag, Bundesrat, EU-Trilog, Verkündungen' },
  { k: 'urteile', l: 'Urteile', sub: 'BVerfG, BVerwG, EuGH, höchstrichterlich' },
  { k: 'wahlen', l: 'Wahlen', sub: 'Wahltermine, Volksentscheide, Verbotsverfahren' },
  { k: 'reden', l: 'Reden', sub: 'Regierungserklärungen, Schlüsselauftritte' },
  { k: 'personalien', l: 'Personalien', sub: 'Nominierungen, Rücktritte, Wechsel' },
  { k: 'internationales', l: 'Internationales', sub: 'Gipfel, Verträge, Verhandlungen' },
];

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const enabled = useSettingsStore((s) => s.notificationsEnabled);
  const setEnabled = useSettingsStore((s) => s.setNotificationsEnabled);
  const prefs = useSettingsStore((s) => s.notificationPrefs);
  const setPrefs = useSettingsStore((s) => s.setNotificationPrefs);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Benachrichtigungen" />

        <View style={[styles.row, { borderColor: colors.borderTertiary }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>Push für abonnierte Themen</Text>
            <Text style={[styles.desc, { color: colors.textSecondary }]}>
              Wir benachrichtigen nur bei substantiellen Änderungen, nicht bei jedem Update.
            </Text>
          </View>
          <Switch value={enabled} onValueChange={setEnabled} trackColor={{ true: colors.textInfo, false: colors.borderSecondary }} />
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>NACHRICHTEN-LOGIK</Text>
        <View style={[styles.toggleCard, { borderColor: colors.borderTertiary, opacity: enabled ? 1 : 0.4 }]}>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleLabel, { color: colors.textPrimary }]}>Nur substantielle Änderungen</Text>
              <Text style={[styles.toggleDesc, { color: colors.textSecondary }]}>
                Nur Verfahrensstufen, Tier-1-Quellen oder größere Verschiebungen, keine Wiederholungen.
              </Text>
            </View>
            <Switch
              value={prefs.substantialOnly}
              onValueChange={(v) => setPrefs({ substantialOnly: v })}
              disabled={!enabled}
              trackColor={{ true: colors.textInfo, false: colors.borderSecondary }}
            />
          </View>
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>NACH KATEGORIEN</Text>
        <Text style={[styles.body, { color: colors.textTertiary, marginBottom: 8 }]}>
          Welche Aktivitätstypen sollen Push auslösen?
        </Text>
        <View style={[styles.list, { borderColor: colors.borderTertiary, opacity: enabled ? 1 : 0.4 }]}>
          {TYPES.map((t, i) => (
            <View
              key={t.k}
              style={[
                styles.typeRow,
                i < TYPES.length - 1 ? { borderBottomColor: colors.borderTertiary, borderBottomWidth: StyleSheet.hairlineWidth } : null,
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.typeLabel, { color: colors.textPrimary }]}>{t.l}</Text>
                <Text style={[styles.typeSub, { color: colors.textTertiary }]}>{t.sub}</Text>
              </View>
              <Switch
                value={prefs.types[t.k]}
                onValueChange={(v) => setPrefs({ types: { [t.k]: v } as any })}
                disabled={!enabled}
                trackColor={{ true: colors.textInfo, false: colors.borderSecondary }}
              />
            </View>
          ))}
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>WÖCHENTLICHER DIGEST</Text>
        <View style={[styles.toggleCard, { borderColor: colors.borderTertiary, opacity: enabled ? 1 : 0.4 }]}>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleLabel, { color: colors.textPrimary }]}>Wochen-Zusammenfassung</Text>
              <Text style={[styles.toggleDesc, { color: colors.textSecondary }]}>
                Eine Push-Nachricht pro Woche mit den wichtigsten Statusveränderungen.
              </Text>
            </View>
            <Switch
              value={prefs.weeklyDigest}
              onValueChange={(v) => setPrefs({ weeklyDigest: v })}
              disabled={!enabled}
              trackColor={{ true: colors.textInfo, false: colors.borderSecondary }}
            />
          </View>
          {prefs.weeklyDigest ? (
            <>
              <Text style={[styles.subLabel, { color: colors.textTertiary }]}>WOCHENTAG</Text>
              <View style={styles.daysRow}>
                {DAYS.map((d) => {
                  const active = prefs.digestDay === d.k;
                  return (
                    <Pressable
                      key={d.k}
                      onPress={() => setPrefs({ digestDay: d.k })}
                      disabled={!enabled}
                      style={({ pressed }) => [
                        styles.dayChip,
                        {
                          backgroundColor: active ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
                          borderColor: active ? colors.textPrimary : colors.borderTertiary,
                        },
                      ]}
                    >
                      <Text style={[styles.dayText, { color: active ? colors.bgPrimary : colors.textPrimary }]}>{d.l}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={[styles.subLabel, { color: colors.textTertiary }]}>UHRZEIT</Text>
              <View style={styles.daysRow}>
                {[7, 8, 12, 18].map((h) => {
                  const active = prefs.digestHour === h;
                  return (
                    <Pressable
                      key={h}
                      onPress={() => setPrefs({ digestHour: h })}
                      disabled={!enabled}
                      style={({ pressed }) => [
                        styles.dayChip,
                        {
                          backgroundColor: active ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
                          borderColor: active ? colors.textPrimary : colors.borderTertiary,
                          minWidth: 56,
                        },
                      ]}
                    >
                      <Text style={[styles.dayText, { color: active ? colors.bgPrimary : colors.textPrimary }]}>{h}:00</Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : null}
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>RUHEZEITEN</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Aktuell: {String(prefs.quietStart).padStart(2, '0')}:00–{String(prefs.quietEnd).padStart(2, '0')}:00.
          Während dieser Zeit werden Push-Nachrichten still zugestellt und am Morgen gebündelt.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  desc: { fontSize: 12, lineHeight: 18 },
  tag: { fontSize: 11, fontWeight: '500', marginTop: 26, marginBottom: 10, letterSpacing: 0.4 },
  body: { fontSize: 13, lineHeight: 19 },
  toggleCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 14 },
  toggleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  toggleLabel: { fontSize: 13.5, fontWeight: '500', marginBottom: 4 },
  toggleDesc: { fontSize: 12, lineHeight: 17 },
  subLabel: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, marginTop: 14, marginBottom: 8 },
  daysRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dayChip: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, minWidth: 38, alignItems: 'center' },
  dayText: { fontSize: 12, fontWeight: '500' },
  list: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12 },
  typeLabel: { fontSize: 13, fontWeight: '500', marginBottom: 2 },
  typeSub: { fontSize: 11, lineHeight: 15 },
});
