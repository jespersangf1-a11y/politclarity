import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, TextInput, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Icon } from '@/components/Icon';
import { SAMPLE_MEDIA_ANALYSES, MediaAnalysis, MediaFormat } from '@/data/mediaAnalyses';
import { useMediaArchiveStore, AnalysisDepth, FocusKey, SavedMediaAnalysis } from '@/store/mediaArchiveStore';
import { API_BASE_URL } from '@/utils/env';

const FORMATS: { key: MediaFormat; label: string; icon: 'speech' | 'doc' | 'globe' | 'play' }[] = [
  { key: 'talkshow', label: 'Talkshow', icon: 'speech' },
  { key: 'podcast', label: 'Podcast', icon: 'play' },
  { key: 'artikel', label: 'Artikel', icon: 'doc' },
  { key: 'video', label: 'Video', icon: 'play' },
  { key: 'rede', label: 'Rede', icon: 'speech' },
  { key: 'social', label: 'Social Media', icon: 'globe' },
];

const DEPTH_INFO: Record<AnalysisDepth, { label: string; sub: string; time: string }> = {
  quick: { label: 'Schnell', sub: 'Ein Satz, 3 Kernaussagen, Empfehlung', time: '~30 Sek.' },
  standard: { label: 'Standard', sub: 'Themen, Beteiligte, wichtigste Faktenchecks', time: '~2 Min.' },
  deep: { label: 'Deep Dive', sub: 'Alles inkl. Talking Points, Red Flags, Verbindungen', time: '~5 Min.' },
};

const FOCUSES: { key: FocusKey; label: string; desc: string }[] = [
  { key: 'summary', label: 'Zusammenfassung', desc: 'Worum es ging, in einem Absatz' },
  { key: 'takeaways', label: 'Kernaussagen zum Mitnehmen', desc: '3–5 Punkte, klar formuliert' },
  { key: 'participants', label: 'Beteiligte mit Position', desc: 'Wer hat was vertreten' },
  { key: 'factcheck', label: 'Faktencheck', desc: 'Tatsachenbehauptungen gegen Tier-1-Quellen' },
  { key: 'talkingpoints', label: 'Talking Points spotten', desc: 'Typische rhetorische Frames erkennen' },
  { key: 'redflags', label: 'Red Flags markieren', desc: 'Argumentationstricks, die täuschen können' },
  { key: 'crossrefs', label: 'Verbindungen', desc: 'Links zu Topics, Diskursen, Politiker:innen' },
  { key: 'actions', label: 'Handlungsempfehlungen', desc: 'Was du als nächstes lesen oder tun kannst' },
];

const DEFAULT_FOCUSES: Record<AnalysisDepth, FocusKey[]> = {
  quick: ['summary', 'takeaways'],
  standard: ['summary', 'takeaways', 'participants', 'factcheck'],
  deep: ['summary', 'takeaways', 'participants', 'factcheck', 'talkingpoints', 'redflags', 'crossrefs', 'actions'],
};

