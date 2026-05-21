import React from 'react';
import { View, Text, StyleSheet, Pressable, Linking, Platform, Alert } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import type { NextStep } from '@/data/types';

function pad(n: number) { return n < 10 ? `0${n}` : `${n}`; }

function parseGermanDate(input: string): Date | null {
  // Accepts "TT.MM.JJJJ", "TT.MM.", "TT. Monat JJJJ" (best effort)
  const months: Record<string, number> = {
    januar: 0, februar: 1, märz: 2, maerz: 2, april: 3, mai: 4, juni: 5, juli: 6,
    august: 7, september: 8, oktober: 9, november: 10, dezember: 11,
  };
  const trimmed = input.trim();
  // Try TT.MM.JJJJ or TT.MM.
  const numMatch = trimmed.match(/^(\d{1,2})\.(\d{1,2})\.?(\d{4})?/);
  if (numMatch) {
    const day = parseInt(numMatch[1], 10);
    const month = parseInt(numMatch[2], 10) - 1;
    const year = numMatch[3] ? parseInt(numMatch[3], 10) : new Date().getFullYear();
    return new Date(year, month, day, 9, 0, 0);
  }
  // Try TT. Monat JJJJ
  const wordMatch = trimmed.match(/^(\d{1,2})\.\s*([A-Za-zäöüÄÖÜ]+)\s*(\d{4})?/);
  if (wordMatch) {
    const day = parseInt(wordMatch[1], 10);
    const month = months[wordMatch[2].toLowerCase()];
    const year = wordMatch[3] ? parseInt(wordMatch[3], 10) : new Date().getFullYear();
    if (month !== undefined) return new Date(year, month, day, 9, 0, 0);
  }
  return null;
}

function fmtICS(d: Date): string {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
}

function buildICS(title: string, description: string, start: Date): string {
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//POLITclarity//DE',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@politclarity`,
    `DTSTAMP:${fmtICS(new Date())}`,
    `DTSTART:${fmtICS(start)}`,
    `DTEND:${fmtICS(end)}`,
    `SUMMARY:${title.replace(/[\r\n]/g, ' ')}`,
    `DESCRIPTION:${description.replace(/[\r\n]/g, ' ')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\n');
}

interface Props {
  topicTitle: string;
  steps: NextStep[];
}

export function CalendarExport({ topicTitle, steps }: Props) {
  const { colors } = useTheme();
  if (!steps || steps.length === 0) return null;

  const exportStep = (step: NextStep) => {
    const date = parseGermanDate(step.date);
    if (!date) {
      Alert.alert('Datum nicht erkannt', `"${step.date}" konnte nicht in ein Kalender-Datum übersetzt werden.`);
      return;
    }
    const ics = buildICS(`POLITclarity: ${topicTitle}`, step.text, date);
    const dataUrl = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
    Linking.canOpenURL(dataUrl).then((supported) => {
      if (supported) {
        Linking.openURL(dataUrl).catch(() => {
          Alert.alert('Export nicht möglich', 'Der Kalender-Export konnte nicht geöffnet werden.');
        });
      } else if (Platform.OS === 'web') {
        Linking.openURL(dataUrl);
      } else {
        Alert.alert('Termin gemerkt', `${step.date}: ${step.text}\n\nÖffne deinen Kalender, um den Termin manuell einzutragen.`);
      }
    });
  };

  return (
    <View style={[styles.wrap, { borderColor: colors.borderTertiary }]}>
      <View style={styles.header}>
        <Icon name="bell" color={colors.textInfo} size={14} />
        <Text style={[styles.headerText, { color: colors.textPrimary }]}>Termine in deinen Kalender</Text>
      </View>
      <Text style={[styles.subtle, { color: colors.textTertiary }]}>
        Tippe einen Termin, um eine Kalender-Datei zu erstellen. Funktioniert mit Apple Kalender, Google Kalender, Outlook.
      </Text>
      <View style={styles.list}>
        {steps.map((step, idx) => (
          <Pressable
            key={idx}
            onPress={() => exportStep(step)}
            accessibilityRole="button"
            accessibilityLabel={`Termin am ${step.date} exportieren`}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                borderTopColor: colors.borderTertiary,
                borderTopWidth: idx === 0 ? 0 : StyleSheet.hairlineWidth,
              },
            ]}
          >
            <View style={[styles.datePill, { backgroundColor: colors.bgTertiary, borderColor: colors.borderTertiary }]}>
              <Text style={[styles.dateText, { color: colors.textPrimary }]}>{step.date}</Text>
            </View>
            <Text style={[styles.stepText, { color: colors.textSecondary }]} numberOfLines={2}>{step.text}</Text>
            <Icon name="chevron" color={colors.textTertiary} size={14} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 12, marginTop: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  headerText: { fontSize: 13, fontWeight: '500' },
  subtle: { fontSize: 11, lineHeight: 15, marginBottom: 10 },
  list: {},
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  datePill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: StyleSheet.hairlineWidth },
  dateText: { fontSize: 11, fontWeight: '500' },
  stepText: { flex: 1, fontSize: 12, lineHeight: 17 },
});
