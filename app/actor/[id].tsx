import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { Avatar } from '@/components/Avatar';
import { useLiveActors } from '@/hooks/useLiveActors';

export default function ActorProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();

  const { actors: liveList, loading: liveLoading } = useLiveActors();
  const liveActor = useMemo(() => liveList.find((x) => x.id === id), [liveList, id]);

  if (liveActor) {
    // Live-Akteur aus Backend rendern (Parteien, Ministerien, Institutionen)
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
              <Icon name="back" color={colors.textSecondary} size={18} />
              <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
            </Pressable>
          </View>
          <View style={styles.hero}>
            <Avatar initials={liveActor.initials} tint={liveActor.tint as any} size={64} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.textPrimary }]}>{liveActor.name}</Text>
              <Text style={[styles.role, { color: colors.textTertiary }]}>{liveActor.role}</Text>
            </View>
          </View>

          <Text style={[styles.desc, { color: colors.textSecondary, marginTop: 16 }]}>
            {liveActor.description}
          </Text>

          {liveActor.stats?.length > 0 ? (
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
              {liveActor.stats.map((s, i) => (
                <View key={i} style={{ paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderTertiary, minWidth: 100 }}>
                  <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary }}>{s.v}</Text>
                  <Text style={{ fontSize: 10.5, letterSpacing: 0.3, color: colors.textTertiary, marginTop: 2 }}>{s.l}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {liveActor.source?.url ? (
            <Pressable
              onPress={() => Linking.openURL(liveActor.source.url!).catch(() => {})}
              style={{ marginTop: 22, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderTertiary }}
            >
              <Text style={{ fontSize: 11, letterSpacing: 0.4, color: colors.textTertiary, marginBottom: 4 }}>QUELLE</Text>
              <Text style={{ fontSize: 13, color: colors.textInfo }}>{liveActor.source.name}</Text>
              <Text style={{ fontSize: 11, color: colors.textTertiary, marginTop: 2 }}>{liveActor.source.url}</Text>
            </Pressable>
          ) : null}

          <Text style={{ fontSize: 11, lineHeight: 16, fontStyle: 'italic', color: colors.textTertiary, marginTop: 22 }}>
            Profil aggregiert aus offiziellen Tier-1-Quellen — Mandate über abgeordnetenwatch.de, Aktivität über Pressemitteilungen.
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
            <Icon name="back" color={colors.textSecondary} size={18} />
            <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
          </Pressable>
        </View>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{id}</Text>
        <Text style={[styles.role, { color: colors.textTertiary }]}>
          {liveLoading ? 'Profil wird geladen …' : 'Profil noch nicht aggregiert'}
        </Text>
        <Text style={[styles.desc, { color: colors.textSecondary, marginTop: 16 }]}>
          Für diesen Akteur liegen noch keine strukturierten Daten vor. Sobald Quellen erfasst sind,
          erscheint hier ein vollständiges Profil mit aktiven Themen, Stellungnahmen und Aktivitätsverlauf.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 14 },
  followBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  followText: { fontSize: 12, fontWeight: '500' },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '500', letterSpacing: -0.5, lineHeight: 28, marginBottom: 3 },
  role: { fontSize: 12, letterSpacing: 0.2 },
  desc: { fontSize: 14, lineHeight: 21, marginTop: 18 },
  statsRow: { flexDirection: 'row', gap: 8, marginTop: 18 },
  stat: { flex: 1, padding: 12, borderRadius: 10 },
  statV: { fontSize: 18, fontWeight: '500', letterSpacing: -0.4, lineHeight: 22 },
  statL: { fontSize: 11, marginTop: 4 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginTop: 26, marginBottom: 10, letterSpacing: 0.4 },
  topicRow: { paddingVertical: 12, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: 6 },
  topicTitle: { fontSize: 13, fontWeight: '500', marginBottom: 4 },
  topicStatus: { fontSize: 12, lineHeight: 17 },
  stmtRow: { paddingVertical: 12 },
  stmtMeta: { fontSize: 11, marginBottom: 6, letterSpacing: 0.4 },
  stmtQuote: { fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 14, lineHeight: 20 },
});
