import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Icon } from '@/components/Icon';
import { MethodologyInfo } from '@/components/MethodologyInfo';

const tiers = [
  { l: 'Tier 1', t: 'Offizielle Primärquellen', d: 'Plenarprotokolle, Pressemitteilungen der Regierung, Ministerien-Statements, Verfassungsgerichts-Urteile, EU-Dokumente.', methodKey: 'tier-1' },
  { l: 'Tier 2', t: 'Parteien & Verbände', d: 'Pressemitteilungen, Stellungnahmen, offizielle Positionen.', methodKey: 'tier-2' },
  { l: 'Tier 3', t: 'Medien', d: 'Nachrichtenagenturen, öffentlich-rechtliche, Tageszeitungen — als Kontext, nicht als Beleg.', methodKey: 'tier-3' },
  { l: 'Tier 4', t: 'Direktkommunikation', d: 'Offizielle Social-Media-Accounts von Politiker:innen und Institutionen.', methodKey: 'tier-4' },
];

const principles = [
  { t: 'Status statt Strom', d: 'Pro Thema eine Statusseite, die fortlaufend aktualisiert wird — kein Schlagzeilen-Feed.' },
  { t: 'Quellenkonsens', d: 'Faktische Aussagen erscheinen nur, wenn sie durch mehrere unabhängige Quellen oder eine Tier-1-Quelle belegt sind.' },
  { t: 'Konflikte transparent', d: 'Wenn Quellen sich widersprechen, zeigen wir den Widerspruch — wir lösen ihn nicht stillschweigend auf.' },
  { t: 'Event-getrieben', d: 'Updates entstehen, wenn substantiell Neues reinkommt. Kein Cron, keine künstliche Frische.' },
  { t: 'Lücken sichtbar', d: 'Was wir nicht wissen, markieren wir explizit — Unsicherheit ist kein Makel, sondern Information.' },
  { t: 'Personen vs. Aussagen', d: 'Wir bewerten Behauptungen, nicht Menschen. Wer in einer Frage falsch lag, kann in der nächsten richtig liegen.' },
];

const selectionCriteria = [
  { title: 'Wie wir Topics auswählen', methodKey: 'auswahl-topics', desc: 'Aktive Verfahren mit Tier-1-Quellen und erkennbarer Wirkung.' },
  { title: 'Wie wir Diskurse auswählen', methodKey: 'auswahl-diskurse', desc: 'Debatten ohne formelles Verfahren, aber mit medialer Präsenz.' },
  { title: 'Wie wir Politiker-Profile auswählen', methodKey: 'auswahl-politiker', desc: 'Personen mit messbarem Einfluss auf aktive Vorhaben.' },
];

const transparencyBadges = [
  { title: 'Was bedeutet „in Bewegung"?', methodKey: 'trend-up' },
  { title: 'Wie kommt die Konfidenz zustande?', methodKey: 'confidence-high' },
  { title: 'Was heißt „stark im Diskurs"?', methodKey: 'hotness-hoch' },
  { title: 'Wie wird Pro/Contra zugewiesen?', methodKey: 'position-pro' },
  { title: 'Wie kommt eine Empfehlung „Mit Vorsicht" zustande?', methodKey: 'empfehlung-mit-vorsicht' },
];

