import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { useSettingsStore } from '@/store/settingsStore';
import { Stepper } from '@/components/viz/Stepper';

const { width } = Dimensions.get('window');

interface Slide {
  eyebrow: string;
  title: string;
  body: string;
  visual: 'stepper' | 'tiers' | 'follow';
}

const slides: Slide[] = [
  {
    eyebrow: 'POLITCLARITY',
    title: 'Politik im Zustand,\nnicht im Strom.',
    body: 'Die App zeigt nicht jede Schlagzeile, sondern den aktuellen Stand pro Thema. Wer beschließt was, wann ist der nächste Schritt, wo gibt es Streit – auf einen Blick.',
    visual: 'stepper',
  },
  {
    eyebrow: 'QUELLEN',
    title: 'Primär vor sekundär.\nImmer.',
    body: 'Plenarprotokolle, Pressemitteilungen, Urteile und Stellungnahmen schlagen Berichterstattung. Bei Konflikten gewinnt die höhere Quelle – und beide werden transparent angezeigt.',
    visual: 'tiers',
  },
  {
    eyebrow: 'BENACHRICHTIGUNGEN',
    title: 'Nur wenn sich\nwirklich etwas ändert.',
    body: 'Folge Themen oder Akteuren – die App meldet sich nur, wenn substantiell Neues passiert. Kein Minutentakt, kein Lärm.',
    visual: 'follow',
  },
];

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const setOnboardingSeen = useSettingsStore((s) => s.setOnboardingSeen);
  const [page, setPage] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const handleNext = () => {
    if (page < slides.length - 1) {
      const next = page + 1;
      scrollRef.current?.scrollTo({ x: next * width, animated: true });
      setPage(next);
    } else {
      finish();
    }
  };

  const handleSkip = () => finish();

  const finish = () => {
    setOnboardingSeen(true);
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={[styles.skip, { color: colors.textTertiary }]} onPress={handleSkip}>Überspringen</Text>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {slides.map((slide, i) => (
          <View key={i} style={[styles.slide, { width }]}>
            <View style={styles.visual}>
              <SlideVisual kind={slide.visual} />
            </View>
            <Text style={[styles.eyebrow, { color: colors.textTertiary }]}>{slide.eyebrow}</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{slide.title}</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>{slide.body}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.bottom}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i === page ? colors.textPrimary : colors.borderSecondary,
                  width: i === page ? 22 : 6,
                },
              ]}
            />
          ))}
        </View>
        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [
            styles.cta,
            { backgroundColor: pressed ? colors.textSecondary : colors.textPrimary },
          ]}
          accessibilityRole="button"
          accessibilityLabel={page < slides.length - 1 ? 'Weiter' : 'Loslegen'}
        >
          <Text style={[styles.ctaText, { color: colors.bgPrimary }]}>
            {page < slides.length - 1 ? 'Weiter' : 'Loslegen'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function SlideVisual({ kind }: { kind: 'stepper' | 'tiers' | 'follow' }) {
  const { colors } = useTheme();
  if (kind === 'stepper') {
    return (
      <View style={visualStyles.stepperWrap}>
        <View style={[visualStyles.card, { backgroundColor: colors.bgPrimary, borderColor: colors.borderSecondary }]}>
          <Text style={[visualStyles.juris, { color: colors.textTertiary }]}>BUND · SOZIALES</Text>
          <Text style={[visualStyles.miniTitle, { color: colors.textPrimary }]}>Bürgergeld-Reform</Text>
          <Text style={[visualStyles.miniText, { color: colors.textSecondary }]}>Bundesrat berät; Vermittlungsausschuss möglich.</Text>
          <View style={{ marginTop: 8 }}>
            <Stepper current={4} total={5} currentLabel="Bundesrat" />
          </View>
        </View>
      </View>
    );
  }
  if (kind === 'tiers') {
    return (
      <View style={visualStyles.tiersWrap}>
        {[
          { l: 'Tier 1', t: 'Plenarprotokolle, Urteile, Pressemitteilungen', tint: colors.bgInfo, fg: colors.textInfo },
          { l: 'Tier 2', t: 'Parteien-Stellungnahmen', tint: colors.bgSecondary, fg: colors.textSecondary },
          { l: 'Tier 3', t: 'Nachrichtenagenturen, Tageszeitungen', tint: colors.bgSecondary, fg: colors.textSecondary },
          { l: 'Tier 4', t: 'Direkt-Kommunikation auf Social Media', tint: colors.bgSecondary, fg: colors.textSecondary },
        ].map((t, i) => (
          <View key={i} style={[visualStyles.tierRow, { backgroundColor: t.tint }]}>
            <Text style={[visualStyles.tierLabel, { color: t.fg }]}>{t.l}</Text>
            <Text style={[visualStyles.tierText, { color: colors.textPrimary }]}>{t.t}</Text>
          </View>
        ))}
      </View>
    );
  }
  return (
    <View style={visualStyles.followWrap}>
      <View style={[visualStyles.bell, { backgroundColor: colors.bgInfo }]}>
        <View style={[visualStyles.bellInner, { backgroundColor: colors.textInfo }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 8 },
  skip: { fontSize: 14, padding: 6 },
  slide: { paddingHorizontal: 28, paddingTop: 24, alignItems: 'flex-start' },
  visual: { width: '100%', height: 280, justifyContent: 'center', alignItems: 'center', marginBottom: 36 },
  eyebrow: { fontSize: 11, fontWeight: '500', marginBottom: 12, letterSpacing: 0.6 },
  title: { fontSize: 28, fontWeight: '500', lineHeight: 34, letterSpacing: -0.7, marginBottom: 16 },
  body: { fontSize: 15, lineHeight: 23 },
  bottom: { paddingHorizontal: 28, paddingTop: 16, paddingBottom: 12 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 22 },
  dot: { height: 6, borderRadius: 3 },
  cta: { paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
  ctaText: { fontSize: 15, fontWeight: '500', letterSpacing: -0.1 },
});

const visualStyles = StyleSheet.create({
  stepperWrap: { width: '100%', paddingHorizontal: 12 },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: 18 },
  juris: { fontSize: 11, fontWeight: '500', letterSpacing: 0.4, marginBottom: 6 },
  miniTitle: { fontSize: 18, fontWeight: '500', letterSpacing: -0.4, marginBottom: 8 },
  miniText: { fontSize: 13, lineHeight: 19 },
  tiersWrap: { width: '100%', gap: 8 },
  tierRow: { padding: 14, borderRadius: 10 },
  tierLabel: { fontSize: 11, fontWeight: '500', letterSpacing: 0.4, marginBottom: 4 },
  tierText: { fontSize: 13, lineHeight: 18 },
  followWrap: { alignItems: 'center', justifyContent: 'center' },
  bell: { width: 140, height: 140, borderRadius: 70, alignItems: 'center', justifyContent: 'center' },
  bellInner: { width: 16, height: 16, borderRadius: 8 },
});
