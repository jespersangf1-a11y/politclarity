import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { actors } from '@/data/actors';
import { topics } from '@/data/topics';
import { useFollowStore } from '@/store/followStore';
import { Icon } from '@/components/Icon';
import { Avatar } from '@/components/Avatar';
import { ActivityChart } from '@/components/viz/ActivityChart';
import { PositionDriftChart } from '@/components/actor/PositionDriftChart';
import { driftDataByActor } from '@/data/positionDrift';

export default function ActorProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const isFollowing = useFollowStore((s) => s.isFollowingActor);
  const toggleActor = useFollowStore((s) => s.toggleActor);

  const a = actors[id || ''];

  if (!a) {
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
          <Text style={[styles.role, { color: colors.textTertiary }]}>Profil noch nicht aggregiert</Text>
          <Text style={[styles.desc, { color: colors.textSecondary, marginTop: 16 }]}>
            Für diesen Akteur liegen noch keine strukturierten Daten vor. Sobald Quellen erfasst sind,
            erscheint hier ein vollständiges Profil mit aktiven Themen, Stellungnahmen und Aktivitätsverlauf.
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const followed = isFollowing(a.id);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
            <Icon name="back" color={colors.textSecondary} size={18} />
            <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
          </Pressable>
          <Pressable
            onPress={() => toggleActor(a.id)}
            style={[
              styles.followBtn,
              {
                backgroundColor: followed ? colors.textPrimary : 'transparent',
                borderColor: followed ? colors.textPrimary : colors.borderSecondary,
              },
            ]}
            hitSlop={6}
          >
            <Icon
              name={followed ? 'check' : 'plus'}
              color={followed ? colors.bgPrimary : colors.textPrimary}
              size={14}
            />
            <Text
              style={[styles.followText, { color: followed ? colors.bgPrimary : colors.textPrimary }]}
            >
              {followed ? 'Folge ich' : 'Folgen'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Avatar initials={a.initials} tint={a.tint} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{a.name}</Text>
            <Text style={[styles.role, { color: colors.textTertiary }]}>{a.role}</Text>
          </View>
        </View>

        <Text style={[styles.desc, { color: colors.textSecondary }]}>{a.description}</Text>

        <View style={styles.statsRow}>
          {a.stats.map((s, i) => (
            <View key={i} style={[styles.stat, { backgroundColor: colors.bgSecondary }]}>
              <Text style={[styles.statV, { color: colors.textPrimary }]}>{s.v}</Text>
              <Text style={[styles.statL, { color: colors.textTertiary }]}>{s.l}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>AKTIVITÄT · LETZTE 7 TAGE</Text>
        <ActivityChart values={a.activity} labels={a.activityLabels} />

        {driftDataByActor[a.id] && driftDataByActor[a.id].length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>POSITION IM ZEITVERLAUF</Text>
            <Text style={[{ fontSize: 11.5, lineHeight: 16, marginBottom: 10, color: colors.textTertiary }]}>
              Wie sich die Position dieses Akteurs zu einzelnen Vorhaben in den letzten Monaten entwickelt hat.
            </Text>
            {driftDataByActor[a.id].map((series, i) => (
              <PositionDriftChart key={i} topic={series.topic} points={series.points} />
            ))}
          </>
        ) : null}

        {a.activeTopics.length > 0 && (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>AKTIVE THEMEN</Text>
            <View>
              {a.activeTopics.map((tid, i) => {
                const t = topics[tid];
                if (!t) return null;
                return (
                  <Pressable
                    key={tid}
                    onPress={() => router.push(`/topic/${tid}`)}
                    style={({ pressed }) => [
                      styles.topicRow,
                      {
                        backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                        borderBottomColor: colors.borderTertiary,
                        borderBottomWidth: i < a.activeTopics.length - 1 ? StyleSheet.hairlineWidth : 0,
                      },
                    ]}
                  >
                    <Text style={[styles.topicTitle, { color: colors.textPrimary }]}>{t.title}</Text>
                    <Text style={[styles.topicStatus, { color: colors.textSecondary }]}>
                      {t.statusSentence.split('.')[0]}.
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        {a.statements.length > 0 && (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>JÜNGSTE STELLUNGNAHMEN</Text>
            <View>
              {a.statements.map((s, i) => (
                <View
                  key={i}
                  style={[
                    styles.stmtRow,
                    i < a.statements.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.borderTertiary,
                    },
                  ]}
                >
                  <Text style={[styles.stmtMeta, { color: colors.textTertiary }]}>{s.meta.toUpperCase()}</Text>
                  <Text style={[styles.stmtQuote, { color: colors.textPrimary }]}>„{s.quote}"</Text>
                </View>
              ))}
            </View>
          </>
        )}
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
