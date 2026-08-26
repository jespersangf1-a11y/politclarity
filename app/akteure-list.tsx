import React, { useCallback, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Avatar } from '@/components/Avatar';
import { useLiveActors, groupActors } from '@/hooks/useLiveActors';
import type { BackendActor } from '@/data/dataService';

type Group = 'parteien' | 'ministerien' | 'institutionen';

const GROUP_LABEL: Record<Group, string> = {
  parteien: 'Parteien',
  ministerien: 'Ministerien',
  institutionen: 'Institutionen',
};

type FlatItem =
  | { kind: 'sectionHeader'; key: string; label: string; spaced: boolean }
  | { kind: 'sectionEmpty'; key: string; label: string }
  | { kind: 'actor'; key: string; actor: BackendActor; isFirst: boolean; isLast: boolean };

// Extrahierte, memoizte Zeilen-Komponente: navigiert selbst (statt eine
// per-Item-Closure vom Elternteil zu bekommen), damit die Props zwischen
// FlatList-Renders stabil bleiben und React.memo tatsächlich greift.
const ActorRow = React.memo(function ActorRow({
  actor,
  isFirst,
  isLast,
}: {
  actor: BackendActor;
  isFirst: boolean;
  isLast: boolean;
}) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(`/actor/${actor.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`Profil von ${actor.name} öffnen`}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? colors.bgSecondary : 'transparent',
          borderColor: colors.borderTertiary,
          borderLeftWidth: StyleSheet.hairlineWidth,
          borderRightWidth: StyleSheet.hairlineWidth,
          borderTopWidth: isFirst ? StyleSheet.hairlineWidth : 0,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderTopLeftRadius: isFirst ? 10 : 0,
          borderTopRightRadius: isFirst ? 10 : 0,
          borderBottomLeftRadius: isLast ? 10 : 0,
          borderBottomRightRadius: isLast ? 10 : 0,
        },
      ]}
    >
      <Avatar initials={actor.initials} tint={actor.tint as any} size={44} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.name, { color: colors.textPrimary }]}>{actor.name}</Text>
        <Text style={[styles.role, { color: colors.textTertiary }]} numberOfLines={1}>{actor.role}</Text>
        <Text style={[styles.topics, { color: colors.textSecondary }]} numberOfLines={2}>{actor.description}</Text>
      </View>
    </Pressable>
  );
});

export default function AkteureListScreen() {
  const { group } = useLocalSearchParams<{ group?: string }>();
  const { colors } = useTheme();
  const { actors: liveActors, loading, error } = useLiveActors();

  const grouped = useMemo(() => groupActors(liveActors), [liveActors]);

  const validGroup = (group === 'parteien' || group === 'ministerien' || group === 'institutionen') ? group as Group : null;

  const sections = useMemo(() => {
    if (validGroup) return [{ id: validGroup, label: GROUP_LABEL[validGroup], actors: grouped[validGroup] }];
    return [
      { id: 'parteien' as Group, label: 'Parteien', actors: grouped.parteien },
      { id: 'ministerien' as Group, label: 'Ministerien', actors: grouped.ministerien },
      { id: 'institutionen' as Group, label: 'Institutionen', actors: grouped.institutionen },
    ];
  }, [grouped, validGroup]);

  // Flach abgebildete Section+Row-Liste für FlatList: der Section-Header (nur
  // ohne validGroup-Filter sichtbar) und die "keine Einträge"-Zeile pro Section
  // ersetzen den früheren verschachtelten `.map()`-in-`.map()`-Aufbau.
  const flatData = useMemo<FlatItem[]>(() => {
    const out: FlatItem[] = [];
    sections.forEach((section, si) => {
      if (!validGroup) {
        out.push({ kind: 'sectionHeader', key: `h-${section.id}`, label: section.label, spaced: si > 0 });
      }
      if (section.actors.length === 0) {
        out.push({ kind: 'sectionEmpty', key: `e-${section.id}`, label: section.label });
      } else {
        section.actors.forEach((a, idx) => {
          out.push({
            kind: 'actor',
            key: `a-${section.id}-${a.id}`,
            actor: a,
            isFirst: idx === 0,
            isLast: idx === section.actors.length - 1,
          });
        });
      }
    });
    return out;
  }, [sections, validGroup]);

  const keyExtractor = useCallback((item: FlatItem) => item.key, []);

  const renderItem = useCallback(
    ({ item }: { item: FlatItem }) => {
      if (item.kind === 'sectionHeader') {
        return (
          <Text style={[styles.sectionTag, { color: colors.textTertiary, marginTop: item.spaced ? 24 : 0 }]}>
            {item.label.toUpperCase()}
          </Text>
        );
      }
      if (item.kind === 'sectionEmpty') {
        return (
          <Text style={[styles.empty, { color: colors.textTertiary, borderColor: colors.borderTertiary }]}>
            Aktuell keine {item.label.toLowerCase()} erfasst.
          </Text>
        );
      }
      return <ActorRow actor={item.actor} isFirst={item.isFirst} isLast={item.isLast} />;
    },
    [colors]
  );

  const header = (
    <>
      <ScreenHeader
        title={validGroup ? GROUP_LABEL[validGroup] : 'Alle Akteure'}
        subtitle={validGroup ? `${sections[0].actors.length} Einträge` : 'Parteien, Ministerien, Institutionen — live'}
      />

      {loading && liveActors.length === 0 ? (
        <View style={{ paddingTop: 40, alignItems: 'center' }}>
          <ActivityIndicator color={colors.textSecondary} />
          <Text style={{ marginTop: 12, color: colors.textTertiary, fontSize: 12 }}>Akteure werden geladen …</Text>
        </View>
      ) : null}

      {error && liveActors.length === 0 ? (
        <View style={[styles.empty, { borderColor: colors.borderTertiary }]}>
          <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
            Backend nicht erreichbar.{'\n'}{error}
          </Text>
        </View>
      ) : null}
    </>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <FlatList
        data={flatData}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={header}
        contentContainerStyle={styles.scroll}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginBottom: 10, letterSpacing: 0.4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 14 },
  name: { fontSize: 14, fontWeight: '500', marginBottom: 2 },
  role: { fontSize: 11, marginBottom: 4, letterSpacing: 0.2 },
  topics: { fontSize: 12, lineHeight: 17 },
  empty: { padding: 24, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, alignItems: 'center', textAlign: 'center', fontSize: 13 },
  emptyText: { fontSize: 13, textAlign: 'center' },
});
