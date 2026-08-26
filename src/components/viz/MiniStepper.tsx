import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';

interface Props {
  current: number;
  total: number;
}

export const MiniStepper = React.memo(function MiniStepper({ current, total }: Props) {
  const { colors } = useTheme();
  const items: React.ReactNode[] = [];
  for (let i = 1; i <= total; i++) {
    const isDone = i < current;
    const isNow = i === current;
    items.push(
      <View
        key={`d${i}`}
        style={[
          styles.dot,
          {
            width: isNow ? 8 : 6,
            height: isNow ? 8 : 6,
            borderRadius: (isNow ? 8 : 6) / 2,
            backgroundColor: isDone || isNow ? colors.textInfo : colors.borderSecondary,
            borderWidth: isNow ? 1.5 : 0,
            borderColor: isNow ? colors.bgInfo : 'transparent',
          },
        ]}
      />
    );
    if (i < total) {
      items.push(
        <View
          key={`l${i}`}
          style={[styles.line, { backgroundColor: i < current ? colors.textInfo : colors.borderSecondary }]}
        />
      );
    }
  }
  return <View style={styles.track}>{items}</View>;
});

const styles = StyleSheet.create({
  track: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dot: {},
  line: { flex: 1, height: 1.5 },
});
