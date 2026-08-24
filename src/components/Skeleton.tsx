import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Props {
  height?: number;
  width?: number | string;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

export function Skeleton({ height = 14, width = '100%', radius = 6, style }: Props) {
  const { colors } = useTheme();
  const shimmer = useRef(new Animated.Value(0.5)).current;
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      // Static tint, no shimmer.
      shimmer.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0.5, duration: 800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduced, shimmer]);

  return (
    <Animated.View
      style={[
        { height, width: width as any, borderRadius: radius, backgroundColor: colors.bgSecondary, opacity: shimmer },
        style,
      ]}
    />
  );
}

export function TileSkeleton({ tall = false }: { tall?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.tile, { borderColor: colors.borderTertiary, minHeight: tall ? 180 : 100 }]}>
      <Skeleton height={10} width={80} />
      <Skeleton height={18} width="85%" style={{ marginTop: 10 }} />
      <Skeleton height={12} width="60%" style={{ marginTop: 8 }} />
      {tall ? (
        <>
          <Skeleton height={12} width="90%" style={{ marginTop: 14 }} />
          <Skeleton height={12} width="70%" style={{ marginTop: 6 }} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 12, marginBottom: 8 },
});
