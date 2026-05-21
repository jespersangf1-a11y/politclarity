import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { Icon, IconName } from '@/components/Icon';

interface ToolItem {
  label: string;
  desc: string;
  icon: IconName;
  route: string;
  badge?: string;
}

interface ToolGroup {
  label: string;
  intro: string;
  items: ToolItem[];
}

const GROUPS: ToolGroup[] = [
  {
    label: 'RECHERCHIEREN',
    intro: 'Tiefer eintauchen, eigene Notizen halten, Quellen finden.',
    items: [
      { label: 'Frag POLITclarity', desc: 'Chat ausschließlich aus erfassten Quellen', icon: 'speech', route: '/chat' },
      { label: 'Recherche-Notizen', desc: 'Status-Snapshots mit Notiz und Markdown-Export', icon: 'doc', route: '/bookmarks' },
      { label: 'Akteurs-Vergleich', desc: 'Zwei Profile direkt nebeneinander', icon: 'user', route: '/vergleich' },
      { label: 'Politiker:innen-Profile', desc: 'Steckbriefe, Positionen, Abstimmungsverhalten', icon: 'user', route: '/politicians' },
    ],
  },
  {
    label: 'AKTIV WERDEN',
    intro: 'Konkret etwas tun: prüfen, was dich betrifft, mitmachen, mitwählen.',
    items: [
      { label: 'Wahlkreis-Modus', desc: 'Was machen deine Abgeordneten?', icon: 'ballot', route: '/wahlkreis' },
      { label: 'Bist du betroffen?', desc: 'Konkrete Auswirkungen aktueller Vorhaben', icon: 'info', route: '/betroffen' },
      { label: 'Auf welcher Seite stehe ich?', desc: 'Übereinstimmung mit Akteuren bei Vorhaben', icon: 'ballot', route: '/o-mat' },
      { label: 'Petitionen', desc: 'Aktive Bundestags-Petitionen, verknüpft mit Themen', icon: 'doc', route: '/petitionen' },
    ],
  },
  {
    label: 'ÜBERBLICK BEHALTEN',
    intro: 'Größere Zusammenhänge sehen — über einzelne Themen hinaus.',
    items: [
      { label: 'Akute Lage', desc: 'Was sich in den letzten Stunden bewegt hat', icon: 'alert', route: '/akut', badge: 'live' },
      { label: 'Daten-Frische', desc: 'Wie aktuell jedes Thema ist, mit Prüf-Plan', icon: 'info', route: '/frische', badge: 'neu' },
      { label: 'Themen-Graph', desc: 'Wie Vorhaben miteinander verknüpft sind', icon: 'tree', route: '/graph' },
      { label: 'Wer stimmt mit wem?', desc: 'Abstimmungs-Matrix der Fraktionen', icon: 'grid', route: '/matrix' },
      { label: 'Förderungs-Tracker', desc: 'Wer bekommt wieviel Geld vom Staat', icon: 'doc', route: '/foerderungen' },
    ],
  },
  {
    label: 'EINORDNEN',
    intro: 'Wo Medien stehen, was andere Länder machen, wie Verfahren ablaufen.',
    items: [
      { label: 'Vertiefen-Bibliothek', desc: 'Kuratierte Lektüren — Studien, Urteile, Erklärer', icon: 'doc', route: '/bibliothek' },
      { label: 'Medien einordnen', desc: 'Eigene Quellen analysieren — Tiefe und Fokus selbst wählen', icon: 'speech', route: '/medien' },
      { label: 'Mein Medien-Archiv', desc: 'Gespeicherte Analysen mit eigenen Notizen', icon: 'doc', route: '/medien-archiv', badge: 'neu' },
      { label: 'Medienkompass', desc: 'Wo Medien politisch stehen, wie verlässlich', icon: 'globe', route: '/medienkompass' },
      { label: 'Andere Länder', desc: 'EU-/internationale Vergleiche zu deutschen Vorhaben', icon: 'globe', route: '/vergleich-laender' },
      { label: 'Politikbildung in 2 Min', desc: 'Wie politische Verfahren wirklich ablaufen', icon: 'info', route: '/erklaer' },
      { label: 'Glossar', desc: 'Politische und rechtliche Begriffe', icon: 'doc', route: '/glossar' },
    ],
  },
];

export default function WerkzeugeTab() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.brand, { color: colors.textTertiary }]}>POLITCLARITY</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Werkzeuge</Text>
          <Text style={[styles.sub, { color: colors.textTertiary }]}>
            Alles, was über die Übersicht hinaus geht — recherchieren, einordnen, aktiv werden.
          </Text>
        </View>

        {GROUPS.map((g, gi) => (
          <View key={g.label} style={{ marginBottom: gi < GROUPS.length - 1 ? 24 : 8 }}>
            <Text style={[styles.groupLabel, { color: colors.textTertiary }]}>{g.label}</Text>
            <Text style={[styles.groupIntro, { color: colors.textSecondary }]}>{g.intro}</Text>
            <View style={styles.tilesGrid}>
              {g.items.map((item) => (
                <Pressable
                  key={item.route}
                  onPress={() => router.push(item.route as any)}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  style={({ pressed }) => [
                    styles.tile,
                    {
                      backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary,
                      borderColor: colors.borderTertiary,
                    },
                  ]}
                >
                  <View style={[styles.tileIconCircle, { backgroundColor: colors.bgPrimary }]}>
                    <Icon name={item.icon} color={colors.textPrimary} size={16} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.tileHead}>
                      <Text style={[styles.tileLabel, { color: colors.textPrimary }]}>{item.label}</Text>
                      {item.badge ? (
                        <Text
                          style={[
                            styles.badge,
                            {
                              color: colors.textInfo,
                              backgroundColor: colors.bgInfo,
                            },
                          ]}
                        >
                          {item.badge.toUpperCase()}
                        </Text>
                      ) : null}
                    </View>
                    <Text style={[styles.tileDesc, { color: colors.textSecondary }]}>{item.desc}</Text>
                  </View>
                  <Icon name="chevron" color={colors.textTertiary} size={14} />
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  header: { marginBottom: 20 },
  brand: { fontSize: 11, fontWeight: '500', letterSpacing: 1.0 },
  title: { fontSize: 28, fontWeight: '500', letterSpacing: -0.7, lineHeight: 32, marginTop: 4 },
  sub: { fontSize: 12.5, lineHeight: 18, marginTop: 8 },
  groupLabel: { fontSize: 11, fontWeight: '500', letterSpacing: 0.5, marginBottom: 4 },
  groupIntro: { fontSize: 12, lineHeight: 17, marginBottom: 12 },
  tilesGrid: { gap: 8 },
  tile: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  tileIconCircle: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  tileHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  tileLabel: { fontSize: 13.5, fontWeight: '500', flex: 1, minWidth: 0 },
  badge: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  tileDesc: { fontSize: 11.5, lineHeight: 16 },
});