export default function AboutScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Wie diese App funktioniert" subtitle="Methodik, Quellen, Schlagseite — offengelegt" />

        <Text style={[styles.lead, { color: colors.textPrimary }]}>
          POLITclarity zeigt politisches Geschehen als Zustand, nicht als Stream. Pro Thema gibt es eine Statusseite,
          die fortlaufend aktualisiert wird. Hier erklären wir, wie das funktioniert — und wo unsere Grenzen liegen.
        </Text>

        <View style={[styles.disclosureBox, { backgroundColor: colors.bgInfo, borderColor: colors.borderInfo }]}>
          <Icon name="info" color={colors.textInfo} size={14} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.disclosureTitle, { color: colors.textInfo }]}>Wer macht das hier?</Text>
            <Text style={[styles.disclosureText, { color: colors.textInfo }]}>
              POLITclarity wird vollautomatisch von einer KI-Pipeline erstellt. Keine Redaktion entscheidet über Topics oder Status-Texte —
              das tun Algorithmen. Wir veröffentlichen die Auswahl-Kriterien und Bias-Tendenzen offen.
            </Text>
          </View>
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>QUELLEN-HIERARCHIE</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Bei Konflikten gewinnt die höhere Stufe. Tier 1 ist immer maßgeblich für Fakten; Tier 2 für Positionen;
          Tier 3 und 4 als Kontext.
        </Text>
        <View style={styles.tiers}>
          {tiers.map((t, i) => (
            <View key={i} style={[styles.tierCard, { backgroundColor: colors.bgSecondary }]}>
              <View style={styles.tierHead}>
                <Text style={[styles.tierLabel, { color: colors.textInfo }]}>{t.l}</Text>
                <MethodologyInfo methodKey={t.methodKey} />
              </View>
              <Text style={[styles.tierTitle, { color: colors.textPrimary }]}>{t.t}</Text>
              <Text style={[styles.tierDesc, { color: colors.textSecondary }]}>{t.d}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>PRINZIPIEN</Text>
        <View>
          {principles.map((p, i) => (
            <View
              key={i}
              style={[
                styles.principleRow,
                { borderBottomColor: colors.borderTertiary, borderBottomWidth: i < principles.length - 1 ? StyleSheet.hairlineWidth : 0 },
              ]}
            >
              <Text style={[styles.principleTitle, { color: colors.textPrimary }]}>{p.t}</Text>
              <Text style={[styles.principleDesc, { color: colors.textSecondary }]}>{p.d}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>WIE DIE DATEN AKTUELL BLEIBEN</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          POLITclarity zieht laufend frische Daten:
        </Text>
        <View style={[styles.notBox, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
          <NotItem text="Beim App-Start werden alle Themen frisch geladen, lokal gecached und stempelten." />
          <NotItem text="Im Hintergrund: alle 2 Minuten ein Bulk-Refresh, solange die App offen ist." />
          <NotItem text="Detail-Seiten refreshen sich nach Urgency-Klasse: 'realtime' alle 5 Min, 'breaking' stündlich, 'active' alle 4–6 h, 'regular' täglich, 'background' wöchentlich." />
          <NotItem text="Pull-to-refresh in der Übersicht zwingt einen sofortigen Update." />
          <NotItem text="Beim App-Resume nach Inaktivität: sofortiger Refresh, damit du keinen veralteten Stand siehst." />
          <NotItem text="Bei Verbindungsverlust läuft die App weiter mit dem letzten lokalen Stand — der Live-Indikator zeigt 'Offline'." />
        </View>
        <Text style={[styles.body, { color: colors.textTertiary, marginTop: 12, fontStyle: 'italic' }]}>
          Der pulsierende Punkt oben in der Übersicht zeigt: grün = live, blau = aktualisiert gerade, rot = offline.
          Tippen springt direkt in den Daten-Frische-Screen.
        </Text>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>AKTUALITÄTSKLASSEN</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Nicht jedes Thema muss gleich oft geprüft werden. Wir teilen Topics in fünf Klassen ein — jede hat ein eigenes Prüfintervall.
        </Text>
        {[
          { key: 'urgency-realtime', label: 'Echtzeit', desc: 'Alle 2–5 Minuten — Plenar-Abstimmungen, Wahltag-Auszählung.' },
          { key: 'urgency-breaking', label: 'Akut', desc: 'Stündlich — frische Urteile, Rücktritte, Vermittlungsausschüsse.' },
          { key: 'urgency-active', label: 'Aktiv', desc: 'Alle 4–6 Stunden — laufende Gesetzgebung, EU-Trilog.' },
          { key: 'urgency-regular', label: 'Regulär', desc: 'Täglich — mittelfristige Vorhaben, Personalien.' },
          { key: 'urgency-background', label: 'Hintergrund', desc: 'Wöchentlich — historische Einordnung, langfristige Programme.' },
        ].map((u) => (
          <BadgeRow key={u.key} title={`${u.label} — ${u.desc}`} methodKey={u.key} />
        ))}
        <Text style={[styles.body, { color: colors.textSecondary, marginTop: 14 }]}>
          Pro Sektion zeigen wir mit Farbpunkt, wie frisch die Daten sind. Wenn etwas älter als das geplante Intervall ist, markieren wir es deutlich.
        </Text>
        <BadgeRow title="Wie funktioniert die Frische pro Sektion?" methodKey="freshness-section" />
        <BadgeRow title="Wann wird eine Quelle erneut verifiziert?" methodKey="freshness-source" />

        <Text style={[styles.tag, { color: colors.textTertiary }]}>WIE WIR AUSWÄHLEN</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Auswahl ist nie neutral. Das hier sind unsere offenen Kriterien:
        </Text>
        {selectionCriteria.map((s, i) => (
          <View key={i} style={[styles.selectionCard, { borderColor: colors.borderTertiary }]}>
            <View style={styles.selectionHead}>
              <Text style={[styles.selectionTitle, { color: colors.textPrimary }]}>{s.title}</Text>
              <MethodologyInfo methodKey={s.methodKey} />
            </View>
            <Text style={[styles.selectionDesc, { color: colors.textSecondary }]}>{s.desc}</Text>
          </View>
        ))}

        <Text style={[styles.tag, { color: colors.textTertiary }]}>UNSERE SCHLAGSEITE</Text>
        <View style={[styles.biasBox, { backgroundColor: colors.bgSecondary, borderColor: colors.amber600 }]}>
          <Text style={[styles.biasTitle, { color: colors.textPrimary }]}>
            Wir haben strukturelle Tendenzen, die wir nicht leugnen:
          </Text>
          <BiasItem text="Tier-Hierarchie bevorzugt institutionalisierte Stimmen über Bewegungen und Initiativen." />
          <BiasItem text="Bundes-Vorgänge sind feinkörniger erfasst als Kommunal- und Landesebene." />
          <BiasItem text="EU-Themen sind weniger granular abgedeckt als deutsche Bundesthemen." />
          <BiasItem text="Sprachfokus Deutsch — Originalquellen in anderen Sprachen werden verzögert." />
          <BiasItem text="Auswahl von Diskurs-Lagern ist redaktioneller als formale Topics." />
          <View style={[styles.biasLinkRow, { borderTopColor: colors.borderTertiary }]}>
            <MethodologyInfo methodKey="bias" inline={false} />
            <Text style={[styles.biasLink, { color: colors.textInfo }]}>Mehr zur Bias-Offenlegung</Text>
          </View>
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>EINSTUFUNGEN ERKLÄRT</Text>
        <Text style={[styles.body, { color: colors.textSecondary, marginBottom: 10 }]}>
          Tippe auf einen Eintrag, um zu sehen, wie die jeweilige Einstufung zustande kommt.
        </Text>
        {transparencyBadges.map((b) => (
          <BadgeRow key={b.methodKey} title={b.title} methodKey={b.methodKey} />
        ))}

        <Text style={[styles.tag, { color: colors.textTertiary }]}>WIE DU KORRIGIEREN KANNST</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Auf jeder Detail-Seite findest du „Fehler oder Lücke melden". Korrekturen gehen ans Pipeline-Team, werden
          geprüft und ggf. ins Update-Log aufgenommen — sichtbar für alle. Wir versprechen, sie nicht stillschweigend zu
          verschwinden zu lassen.
        </Text>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>FINANZIERUNG & ABHÄNGIGKEITEN</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          POLITclarity ist aktuell ein nicht-kommerzielles Vorhaben. Es gibt keine Werbeplätze, keinen Sponsor mit
          inhaltlichem Einfluss, kein Tracking über das Notwendige hinaus. Wenn sich das ändert, wird es hier dokumentiert.
        </Text>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>WAS DIESE APP NICHT IST</Text>
        <View style={[styles.notBox, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
          <NotItem text="Kein Ersatz für eigene Recherche — wir kuratieren, du entscheidest." />
          <NotItem text="Kein Faktencheck-Endgericht — wir markieren, wo Aussagen belegt, bestritten oder unbelegt sind." />
          <NotItem text="Keine Empfehlung zum Wahlverhalten — wir bewerten Aussagen, nicht Menschen oder Parteien." />
          <NotItem text="Keine Sicherheitsgarantie — KI-Pipelines machen Fehler. Bitte melde sie." />
        </View>

        <Text style={[styles.version, { color: colors.textTertiary }]}>Version 1.0.0 — Methodik-Stand 05/2026</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function BiasItem({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.biasItem}>
      <Text style={[styles.biasDot, { color: colors.amber600 }]}>!</Text>
      <Text style={[styles.biasText, { color: colors.textPrimary }]}>{text}</Text>
    </View>
  );
}

function NotItem({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.notItem}>
      <Text style={[styles.notDot, { color: colors.textTertiary }]}>—</Text>
      <Text style={[styles.notText, { color: colors.textPrimary }]}>{text}</Text>
    </View>
  );
}

function BadgeRow({ title, methodKey }: { title: string; methodKey: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.badgeRow, { borderBottomColor: colors.borderTertiary }]}>
      <Text style={[styles.badgeTitle, { color: colors.textPrimary }]}>{title}</Text>
      <MethodologyInfo methodKey={methodKey} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  lead: { fontSize: 14.5, lineHeight: 22, marginBottom: 16, letterSpacing: -0.05 },
  disclosureBox: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 8 },
  disclosureTitle: { fontSize: 13, fontWeight: '500', marginBottom: 4 },
  disclosureText: { fontSize: 12.5, lineHeight: 18 },
  tag: { fontSize: 11, fontWeight: '500', marginTop: 24, marginBottom: 10, letterSpacing: 0.4 },
  body: { fontSize: 13.5, lineHeight: 20, marginBottom: 12 },
  tiers: { gap: 8 },
  tierCard: { padding: 14, borderRadius: 10 },
  tierHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  tierLabel: { fontSize: 11, fontWeight: '500', letterSpacing: 0.4 },
  tierTitle: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  tierDesc: { fontSize: 13, lineHeight: 18 },
  principleRow: { paddingVertical: 12 },
  principleTitle: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  principleDesc: { fontSize: 13, lineHeight: 19 },
  selectionCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 12, marginBottom: 8 },
  selectionHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  selectionTitle: { fontSize: 13.5, fontWeight: '500' },
  selectionDesc: { fontSize: 12.5, lineHeight: 17 },
  biasBox: { borderWidth: 1, borderRadius: 10, padding: 14 },
  biasTitle: { fontSize: 13, fontWeight: '500', marginBottom: 10 },
  biasItem: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginBottom: 8 },
  biasDot: { fontSize: 14, fontWeight: '700', minWidth: 12 },
  biasText: { flex: 1, fontSize: 12.5, lineHeight: 18 },
  biasLinkRow: { flexDirection: 'row', alignItems: 'center', paddingTop: 10, marginTop: 6, borderTopWidth: StyleSheet.hairlineWidth },
  biasLink: { fontSize: 12, fontWeight: '500' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  badgeTitle: { flex: 1, fontSize: 13, lineHeight: 18 },
  notBox: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 14, gap: 8 },
  notItem: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  notDot: { fontSize: 13, minWidth: 12 },
  notText: { flex: 1, fontSize: 12.5, lineHeight: 18 },
  version: { fontSize: 11, marginTop: 28, textAlign: 'center', letterSpacing: 0.4 },
});
