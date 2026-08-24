import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme, typography } from '@/theme/useTheme';
import { Avatar } from '@/components/Avatar';
import { useLiveActors } from '@/hooks/useLiveActors';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useFollowStore } from '@/store/followStore';
import { FollowButton } from '@/components/ui/FollowButton';

export default function ActorProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const isFollowingActor = useFollowStore((s) => s.isFollowingActor);
  const toggleActor = useFollowStore((s) => s.toggleActor);

  const { actors: liveList, loading: liveLoading } = useLiveActors();
  const liveActor = useMemo(() => liveList.find((x) => x.id === id), [liveList, id]);

  if (liveActor) {
    // Live-Akteur aus Backend rendern (Parteien, Ministerien, Institutionen)
    const followed = isFollowingActor(liveActor.id);
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <ScreenHeader
            title=""
            backLabel="Zurück"
            onBack={() => router.back()}
            rightActions={<FollowButton following={followed} onPress={() => toggleActor(liveActor.id)} entity="akteur" />}
          />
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
              accessibilityRole="button"
              accessibilityLabel={`Quelle: ${liveActor.source.name}`}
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
      <View style={styles.notFoundHeader}>
        <ScreenHeader title="" onBack={() => router.back()} />
      </View>
      <EmptyState
        illustration="search"
        title={liveLoading ? 'Profil wird geladen …' : 'Profil noch nicht aggregiert'}
        body={
          liveLoading
            ? `Lade Profildaten für „${id}" …`
            : `Für diesen Akteur (${id}) liegen noch keine strukturierten Daten vor. Sobald Quellen erfasst sind, erscheint hier ein vollständiges Profil mit aktiven Themen, Stellungnahmen und Aktivitätsverlauf.`
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  notFoundHeader: { paddingHorizontal: 20, paddingTop: 14 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 8 },
  title: { ...typography.screenTitle, marginBottom: 3 },
  role: { fontSize: 12, letterSpacing: 0.2 },
  desc: { fontSize: 14, lineHeight: 21, marginTop: 18 },
});
