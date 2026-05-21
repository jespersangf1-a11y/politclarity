import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/useTheme';
import { Trend } from '@/data/types';

interface Props {
  trend?: Trend;
  size?: number;
}

export function TrendArrow({ trend, size = 12 }: Props) {
  const { colors } = useTheme();
  if (!trend) return null;
  const color =
    trend === 'up' ? colors.textInfo : trend === 'down' ? colors.coral600 : colors.textTertiary;
  return (
    <View style={styles.wrap}>
      <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
        {trend === 'up' && (
          <Path d="M2 9 6 4 10 9" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {trend === 'down' && (
          <Path d="M2 4 6 9 10 4" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {trend === 'flat' && (
          <Path d="M2 6h8" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center' },
});
