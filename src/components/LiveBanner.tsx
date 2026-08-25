import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { useRouter } from 'expo-router';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { sessionSignal } from './liveSession';

interface LiveSession {
  id: string;
  label: string;
  topic: string;
  topicId?: string;
  speakerNow?: string;
  startedAt: string;
  expectedEnd?: string;
}

// Mock live sessions - in production this would come from a backend.
function getCurrentLiveSession(): LiveSession | null {
  const now = new Date();
  const day = now.getDay(); // 0=So, 6=Sa
  const hour = now.getHours();
  // Simulate "live" only on Mon-Fri 9-17
  if (day === 0 || day === 6) return null;
  if (hour < 9 || hour > 17) return null;
  return {
    id: 'session-159',
    label: '159. Bundestagssitzung',
    topic: 'Bürgergeld-Reform · Aussprache',
    topicId: 'buergergeld',
    speakerNow: 'Bundesarbeitsminister',
    startedAt: '09:02 Uhr',
    expectedEnd: '12:30 Uhr',
  };
}

export function LiveBanner() {
  const { colors } = useTheme();
  const router = useRouter();
  const [session, setSession] = useState<LiveSession | null>(getCurrentLiveSession());
  // getCurrentLiveSession() liefert bei jedem Aufruf ein frisches Objekt —
  // auch wenn es dieselbe Sitzung beschreibt. Nur bei einer ECHTEN Änderung
  // des Signals (sessionSignal, siehe liveSession.ts) `setState` aufrufen,
  // damit LiveBanner nicht jede Minute ohne Grund neu rendert.
  const lastSigRef = useRef<string | null>(sessionSignal(session));
  const pulse = useState(new Animated.Value(1))[0];
  const reduced = useReducedMotion();

  useEffect(() => {
    const id = setInterval(() => {
      const next = getCurrentLiveSession();
      const sig = sessionSignal(next);
      if (sig !== lastSigRef.current) {
        lastSigRef.current = sig;
        setSession(next);
      }
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!session) return;
    if (reduced) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.4, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [session, reduced, pulse]);

  if (!session) return null;

  return (
    <Pressable
      onPress={() => session.topicId && router.push(`/topic/${session.topicId}`)}
      accessibilityRole="button"
      accessibilityLabel={`Live: ${session.label}, ${session.topic}`}
      style={({ pressed }) => [
        styles.wrap,
        {
          backgroundColor: pressed ? colors.bgTertiary : colors.bgInfo,
          borderColor: colors.borderInfo,
        },
      ]}
    >
      <View style={styles.row}>
        <Animated.View style={[styles.dot, { backgroundColor: colors.live, opacity: pulse }]} />
        <Text style={[styles.live, { color: colors.textInfo }]}>LIVE</Text>
        <Text style={[styles.session, { color: colors.textInfo }]}>{session.label}</Text>
      </View>
      <Text style={[styles.topic, { color: colors.textInfo }]}>{session.topic}</Text>
      {session.speakerNow ? (
        <Text style={[styles.speaker, { color: colors.textInfo }]}>
          Spricht gerade: {session.speakerNow}
        </Text>
      ) : null}
      <Text style={[styles.meta, { color: colors.textInfo }]}>
        seit {session.startedAt}{session.expectedEnd ? ` · vorauss. bis ${session.expectedEnd}` : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 10, padding: 12, marginBottom: 14, borderWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  live: { fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
  session: { fontSize: 11, fontWeight: '500', letterSpacing: 0.2 },
  topic: { fontSize: 13.5, fontWeight: '500', lineHeight: 18, marginTop: 4 },
  speaker: { fontSize: 12, marginTop: 4, fontStyle: 'italic' },
  meta: { fontSize: 10.5, marginTop: 6, opacity: 0.8 },
});
