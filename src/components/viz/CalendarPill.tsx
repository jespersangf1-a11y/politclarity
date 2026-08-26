import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';

interface Props {
  month: string;
  day: string;
  width?: number;
}

export const CalendarPill = React.memo(function CalendarPill({ month, day, width = 54 }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.cal, { width, borderColor: colors.borderSecondary, backgroundColor: colors.bgPrimary }]}>
      <View style={[styles.month, { backgroundColor: colors.bgSecondary }]}>
        <Text style={[styles.monthText, { color: colors.textSecondary }]}>{month}</Text>
      </View>
      <View style={styles.dayWrap}>
        <Text style={[styles.dayText, { color: colors.textPrimary }]}>{day}</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  cal: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 9, overflow: 'hidden' },
  month: { paddingVertical: 3 },
  monthText: { fontSize: 11, textAlign: 'center', letterSpacing: 0.6, fontWeight: '500' },
  dayWrap: { paddingVertical: 4 },
  dayText: { fontSize: 22, textAlign: 'center', fontWeight: '500', letterSpacing: -0.4 },
});
