import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Avatar } from '@/components/Avatar';
import { useLiveActors, groupActors } from '@/hooks/useLiveActors';

type Group = 'parteien' | 'ministerien' | 'institutionen';

const GROUP_LABEL: Record<Group, string> = {
  parteien: 'Parteien',
  ministerien: 'Ministerien',
  institutionen: 'Institutionen',
};

export default function AkteureListScreen() {
  const { group } = useLocalSearchParams<{ group?: string }>();
  const { colors } = useTheme();
  const router = useRouter();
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

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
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

        {sections.map((section, gi) => (
          <View key={section.id} style={{ marginBottom: gi < sections.length - 1 ? 24 : 0 }}>
            {!validGroup ? (
              <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>{section.label.toUpperCase()}</Text>
            ) : null}
            {section.actors.length === 0 ? (
              <Text style={[styles.empty, { color: colors.textTertiary, borderColor: colors.borderTertiary }]}>
                Aktuell keine {section.label.toLowerCase()} erfasst.
              </Text>
            ) : (
              <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
                {section.actors.map((a, idx) => (
                  <Pressable
                    key={a.id}
                    onPress={() => router.push(`/actor/${a.id}`)}
                    accessibilityRole="button"
                    accessibilityLabel={`Profil von ${a.name} öffnen`}
                    style={({ pressed }) => [
                      styles.row,
                      {
                        backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                        borderBottomColor: colors.borderTertiary,
                        borderBottomWidth: idx < section.actors.length - 1 ? StyleSheet.hairlineWidth : 0,
                      },
                    ]}
                  >
                    <Avatar initials={a.initials} tint={a.tint as any} size={44} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.name, { color: colors.textPrimary }]}>{a.name}</Text>
                      <Text style={[styles.role, { color: colors.textTertiary }]} numberOfLines={1}>{a.role}</Text>
                      <Text style={[styles.topics, { color: colors.textSecondary }]} numberOfLines={2}>{a.description}</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginBottom: 10, letterSpacing: 0.4 },
  list: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 14 },
  name: { fontSize: 14, fontWeight: '500', marginBottom: 2 },
  role: { fontSize: 11, marginBottom: 4, letterSpacing: 0.2 },
  topics: { fontSize: 12, lineHeight: 17 },
  empty: { padding: 24, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, alignItems: 'center', textAlign: 'center', fontSize: 13 },
  emptyText: { fontSize: 13, textAlign: 'center' },
});
