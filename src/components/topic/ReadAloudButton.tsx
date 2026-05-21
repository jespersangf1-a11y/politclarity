import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';

// Lazy-load expo-speech so the rest of the app keeps building if it isn't installed yet.
let SpeechModule: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  SpeechModule = require('expo-speech');
} catch {
  SpeechModule = null;
}

interface Props {
  text: string;
  label?: string;
}

export function ReadAloudButton({ text, label = 'Vorlesen' }: Props) {
  const { colors } = useTheme();
  const [speaking, setSpeaking] = useState(false);

  const start = useCallback(() => {
    if (!SpeechModule) {
      Alert.alert(
        'Vorlesen nicht verfügbar',
        'Diese Funktion benötigt expo-speech. Führe einmalig "npx expo install expo-speech" aus.',
      );
      return;
    }
    setSpeaking(true);
    SpeechModule.speak(text, {
      language: 'de-DE',
      rate: 0.95,
      pitch: 1.0,
      onDone: () => setSpeaking(false),
      onStopped: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  }, [text]);

  const stop = useCallback(() => {
    if (SpeechModule) {
      SpeechModule.stop();
    }
    setSpeaking(false);
  }, []);

  return (
    <Pressable
      onPress={speaking ? stop : start}
      accessibilityRole="button"
      accessibilityLabel={speaking ? 'Vorlesen stoppen' : `${label} vorlesen`}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary,
          borderColor: speaking ? colors.textInfo : colors.borderTertiary,
        },
      ]}
    >
      <Icon name={speaking ? 'pause' : 'play'} color={speaking ? colors.textInfo : colors.textPrimary} size={14} />
      <Text style={[styles.text, { color: speaking ? colors.textInfo : colors.textPrimary }]}>
        {speaking ? 'Stop' : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    alignSelf: 'flex-start',
  },
  text: { fontSize: 12, fontWeight: '500' },
});
