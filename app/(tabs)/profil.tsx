import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme, radii } from '@/theme/useTheme';
import { Avatar } from '@/components/Avatar';
import { useSettingsStore } from '@/store/settingsStore';
import { Icon } from '@/components/Icon';

export default function ProfilScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const themePref = useSettingsStore((s) => s.themePref);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const readingLevel = useSettingsStore((s) => s.readingLevel);

  const themeLabel = themePref === 'system' ? 'Folgt System' : themePref === 'light' ? 'Hell' : 'Dunkel';
  const notifLabel = notificationsEnabled ? 'Aktiv für abonnierte Themen' : 'Deaktiviert';
  const lesestufeLabel = readingLevel === 'standard' ? 'Standard' : readingLevel === 'einfach' ? 'Einfache Sprache' : 'Junior-Modus';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Profil</Text>
          <Text style={[styles.sub, { color: colors.textTertiary }]}>Konto, Einstellungen, App-Info</Text>
        </View>

        <View style={[styles.userCard, { backgroundColor: colors.bgSecondary }]}>
          <Avatar initials="JS" tint="av-info" size={48} />
          <View>
            <Text style={[styles.userName, { color: colors.textPrimary }]}>jes</Text>
            <Text style={[styles.userEmail, { color: colors.textTertiary }]}>jesper.sangf1@gmail.com</Text>
          </View>
        </View>

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>EINSTELLUNGEN</Text>
        <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
          <SettingRow title="Push-Benachrichtigungen" value={notifLabel} onPress={() => router.push('/settings/notifications')} first />
          <SettingRow title="Erscheinungsbild" value={themeLabel} onPress={() => router.push('/settings/theme')} />
          <SettingRow title="Lesestufe" value={lesestufeLabel} onPress={() => router.push('/settings/lesestufe')} />
          <SettingRow title="Datenquellen anzeigen" value="Standardmäßig in Detailansicht" last />
        </View>

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>KONTO & ERWEITERUNGEN</Text>
        <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
          <SettingRow title="Erweiterungen" value="Newsletter, API-Zugang, Browser-Extension" onPress={() => router.push('/erweiterungen')} first />
          <SettingRow title="Konto exportieren" value="Folgt-Liste, Notizen, Einstellungen" last />
        </View>

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>ÜBER DIE APP</Text>
        <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
          <SettingRow title="Wie diese App funktioniert" value="Quellen, Pipeline, Prinzipien" onPress={() => router.push('/settings/about')} first />
          <SettingRow title="Impressum" value="—" onPress={() => router.push('/settings/imprint')} last />
        </View>

        <Text style={[styles.foot, { color: colors.textTertiary }]}>
          Suche, Folgen-Liste und Werkzeuge findest du unten in der Tab-Leiste.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({
  title, value, onPress, first, last,
}: { title: string; value: string; onPress?: () => void; first?: boolean; last?: boolean }) {
  const { colors } = useTheme();
  const Tag: any = onPress ? Pressable : View;
  return (
    <Tag
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={title}
      style={({ pressed }: { pressed?: boolean }) => [
        styles.row,
        {
          backgroundColor: pressed ? colors.bgSecondary : 'transparent',
          borderBottomColor: colors.borderTertiary,
          borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[styles.rowValue, { color: colors.textSecondary }]}>{value}</Text>
      </View>
      {onPress ? <Icon name="chevron" color={colors.textTertiary} size={16} /> : null}
    </Tag>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  header: { marginBottom: 22 },
  title: { fontSize: 22, fontWeight: '500', letterSpacing: -0.5, lineHeight: 26 },
  sub: { fontSize: 12, marginTop: 6 },
  userCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 10, marginBottom: 24 },
  userName: { fontSize: 15, fontWeight: '500' },
  userEmail: { fontSize: 12, marginTop: 2 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginTop: 8, marginBottom: 10, letterSpacing: 0.4 },
  list: { borderRadius: radii.card, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 8, marginHorizontal: -8, gap: 8 },
  rowTitle: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  rowValue: { fontSize: 12, lineHeight: 17 },
  foot: { fontSize: 11, lineHeight: 16, fontStyle: 'italic', marginTop: 24, textAlign: 'center' },
});
