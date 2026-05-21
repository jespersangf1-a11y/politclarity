import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Switch, Alert, TextInput, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Icon } from '@/components/Icon';

export default function ErweiterungenScreen() {
  const { colors } = useTheme();
  const [newsletterOn, setNewsletterOn] = useState(false);
  const [email, setEmail] = useState('jesper.sangf1@gmail.com');
  const [frequency, setFrequency] = useState<'wochen' | 'tag' | 'event'>('wochen');

  const subscribe = () => {
    if (!email.includes('@')) {
      Alert.alert('Bitte gültige E-Mail eingeben');
      return;
    }
    Alert.alert(
      'Newsletter aktiviert',
      `Du erhältst ab sofort den ${frequency === 'wochen' ? 'wöchentlichen' : frequency === 'tag' ? 'täglichen' : 'ereignisbasierten'} Digest an ${email}.`,
    );
    setNewsletterOn(true);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Erweiterungen" subtitle="Newsletter, API-Zugang, Browser-Extension" />

        <Text style={[styles.tag, { color: colors.textTertiary }]}>NEWSLETTER & DIGEST</Text>
        <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>POLITclarity-Digest per E-Mail</Text>
              <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
                Zusammenfassung der wichtigsten Statusveränderungen, abgestimmt auf deine abonnierten Themen.
              </Text>
            </View>
            <Switch
              value={newsletterOn}
              onValueChange={setNewsletterOn}
              trackColor={{ true: colors.textInfo, false: colors.borderSecondary }}
            />
          </View>
          {newsletterOn ? (
            <>
              <Text style={[styles.subLabel, { color: colors.textTertiary }]}>E-MAIL</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.bgPrimary, borderColor: colors.borderTertiary }]}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Text style={[styles.subLabel, { color: colors.textTertiary }]}>FREQUENZ</Text>
              <View style={styles.choices}>
                {(['wochen', 'tag', 'event'] as const).map((f) => {
                  const active = frequency === f;
                  return (
                    <Pressable
                      key={f}
                      onPress={() => setFrequency(f)}
                      style={({ pressed }) => [
                        styles.chip,
                        {
                          backgroundColor: active ? colors.textPrimary : pressed ? colors.bgTertiary : colors.bgPrimary,
                          borderColor: active ? colors.textPrimary : colors.borderTertiary,
                        },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: active ? colors.bgPrimary : colors.textPrimary }]}>
                        {f === 'wochen' ? 'Wöchentlich' : f === 'tag' ? 'Täglich (Mo–Fr)' : 'Ereignisbasiert'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Pressable
                onPress={subscribe}
                style={({ pressed }) => [
                  styles.submitBtn,
                  { backgroundColor: pressed ? colors.bgTertiary : colors.textPrimary },
                ]}
              >
                <Text style={[styles.submitText, { color: colors.bgPrimary }]}>Bestätigen</Text>
              </Pressable>
            </>
          ) : null}
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>API-ZUGANG · ENTWICKLERVORSCHAU</Text>
        <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>REST-API</Text>
          <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
            Lesezugriff auf strukturierte Themen-, Akteurs- und Quellendaten. Read-only, JSON, mit Tier-Hierarchie.
          </Text>
          <View style={[styles.codeBox, { backgroundColor: colors.bgPrimary, borderColor: colors.borderTertiary }]}>
            <Text style={[styles.code, { color: colors.textPrimary }]}>GET https://api.politclarity.de/v1/topics</Text>
            <Text style={[styles.code, { color: colors.textTertiary }]}>Authorization: Bearer YOUR_KEY</Text>
          </View>
          <Pressable
            onPress={() => Alert.alert('API-Schlüssel angefragt', 'Ein Schlüssel wird per E-Mail zugesendet, sobald die Vorschau startet (geplant: Q3 2026).')}
            style={({ pressed }) => [
              styles.linkBtn,
              { backgroundColor: pressed ? colors.bgTertiary : colors.bgPrimary, borderColor: colors.borderTertiary },
            ]}
          >
            <Text style={[styles.linkText, { color: colors.textInfo }]}>Frühzugang anfragen ›</Text>
          </Pressable>
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>BROWSER-EXTENSION</Text>
        <View style={[styles.card, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>POLITclarity neben jedem Artikel</Text>
          <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
            Blendet beim Lesen politischer Artikel kontextuelle Tier-1-Belege, Faktenchecks und Update-Logs ein.
            Geplant für Chrome, Firefox, Safari.
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: colors.bgInfo }]}>
            <Icon name="info" color={colors.textInfo} size={12} />
            <Text style={[styles.statusText, { color: colors.textInfo }]}>In Entwicklung · Q4 2026</Text>
          </View>
          <Pressable
            onPress={() => Alert.alert('Beta-Liste', 'Du wirst benachrichtigt, sobald die Beta verfügbar ist.')}
            style={({ pressed }) => [
              styles.linkBtn,
              { backgroundColor: pressed ? colors.bgTertiary : colors.bgPrimary, borderColor: colors.borderTertiary },
            ]}
          >
            <Text style={[styles.linkText, { color: colors.textInfo }]}>Auf Beta-Liste setzen ›</Text>
          </Pressable>
        </View>

        <Text style={[styles.foot, { color: colors.textTertiary }]}>
          Daten bleiben unter offener Lizenz. API-Nutzung ist für nicht-kommerzielle Recherche und Bildung kostenlos.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  tag: { fontSize: 11, fontWeight: '500', marginTop: 22, marginBottom: 10, letterSpacing: 0.4 },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 14 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  cardTitle: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  cardSub: { fontSize: 12.5, lineHeight: 18 },
  subLabel: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, marginTop: 14, marginBottom: 6 },
  input: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, padding: 10, fontSize: 13 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1 },
  chipText: { fontSize: 12, fontWeight: '500' },
  submitBtn: { padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 14 },
  submitText: { fontSize: 13, fontWeight: '500' },
  codeBox: { padding: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, marginTop: 10, gap: 4 },
  code: { fontSize: 11, fontFamily: 'Courier', letterSpacing: 0.3 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, alignSelf: 'flex-start', marginTop: 10 },
  statusText: { fontSize: 11, fontWeight: '500' },
  linkBtn: { padding: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, marginTop: 10 },
  linkText: { fontSize: 12, fontWeight: '500' },
  foot: { fontSize: 11, lineHeight: 16, fontStyle: 'italic', marginTop: 16 },
});