export default function MedienScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const archive = useMediaArchiveStore((s) => s.items);
  const addToArchive = useMediaArchiveStore((s) => s.add);

  const [format, setFormat] = useState<MediaFormat>('talkshow');
  const [mode, setMode] = useState<'url' | 'paste'>('url');
  const [input, setInput] = useState('');
  const [paste, setPaste] = useState('');
  const [depth, setDepth] = useState<AnalysisDepth>('standard');
  const [focuses, setFocuses] = useState<FocusKey[]>(DEFAULT_FOCUSES.standard);
  const [userPrompt, setUserPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  // Update default focuses when depth changes
  React.useEffect(() => {
    setFocuses(DEFAULT_FOCUSES[depth]);
  }, [depth]);

  const canSubmit = (mode === 'url' ? input.trim() : paste.trim()).length > 0;

  const startAnalyze = async (predefinedKey?: string) => {
    setLoading(true);
    const submittedInput = predefinedKey ? '' : (mode === 'url' ? input : paste);

    // Beispiel-Analysen aus dem Archiv-Picker: weiterhin sofort lokal aus den Demos laden
    if (predefinedKey) {
      const sample = SAMPLE_MEDIA_ANALYSES[predefinedKey];
      const saved: SavedMediaAnalysis = {
        ...sample,
        id: sample.id,
        savedAt: new Date().toISOString(),
        userTags: [], userNotes: '',
        userPrompt: undefined,
        depth, focuses,
        submittedInput: sample.url || '',
        inputMode: 'url',
      };
      addToArchive(saved);
      setLoading(false);
      router.push(`/medien-detail/${saved.id}`);
      return;
    }

    // Echte Analyse via Backend
    if (!API_BASE_URL) {
      Alert.alert(
        'Kein Backend konfiguriert',
        'Setze EXPO_PUBLIC_API_BASE_URL und starte das Backend (cd backend && npm run dev), damit echte URLs analysiert werden können.',
      );
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/media/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: mode === 'url' ? input : undefined,
          text: mode === 'paste' ? paste : undefined,
          format, depth, focuses,
          userPrompt: userPrompt.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      const json = await res.json();
      const analysis = json.data;
      const id = `usr-${Date.now()}`;
      const saved: SavedMediaAnalysis = {
        ...analysis,
        id,
        savedAt: new Date().toISOString(),
        userTags: [], userNotes: '',
        userPrompt: userPrompt.trim() || undefined,
        depth, focuses,
        submittedInput,
        inputMode: mode,
      };
      addToArchive(saved);
      setLoading(false);
      router.push(`/medien-detail/${id}`);
    } catch (e: any) {
      setLoading(false);
      Alert.alert('Analyse fehlgeschlagen', e.message || 'Backend nicht erreichbar.');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.textPrimary} size="large" />
          <Text style={[styles.loadingTitle, { color: colors.textPrimary }]}>Analysiere…</Text>
          <Text style={[styles.loadingStep, { color: colors.textTertiary }]}>Inhalt verarbeiten</Text>
          {focuses.includes('participants') ? <Text style={[styles.loadingStep, { color: colors.textTertiary }]}>Beteiligte identifizieren</Text> : null}
          {focuses.includes('factcheck') ? <Text style={[styles.loadingStep, { color: colors.textTertiary }]}>Aussagen prüfen</Text> : null}
          {focuses.includes('talkingpoints') ? <Text style={[styles.loadingStep, { color: colors.textTertiary }]}>Talking Points spotten</Text> : null}
          {focuses.includes('redflags') ? <Text style={[styles.loadingStep, { color: colors.textTertiary }]}>Red Flags markieren</Text> : null}
          {focuses.includes('crossrefs') ? <Text style={[styles.loadingStep, { color: colors.textTertiary }]}>Verbindungen verknüpfen</Text> : null}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <ScreenHeader title="Medien einordnen" subtitle="Deine Quellen analysieren — Tiefe und Fokus selbst wählen" />
          </View>
        </View>

        {archive.length > 0 ? (
          <Pressable
            onPress={() => router.push('/medien-archiv')}
            accessibilityRole="button"
            accessibilityLabel="Zum Medien-Archiv"
            style={({ pressed }) => [
              styles.archiveCta,
              { backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary, borderColor: colors.borderTertiary },
            ]}
          >
            <Icon name="doc" color={colors.textPrimary} size={14} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.archiveTitle, { color: colors.textPrimary }]}>Mein Medien-Archiv</Text>
              <Text style={[styles.archiveSub, { color: colors.textTertiary }]}>
                {archive.length} gespeicherte {archive.length === 1 ? 'Analyse' : 'Analysen'} — durchsuchen, weiter bearbeiten
              </Text>
            </View>
            <Icon name="chevron" color={colors.textTertiary} size={14} />
          </Pressable>
        ) : null}

        <Text style={[styles.stepLabel, { color: colors.textTertiary }]}>1 · WAS IST ES?</Text>
        <View style={styles.formatRow}>
          {FORMATS.map((f) => {
            const active = format === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFormat(f.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.formatChip,
                  {
                    backgroundColor: active ? colors.textPrimary : pressed ? colors.bgSecondary : 'transparent',
                    borderColor: active ? colors.textPrimary : colors.borderTertiary,
                  },
                ]}
              >
                <Icon name={f.icon} color={active ? colors.bgPrimary : colors.textPrimary} size={12} />
                <Text style={[styles.formatText, { color: active ? colors.bgPrimary : colors.textPrimary }]}>{f.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.stepLabel, { color: colors.textTertiary }]}>2 · QUELLE</Text>
        <View style={[styles.modeToggle, { backgroundColor: colors.bgSecondary }]}>
          <Pressable
            onPress={() => setMode('url')}
            style={[styles.modeBtn, mode === 'url' && { backgroundColor: colors.bgPrimary }]}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === 'url' }}
          >
            <Text style={[styles.modeText, { color: mode === 'url' ? colors.textPrimary : colors.textSecondary }]}>URL einfügen</Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('paste')}
            style={[styles.modeBtn, mode === 'paste' && { backgroundColor: colors.bgPrimary }]}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === 'paste' }}
          >
            <Text style={[styles.modeText, { color: mode === 'paste' ? colors.textPrimary : colors.textSecondary }]}>Text einfügen</Text>
          </Pressable>
        </View>

        {mode === 'url' ? (
          <View style={[styles.inputWrap, { backgroundColor: colors.bgSecondary, borderColor: colors.borderSecondary }]}>
            <Icon name="external" color={colors.textTertiary} size={16} />
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="https://… (Mediathek, Podcast-Feed, Artikel)"
              placeholderTextColor={colors.textTertiary}
              style={[styles.input, { color: colors.textPrimary }]}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
          </View>
        ) : (
          <TextInput
            value={paste}
            onChangeText={setPaste}
            multiline
            placeholder="Transkript, Artikel-Text oder Notizen einfügen…"
            placeholderTextColor={colors.textTertiary}
            style={[styles.pasteArea, { color: colors.textPrimary, backgroundColor: colors.bgSecondary, borderColor: colors.borderSecondary }]}
            textAlignVertical="top"
          />
        )}

        <Text style={[styles.stepLabel, { color: colors.textTertiary }]}>3 · TIEFE</Text>
        <View style={styles.depthCol}>
          {(['quick', 'standard', 'deep'] as AnalysisDepth[]).map((d) => {
            const active = depth === d;
            const info = DEPTH_INFO[d];
            return (
              <Pressable
                key={d}
                onPress={() => setDepth(d)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.depthCard,
                  {
                    backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
                    borderColor: active ? colors.borderInfo : colors.borderTertiary,
                    borderWidth: active ? 1.5 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                <View style={[styles.depthRadio, { borderColor: active ? colors.textInfo : colors.borderSecondary }]}>
                  {active ? <View style={[styles.depthRadioDot, { backgroundColor: colors.textInfo }]} /> : null}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.depthHead}>
                    <Text style={[styles.depthLabel, { color: colors.textPrimary }]}>{info.label}</Text>
                    <Text style={[styles.depthTime, { color: colors.textTertiary }]}>{info.time}</Text>
                  </View>
                  <Text style={[styles.depthSub, { color: colors.textSecondary }]}>{info.sub}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.stepLabel, { color: colors.textTertiary }]}>4 · FOKUS</Text>
        <Text style={[styles.stepHint, { color: colors.textTertiary }]}>
          Was soll die Analyse enthalten? Wähle aus oder behalte die Voreinstellung.
        </Text>
        <View style={[styles.focusList, { borderColor: colors.borderTertiary }]}>
          {FOCUSES.map((f, i) => {
            const checked = focuses.includes(f.key);
            return (
              <Pressable
                key={f.key}
                onPress={() => setFocuses((prev) => checked ? prev.filter((k) => k !== f.key) : [...prev, f.key])}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                accessibilityLabel={f.label}
                style={({ pressed }) => [
                  styles.focusRow,
                  {
                    backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                    borderBottomColor: colors.borderTertiary,
                    borderBottomWidth: i < FOCUSES.length - 1 ? StyleSheet.hairlineWidth : 0,
                  },
                ]}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      backgroundColor: checked ? colors.textPrimary : 'transparent',
                      borderColor: checked ? colors.textPrimary : colors.borderSecondary,
                    },
                  ]}
                >
                  {checked ? <Icon name="check" color={colors.bgPrimary} size={11} /> : null}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.focusLabel, { color: colors.textPrimary }]}>{f.label}</Text>
                  <Text style={[styles.focusDesc, { color: colors.textTertiary }]}>{f.desc}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.stepLabel, { color: colors.textTertiary }]}>5 · EIGENER FOKUS (OPTIONAL)</Text>
        <Text style={[styles.stepHint, { color: colors.textTertiary }]}>
          Worauf soll besonders geachtet werden? Ein eigener Hinweis.
        </Text>
        <TextInput
          value={userPrompt}
          onChangeText={setUserPrompt}
          multiline
          placeholder='z.B. "Mich interessieren vor allem die Aussagen zur Kindergrundsicherung" oder "Achte auf wirtschaftspolitische Talking Points"'
          placeholderTextColor={colors.textTertiary}
          style={[styles.promptArea, { color: colors.textPrimary, backgroundColor: colors.bgSecondary, borderColor: colors.borderSecondary }]}
          textAlignVertical="top"
        />

        <Pressable
          onPress={() => canSubmit ? startAnalyze() : Alert.alert('Quelle fehlt', 'Bitte URL einfügen oder Text einkleben.')}
          disabled={!canSubmit}
          style={({ pressed }) => [
            styles.cta,
            {
              backgroundColor: pressed
                ? colors.textSecondary
                : canSubmit
                ? colors.textPrimary
                : colors.borderSecondary,
            },
          ]}
        >
          <Text style={[styles.ctaText, { color: colors.bgPrimary }]}>Analyse starten</Text>
          <Text style={[styles.ctaSub, { color: colors.bgPrimary, opacity: 0.7 }]}>
            {DEPTH_INFO[depth].label} · {focuses.length} {focuses.length === 1 ? 'Fokus' : 'Fokusbereiche'}
          </Text>
        </Pressable>

        <Text style={[styles.stepLabel, { color: colors.textTertiary, marginTop: 22 }]}>BEISPIEL-ANALYSEN</Text>
        <Text style={[styles.stepHint, { color: colors.textTertiary }]}>
          Tippe auf eine, um zu sehen, was POLITclarity ausgibt.
        </Text>
        {Object.keys(SAMPLE_MEDIA_ANALYSES).map((k) => {
          const a = SAMPLE_MEDIA_ANALYSES[k];
          return (
            <Pressable
              key={k}
              onPress={() => startAnalyze(k)}
              style={({ pressed }) => [
                styles.demoCard,
                { backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary, borderColor: colors.borderTertiary },
              ]}
            >
              <View style={styles.demoHead}>
                <Text style={[styles.demoFormat, { color: colors.textInfo, backgroundColor: colors.bgInfo }]}>
                  {a.format.toUpperCase()}
                </Text>
                <Text style={[styles.demoMeta, { color: colors.textTertiary }]}>{a.source} · {a.date}</Text>
              </View>
              <Text style={[styles.demoTitle, { color: colors.textPrimary }]}>{a.title}</Text>
              <Text style={[styles.demoOne, { color: colors.textSecondary }]} numberOfLines={2}>{a.oneSentence}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

function pickSample(text: string, format: MediaFormat): string {
  const lower = text.toLowerCase();
  if (lower.includes('podcast') || lower.includes('lage') || format === 'podcast') return 'lage-der-nation-380';
  if (lower.includes('spiegel') || lower.includes('artikel') || format === 'artikel') return 'spiegel-mitte';
  return 'anne-will-buergergeld';
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  archiveCta: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 18 },
  archiveTitle: { fontSize: 13, fontWeight: '500', marginBottom: 2 },
  archiveSub: { fontSize: 11.5, lineHeight: 16 },
  stepLabel: { fontSize: 10.5, fontWeight: '600', letterSpacing: 0.5, marginTop: 16, marginBottom: 8 },
  stepHint: { fontSize: 11.5, lineHeight: 16, marginBottom: 10, fontStyle: 'italic' },
  formatRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 4 },
  formatChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 11, borderRadius: 16, borderWidth: 1 },
  formatText: { fontSize: 12, fontWeight: '500' },
  modeToggle: { flexDirection: 'row', borderRadius: 8, padding: 3, marginBottom: 10 },
  modeBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6 },
  modeText: { fontSize: 12.5, fontWeight: '500' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 4, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  input: { flex: 1, fontSize: 13, paddingVertical: 12 },
  pasteArea: { minHeight: 120, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, fontSize: 13, lineHeight: 19 },
  depthCol: { gap: 8 },
  depthCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 10 },
  depthRadio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  depthRadioDot: { width: 10, height: 10, borderRadius: 5 },
  depthHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  depthLabel: { fontSize: 14, fontWeight: '500' },
  depthTime: { fontSize: 10.5 },
  depthSub: { fontSize: 12, lineHeight: 17 },
  focusList: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  focusRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 12 },
  checkbox: { width: 22, height: 22, borderRadius: 5, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  focusLabel: { fontSize: 13, fontWeight: '500', marginBottom: 2 },
  focusDesc: { fontSize: 11.5, lineHeight: 16 },
  promptArea: { minHeight: 70, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, fontSize: 12.5, lineHeight: 17 },
  cta: { padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  ctaText: { fontSize: 14, fontWeight: '500', marginBottom: 2 },
  ctaSub: { fontSize: 11.5 },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 },
  loadingTitle: { fontSize: 16, fontWeight: '500', marginTop: 14 },
  loadingStep: { fontSize: 12, lineHeight: 17 },
  demoCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 12, marginBottom: 8 },
  demoHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  demoFormat: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4, overflow: 'hidden' },
  demoMeta: { fontSize: 10.5 },
  demoTitle: { fontSize: 13.5, fontWeight: '500', marginBottom: 3 },
  demoOne: { fontSize: 11.5, lineHeight: 16 },
});
