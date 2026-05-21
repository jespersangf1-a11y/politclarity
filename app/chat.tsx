import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { topics } from '@/data/topics';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  citations?: { label: string; topicId?: string }[];
}

const SUGGESTIONS = [
  'Was wurde beim Bürgergeld zwischen 2023 und 2026 wirklich geändert?',
  'Welche Position hat die SPD zum Heizungsgesetz?',
  'Was hat das BVerfG im Klimaurteil entschieden?',
  'Was ist mit dem AfD-Verbotsantrag konkret geplant?',
];

function findTopicForQuery(q: string) {
  const ql = q.toLowerCase();
  return Object.values(topics).find(
    (t) =>
      t.title.toLowerCase().includes(ql.split(' ').find((w) => w.length > 4) || '') ||
      ql.includes(t.title.toLowerCase().split(' ')[0])
  );
}

function buildAnswer(q: string): Message {
  const t = findTopicForQuery(q);
  if (!t) {
    return {
      role: 'assistant',
      text:
        'Zu deiner Frage liegen mir aktuell keine strukturierten Daten vor. Ich antworte nur, wenn ich auf erfasste Tier-1-Quellen zurückgreifen kann. Versuche es spezifischer (Themenname, Akteur, Datum) oder schau in die Übersicht, welche Themen aktuell aufbereitet sind.',
    };
  }
  const lines: string[] = [];
  lines.push(t.statusFull);
  if (t.voteResult) {
    lines.push(
      `\nDer aktuelle Stand: ${t.voteResult.yes} Ja, ${t.voteResult.no} Nein${
        t.voteResult.abstain ? ', ' + t.voteResult.abstain + ' Enthaltungen' : ''
      } (${t.voteResult.context}).`
    );
  }
  if (t.actorPositions.length > 0) {
    lines.push('\nBeteiligte Akteure:');
    t.actorPositions.forEach((p) => {
      lines.push(`· ${p.actor}${p.stance ? ` (${p.stance})` : ''}: ${p.position}`);
    });
  }
  if (t.streitpunkte.length > 0) {
    lines.push('\nStreitpunkte:');
    t.streitpunkte.forEach((s) => lines.push(`· ${s.headline}: ${s.detail}`));
  }
  return {
    role: 'assistant',
    text: lines.join('\n'),
    citations: (t.quellen || []).slice(0, 4).map((q) => ({ label: q.title, topicId: t.id })),
  };
}

export default function ChatScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text:
        'Ich beantworte Fragen ausschließlich aus den strukturierten Quellen, die in POLITclarity erfasst sind. Jede Antwort kommt mit Quellenangabe. Was willst du wissen?',
    },
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const send = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTimeout(() => {
      const reply = buildAnswer(text);
      setMessages((prev) => [...prev, reply]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    }, 600);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <ScreenHeader title="Frag POLITclarity" subtitle="Antworten ausschließlich aus erfassten Quellen" />

          {messages.map((m, i) => (
            <View key={i} style={[styles.bubble, m.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
              <View
                style={[
                  styles.bubbleInner,
                  {
                    backgroundColor: m.role === 'user' ? colors.textPrimary : colors.bgSecondary,
                  },
                ]}
              >
                <Text style={[styles.bubbleText, { color: m.role === 'user' ? colors.bgPrimary : colors.textPrimary }]}>
                  {m.text}
                </Text>
              </View>
              {m.citations && m.citations.length > 0 ? (
                <View style={styles.cites}>
                  <Text style={[styles.citesLabel, { color: colors.textTertiary }]}>QUELLEN</Text>
                  {m.citations.map((c, j) => (
                    <Pressable
                      key={j}
                      onPress={() => c.topicId && router.push(`/topic/${c.topicId}`)}
                      style={({ pressed }) => [
                        styles.citeRow,
                        { backgroundColor: pressed ? colors.bgSecondary : 'transparent' },
                      ]}
                    >
                      <Text style={[styles.citeText, { color: colors.textPrimary }]}>· {c.label}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
          ))}

          {messages.length <= 1 ? (
            <View style={styles.suggestions}>
              <Text style={[styles.suggestionsLabel, { color: colors.textTertiary }]}>VORSCHLÄGE</Text>
              {SUGGESTIONS.map((s, i) => (
                <Pressable
                  key={i}
                  onPress={() => send(s)}
                  style={({ pressed }) => [
                    styles.suggestionItem,
                    { backgroundColor: pressed ? colors.bgSecondary : 'transparent', borderColor: colors.borderTertiary },
                  ]}
                >
                  <Text style={[styles.suggestionText, { color: colors.textPrimary }]}>{s}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </ScrollView>

        <View style={[styles.inputBar, { borderTopColor: colors.borderTertiary, backgroundColor: colors.bgPrimary }]}>
          <View
            style={[
              styles.inputWrap,
              { backgroundColor: colors.bgSecondary, borderColor: colors.borderSecondary },
            ]}
          >
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Frag etwas Konkretes …"
              placeholderTextColor={colors.textTertiary}
              style={[styles.input, { color: colors.textPrimary }]}
              onSubmitEditing={() => send(input)}
              returnKeyType="send"
              multiline
            />
            <Pressable
              onPress={() => send(input)}
              disabled={!input.trim()}
              style={({ pressed }) => [
                styles.sendBtn,
                {
                  backgroundColor: input.trim() ? (pressed ? colors.textSecondary : colors.textPrimary) : colors.borderSecondary,
                },
              ]}
              accessibilityLabel="Senden"
            >
              <Text style={[styles.sendBtnText, { color: colors.bgPrimary }]}>↑</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 24 },
  bubble: { marginBottom: 14 },
  userBubble: { alignItems: 'flex-end' },
  assistantBubble: { alignItems: 'flex-start' },
  bubbleInner: { padding: 14, borderRadius: 14, maxWidth: '88%' },
  bubbleText: { fontSize: 14, lineHeight: 21 },
  cites: { marginTop: 8, paddingHorizontal: 4, gap: 2 },
  citesLabel: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 4 },
  citeRow: { paddingVertical: 4, paddingHorizontal: 4, borderRadius: 4 },
  citeText: { fontSize: 12 },
  suggestions: { marginTop: 16, gap: 8 },
  suggestionsLabel: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 4 },
  suggestionItem: { padding: 14, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  suggestionText: { fontSize: 13.5, lineHeight: 19 },
  inputBar: { padding: 12, borderTopWidth: StyleSheet.hairlineWidth },
  inputWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth },
  input: { flex: 1, fontSize: 14, maxHeight: 100, paddingVertical: 8 },
  sendBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  sendBtnText: { fontSize: 18, fontWeight: '500', lineHeight: 20 },
});
