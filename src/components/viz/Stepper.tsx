import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';

interface Props {
  current: number;
  total: number;
  currentLabel: string;
}

export const Stepper = React.memo(function Stepper({ current, total, currentLabel }: Props) {
  const { colors } = useTheme();
  const dots: React.ReactNode[] = [];
  for (let i = 1; i <= total; i++) {
    const isDone = i < current;
    const isNow = i === current;
    dots.push(
      <View
        key={`d${i}`}
        style={[
          styles.dot,
          {
            width: isNow ? 14 : 9,
            height: isNow ? 14 : 9,
            borderRadius: (isNow ? 14 : 9) / 2,
            backgroundColor: isDone || isNow ? colors.textInfo : colors.borderSecondary,
            borderWidth: isNow ? 3 : 0,
            borderColor: isNow ? colors.bgInfo : 'transparent',
          },
        ]}
      />
    );
    if (i < total) {
      dots.push(
        <View
          key={`l${i}`}
          style={[styles.line, { backgroundColor: i < current ? colors.textInfo : colors.borderSecondary }]}
        />
      );
    }
  }
  return (
    <View style={styles.container}>
      <View style={styles.track}>{dots}</View>
      <Text style={[styles.caption, { color: colors.textSecondary }]}>
        <Text style={{ color: colors.textInfo, fontWeight: '500' }}>{currentLabel}</Text>
        {' · Schritt '}{current}{' von '}{total}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { marginTop: 18, marginBottom: 4 },
  track: { flexDirection: 'row', alignItems: 'center' },
  dot: {},
  line: { flex: 1, height: 2 },
  caption: { marginTop: 12, fontSize: 13 },
});
