import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { useSettingsStore, ReadingLevel } from '@/store/settingsStore';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Icon } from '@/components/Icon';

const OPTIONS: { value: ReadingLevel; label: string; description: string; example: string }[] = [
  {
    value: 'standard',
    label: 'Standard',
    description: 'Volle journalistische Tiefe mit Fachbegriffen.',
    example: 'Bundesrat berät am 28. April über den Reform-Beschluss des Bundestags. Vermittlungsausschuss möglich.',
  },
  {
    value: 'einfach',
    label: 'Einfache Sprache',
    description: 'Vereinfachte Sätze, weniger Fachbegriffe, gut für jüngere Erwachsene und Menschen mit Leseschwächen.',
    example: 'Der Bundesrat redet am 28. April über die neue Bürgergeld-Regel. Er kann sie ändern oder durchwinken.',
  },
  {
    value: 'junior',
    label: 'Junior-Modus',
    description: 'Erklärt Politik mit altersgerechten Beispielen für 12-16-Jährige. Ideal für Schule und Heranführung.',
    example: 'Erwachsene im Bundestag haben sich überlegt, wie viel Geld arme Menschen vom Staat bekommen sollen. Jetzt müssen die Länder entscheiden, ob sie damit einverstanden sind.',
  },
];

export default function ReadingLevelScreen() {
  const { colors } = useTheme();
  const level = useSettingsStore((s) => s.readingLevel);
  const setLevel = useSettingsStore((s) => s.setReadingLevel);
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Lesestufe" subtitle="Wie soll dir Politik aufbereitet werden" />

        {OPTIONS.map((opt) => {
          const selected = level === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => setLevel(opt.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={opt.label}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
                  borderColor: selected ? colors.textInfo : colors.borderTertiary,
                  borderWidth: selected ? 1.5 : StyleSheet.hairlineWidth,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.label, { color: colors.textPrimary }]}>{opt.label}</Text>
                {selected ? <Icon name="check" color={colors.textInfo} size={18} /> : null}
              </View>
              <Text style={[styles.desc, { color: colors.textSecondary }]}>{opt.description}</Text>
              <Text style={[styles.exampleLabel, { color: colors.textTertiary }]}>BEISPIEL</Text>
              <View style={[styles.exampleBox, { backgroundColor: colors.bgSecondary }]}>
                <Text style={[styles.exampleText, { color: colors.textPrimary }]}>{opt.example}</Text>
              </View>
            </Pressable>
          );
        })}

        <View style={[styles.note, { backgroundColor: colors.bgSecondary }]}>
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            Die Lesestufe wirkt auf Status-Sätze und Volltexte. Wo wir noch keine vereinfachte Variante hinterlegt
            haben, fällt die App automatisch auf die Standard-Version zurück und markiert das transparent.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  card: { padding: 16, borderRadius: 12, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  label: { fontSize: 16, fontWeight: '500', letterSpacing: -0.2 },
  desc: { fontSize: 13, lineHeight: 19, marginBottom: 12 },
  exampleLabel: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 6 },
  exampleBox: { padding: 12, borderRadius: 8 },
  exampleText: { fontSize: 13, lineHeight: 19, fontFamily: 'Georgia' },
  note: { padding: 14, borderRadius: 10, marginTop: 12 },
  noteText: { fontSize: 12, lineHeight: 18, fontStyle: 'italic' },
});
