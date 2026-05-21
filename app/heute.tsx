import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { topics } from '@/data/topics';
import { Icon } from '@/components/Icon';
import { TrendArrow } from '@/components/TrendArrow';

const ICON_FOR_TYPE: Record<string, 'doc' | 'speech' | 'court' | 'user' | 'ballot' | 'globe'> = {
  gesetzgebung: 'doc',
  reden: 'speech',
  urteile: 'court',
  personalien: 'user',
  wahlen: 'ballot',
  internationales: 'globe',
};

export default function HeuteKompaktScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const todayLabel = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
  }, []);

  const items = useMemo(
    () =>
      Object.values(topics)
        .filter((t) => t.activity === 'active')
        .sort((a, b) => {
          const order = (t: typeof a) => (t.trend === 'up' ? 0 : t.trend === 'flat' ? 1 : 2);
          return order(a) - order(b);
        })
        .slice(0, 7),
    []
  );

  const readingMin = Math.max(2, Math.round(items.length * 0.4));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Schließen"
            style={styles.closeBtn}
          >
            <Text style={[styles.closeText, { color: colors.textSecondary }]}>Schließen</Text>
          </Pressable>
        </View>

        <Text style={[styles.kicker, { color: colors.textTertiary }]}>HEUTE KOMPAKT · {todayLabel.toUpperCase()}</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {items.length} Updates,{' '}
          <Text style={{ color: colors.textInfo }}>{readingMin} Minuten</Text>.
        </Text>
        <Text style={[styles.lead, { color: colors.textSecondary }]}>
          Was du wissen musst, um heute auf dem Stand zu sein. Keine Schlagzeilen, nur die wichtigsten Veränderungen
          quer durch alle Bereiche.
        </Text>

        {items.map((t, i) => (
          <Pressable
            key={t.id}
            onPress={() => router.push(`/topic/${t.id}`)}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
                borderColor: colors.borderTertiary,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`${t.title} öffnen`}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.iconBubble, { backgroundColor: colors.bgSecondary }]}>
                <Icon name={ICON_FOR_TYPE[t.type] || 'doc'} color={colors.textSecondary} size={13} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardJuris, { color: colors.textTertiary }]}>{t.juris}</Text>
                <Text style={[styles.cardNumber, { color: colors.textTertiary }]}>{String(i + 1).padStart(2, '0')}</Text>
              </View>
              {t.trend ? <TrendArrow trend={t.trend} size={14} /> : null}
            </View>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{t.title}</Text>
            <Text style={[styles.cardStatus, { color: colors.textSecondary }]}>{t.statusSentence}</Text>
            <View style={styles.cardFooter}>
              <Text style={[styles.cardMeta, { color: colors.textTertiary }]}>{t.lastUpdate}</Text>
              <Text style={[styles.cardCta, { color: colors.textInfo }]}>Mehr ›</Text>
            </View>
          </Pressable>
        ))}

        <View style={[styles.footer, { borderTopColor: colors.borderTertiary }]}>
          <Text style={[styles.footerText, { color: colors.textTertiary }]}>
            Generiert {todayLabel} aus {Object.values(topics).reduce((s, t) => s + (t.sourceCount?.tier1 || 0), 0)}+ Tier-1-Quellen.
            Vollständige Liste in der Übersicht.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 18 },
  closeBtn: { padding: 6 },
  closeText: { fontSize: 14 },
  kicker: { fontSize: 11, fontWeight: '500', letterSpacing: 0.6, marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '500', letterSpacing: -0.7, lineHeight: 33, marginBottom: 12 },
  lead: { fontSize: 15, lineHeight: 22, marginBottom: 28 },
  card: { padding: 18, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 10 },
  iconBubble: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cardJuris: { fontSize: 11, fontWeight: '500', letterSpacing: 0.2 },
  cardNumber: { fontSize: 10.5, letterSpacing: 0.4, marginTop: 2 },
  cardTitle: { fontSize: 18, fontWeight: '500', letterSpacing: -0.3, lineHeight: 23, marginBottom: 8 },
  cardStatus: { fontSize: 14, lineHeight: 21 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  cardMeta: { fontSize: 11, letterSpacing: 0.2 },
  cardCta: { fontSize: 12, fontWeight: '500' },
  footer: { marginTop: 24, paddingTop: 18, borderTopWidth: StyleSheet.hairlineWidth },
  footerText: { fontSize: 11, lineHeight: 17, fontStyle: 'italic' },
});
