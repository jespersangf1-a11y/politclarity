import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFollowStore } from '@/store/followStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useBookmarkStore } from '@/store/bookmarkStore';
import { useMediaArchiveStore } from '@/store/mediaArchiveStore';
import { useLiveDataStore } from '@/store/liveDataStore';
import { useFocusStore } from '@/store/focusStore';
import { useTheme } from '@/theme/useTheme';
import { ErrorBoundary } from '@/components/ErrorBoundary';

export default function RootLayout() {
  const { isDark, colors } = useTheme();
  const hydrateFollows = useFollowStore((s) => s.hydrate);
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const hydrateBookmarks = useBookmarkStore((s) => s.hydrate);
  const hydrateMediaArchive = useMediaArchiveStore((s) => s.hydrate);
  const hydrateLive = useLiveDataStore((s) => s.hydrate);
  const hydrateFocus = useFocusStore((s) => s.hydrate);
  const onboardingSeen = useSettingsStore((s) => s.onboardingSeen);
  const settingsHydrated = useSettingsStore((s) => s.hydrated);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    hydrateFollows();
    hydrateSettings();
    hydrateBookmarks();
    hydrateMediaArchive();
    hydrateLive();
    hydrateFocus();
  }, [hydrateFollows, hydrateSettings, hydrateBookmarks, hydrateMediaArchive, hydrateLive, hydrateFocus]);

  useEffect(() => {
    if (!settingsHydrated) return;
    const inOnboarding = segments[0] === 'onboarding';
    if (!onboardingSeen && !inOnboarding) {
      router.replace('/onboarding');
    }
  }, [settingsHydrated, onboardingSeen, segments, router]);

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              contentStyle: { backgroundColor: colors.bgPrimary },
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="suche" />
            <Stack.Screen name="bibliothek" />
            <Stack.Screen name="frische" />
            <Stack.Screen name="topic/[id]" />
            <Stack.Screen name="actor/[id]" />
            <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
            <Stack.Screen name="settings/theme" />
            <Stack.Screen name="settings/notifications" />
            <Stack.Screen name="settings/lesestufe" />
            <Stack.Screen name="settings/about" />
            <Stack.Screen name="settings/imprint" />
            <Stack.Screen name="heute" options={{ animation: 'slide_from_bottom', presentation: 'modal' }} />
            <Stack.Screen name="vergleich" />
            <Stack.Screen name="medien" />
            <Stack.Screen name="medien-archiv" />
            <Stack.Screen name="medien-detail/[id]" />
            <Stack.Screen name="chat" />
            <Stack.Screen name="glossar" />
            <Stack.Screen name="bookmarks" />
            <Stack.Screen name="petitionen" />
            <Stack.Screen name="betroffen" />
            <Stack.Screen name="o-mat" />
            <Stack.Screen name="wahlkreis" />
            <Stack.Screen name="matrix" />
            <Stack.Screen name="akut" options={{ animation: 'slide_from_bottom', presentation: 'modal' }} />
            <Stack.Screen name="graph" />
            <Stack.Screen name="vergleich-laender" />
            <Stack.Screen name="medienkompass" />
            <Stack.Screen name="foerderungen" />
            <Stack.Screen name="erweiterungen" />
            <Stack.Screen name="akteure-list" />
            <Stack.Screen name="topics-list" />
            <Stack.Screen name="politicians" />
            <Stack.Screen name="politician/[id]" />
            <Stack.Screen name="diskurs/index" />
            <Stack.Screen name="diskurs/[id]" />
            <Stack.Screen name="erklaer/index" />
            <Stack.Screen name="erklaer/[id]" />
          </Stack>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
