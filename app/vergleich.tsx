import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { actors } from '@/data/actors';
import { topics } from '@/data/topics';
import { Avatar } from '@/components/Avatar';

export default function VergleichScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [aId, setAId] = useState<string>('spd');
  const [bId, setBId] = useState<string>('cdu');
  const [picking, setPicking] = useState<'a' | 'b' | null>(null);

  const a = actors[aId];
  const b = actors[bId];

  const sharedTopics = a && b
    ? a.activeTopics.filter((tid) => b.activeTopics.includes(tid))
    : [];

  const onlyA = a && b ? a.activeTopics.filter((tid) => !b.activeTopics.includes(tid)) : [];
  const onlyB = a && b ? b.activeTopics.filter((tid) => !a.activeTopics.includes(tid)) : [];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Akteurs-Vergleich" subtitle="Zwei Profile direkt nebeneinander" />

        {picking ? (
          <View>
            <Text style={[styles.pickTitle, { color: colors.textPrimary }]}>
              {picking === 'a' ? 'Erster Akteur' : 'Zweiter Akteur'} auswählen
            </Text>
            {Object.values(actors).map((act) => (
              <Pressable
                key={act.id}
                onPress={() => {
                  if (picking === 'a') setAId(act.id);
                  else setBId(act.id);
                  setPicking(null);
                }}
                style={({ pressed }) => [
                  styles.pickRow,
                  {
                    backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                    borderBottomColor: colors.borderTertiary,
                  },
                ]}
              >
                <Avatar initials={act.initials} tint={act.tint} size={32} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.pickName, { color: colors.textPrimary }]}>{act.name}</Text>
                  <Text style={[styles.pickRole, { color: colors.textTertiary }]}>{act.role}</Text>
                </View>
              </Pressable>
            ))}
            <Pressable onPress={() => setPicking(null)} style={[styles.cancelBtn, { borderColor: colors.borderSecondary }]}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Abbrechen</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.heroRow}>
              <Pressable onPress={() => setPicking('a')} style={[styles.heroPick, { borderColor: colors.borderTertiary }]}>
                <Avatar initials={a.initials} tint={a.tint} size={48} />
                <Text style={[styles.heroName, { color: colors.textPrimary }]} numberOfLines={1}>{a.name}</Text>
                <Text style={[styles.heroRole, { color: colors.textTertiary }]} numberOfLines={1}>{a.role}</Text>
                <Text style={[styles.changeLink, { color: colors.textInfo }]}>Ändern</Text>
              </Pressable>
              <View style={[styles.vsCircle, { backgroundColor: colors.bgSecondary }]}>
                <Text style={[styles.vsText, { color: colors.textSecondary }]}>vs</Text>
              </View>
              <Pressable onPress={() => setPicking('b')} style={[styles.heroPick, { borderColor: colors.borderTertiary }]}>
                <Avatar initials={b.initials} tint={b.tint} size={48} />
                <Text style={[styles.heroName, { color: colors.textPrimary }]} numberOfLines={1}>{b.name}</Text>
                <Text style={[styles.heroRole, { color: colors.textTertiary }]} numberOfLines={1}>{b.role}</Text>
                <Text style={[styles.changeLink, { color: colors.textInfo }]}>Ändern</Text>
              </Pressable>
            </View>

            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>KENNZAHLEN</Text>
            <View style={styles.statsTable}>
              {a.stats.map((s, i) => {
                const sb = b.stats[i];
                if (!sb) return null;
                return (
                  <View
                    key={i}
                    style={[
                      styles.statsRow,
                      {
                        borderBottomColor: colors.borderTertiary,
                        borderBottomWidth: i < a.stats.length - 1 ? StyleSheet.hairlineWidth : 0,
                      },
                    ]}
                  >
                    <Text style={[styles.statValueA, { color: colors.textPrimary }]}>{s.v}</Text>
                    <Text style={[styles.statLabel, { color: colors.textTertiary }]}>{s.l}</Text>
                    <Text style={[styles.statValueB, { color: colors.textPrimary }]}>{sb.v}</Text>
                  </View>
                );
              })}
            </View>

            {sharedTopics.length > 0 ? (
              <>
                <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>GEMEINSAME THEMEN</Text>
                <View>
                  {sharedTopics.map((tid) => {
                    const t = topics[tid];
                    if (!t) return null;
                    return (
                      <Pressable
                        key={tid}
                        onPress={() => router.push(`/topic/${tid}`)}
                        style={({ pressed }) => [
                          styles.topicRow,
                          { backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary, borderColor: colors.borderTertiary },
                        ]}
                      >
                        <Text style={[styles.topicTitle, { color: colors.textPrimary }]}>{t.title}</Text>
                        <Text style={[styles.topicStatus, { color: colors.textSecondary }]} numberOfLines={2}>
                          {t.statusSentence.split('.')[0]}.
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}

            {(onlyA.length > 0 || onlyB.length > 0) && (
              <>
                <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>NUR JEWEILS AKTIV</Text>
                <View style={styles.exclusiveRow}>
                  <View style={[styles.exclusiveCol, { backgroundColor: colors.bgSecondary }]}>
                    <Text style={[styles.exclusiveLabel, { color: colors.textTertiary }]}>{a.name}</Text>
                    {onlyA.length > 0 ? onlyA.map((tid) => (
                      <Text key={tid} style={[styles.exclusiveItem, { color: colors.textPrimary }]} numberOfLines={1}>
                        · {topics[tid]?.title || tid}
                      </Text>
                    )) : <Text style={[styles.exclusiveItem, { color: colors.textTertiary }]}>—</Text>}
                  </View>
                  <View style={[styles.exclusiveCol, { backgroundColor: colors.bgSecondary }]}>
                    <Text style={[styles.exclusiveLabel, { color: colors.textTertiary }]}>{b.name}</Text>
                    {onlyB.length > 0 ? onlyB.map((tid) => (
                      <Text key={tid} style={[styles.exclusiveItem, { color: colors.textPrimary }]} numberOfLines={1}>
                        · {topics[tid]?.title || tid}
                      </Text>
                    )) : <Text style={[styles.exclusiveItem, { color: colors.textTertiary }]}>—</Text>}
                  </View>
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  pickTitle: { fontSize: 17, fontWeight: '500', marginBottom: 14, letterSpacing: -0.3 },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  pickName: { fontSize: 14, fontWeight: '500' },
  pickRole: { fontSize: 11.5, marginTop: 2 },
  cancelBtn: { marginTop: 18, paddingVertical: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  cancelText: { fontSize: 13, fontWeight: '500' },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 },
  heroPick: { flex: 1, padding: 14, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', gap: 6 },
  heroName: { fontSize: 14, fontWeight: '500' },
  heroRole: { fontSize: 11, textAlign: 'center' },
  changeLink: { fontSize: 11, fontWeight: '500', marginTop: 4 },
  vsCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  vsText: { fontSize: 11, fontWeight: '500', letterSpacing: 0.4 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginTop: 22, marginBottom: 10, letterSpacing: 0.4 },
  statsTable: { },
  statsRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  statValueA: { flex: 1, fontSize: 18, fontWeight: '500', textAlign: 'left', letterSpacing: -0.3 },
  statLabel: { flex: 1, fontSize: 11, textAlign: 'center', letterSpacing: 0.2 },
  statValueB: { flex: 1, fontSize: 18, fontWeight: '500', textAlign: 'right', letterSpacing: -0.3 },
  topicRow: { padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 8 },
  topicTitle: { fontSize: 13, fontWeight: '500', marginBottom: 4 },
  topicStatus: { fontSize: 12, lineHeight: 17 },
  exclusiveRow: { flexDirection: 'row', gap: 8 },
  exclusiveCol: { flex: 1, padding: 12, borderRadius: 10, gap: 6 },
  exclusiveLabel: { fontSize: 11, fontWeight: '500', letterSpacing: 0.4, marginBottom: 4 },
  exclusiveItem: { fontSize: 12, lineHeight: 17 },
});
