import React from 'react';
import { View, Text, StyleSheet, Pressable, Linking } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { IS_LIVE_BACKEND, API_BASE_URL } from '@/utils/env';
import { useLiveDataStore } from '@/store/liveDataStore';

export function BackendStatusBanner() {
  const { colors } = useTheme();
  const apiOnline = useLiveDataStore((s) => s.apiOnline);

  // Im Demo-Modus: gelber Banner mit Hinweis
  if (!IS_LIVE_BACKEND) {
    return (
      <View style={[styles.demo, { backgroundColor: colors.bgInfo, borderColor: colors.amber600 }]}>
        <Icon name="info" color={colors.amber600} size={14} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.demoTitle, { color: colors.textPrimary }]}>Demo-Modus</Text>
          <Text style={[styles.demoText, { color: colors.textSecondary }]}>
            Diese App zeigt aktuell Beispiel-Inhalte, keine echten politischen Daten.
            Um echte Quellen (Bundestag DIP, BVerfG-Pressemitteilungen, abgeordnetenwatch.de)
            zu nutzen, starte das Backend lokal und setze {' '}
            <Text style={{ fontWeight: '600' }}>EXPO_PUBLIC_API_BASE_URL</Text>.
          </Text>
        </View>
      </View>
    );
  }

  // Im Live-Modus, aber offline
  if (apiOnline === false) {
    return (
      <View style={[styles.offline, { backgroundColor: colors.bgInfo, borderColor: colors.coral600 }]}>
        <Icon name="alert" color={colors.coral600} size={14} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.demoTitle, { color: colors.coral600 }]}>Backend nicht erreichbar</Text>
          <Text style={[styles.demoText, { color: colors.textSecondary }]}>
            Daten kommen aus dem letzten Cache. Verbindung zu {API_BASE_URL} fehlgeschlagen.
          </Text>
        </View>
      </View>
    );
  }

  return null; // Live + online: kein Banner nötig, LiveIndicator reicht
}

const styles = StyleSheet.create({
  demo: {
    flexDirection: 'row', gap: 10, padding: 12, borderRadius: 10,
    borderWidth: 1, marginBottom: 14, alignItems: 'flex-start',
  },
  offline: {
    flexDirection: 'row', gap: 10, padding: 12, borderRadius: 10,
    borderWidth: 1, marginBottom: 14, alignItems: 'flex-start',
  },
  demoTitle: { fontSize: 12, fontWeight: '600', marginBottom: 3, letterSpacing: 0.3 },
  demoText: { fontSize: 11.5, lineHeight: 16 },
});
