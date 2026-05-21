import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { useTheme } from '@/theme/useTheme';

interface Props {
  illustration?: 'silence' | 'search' | 'archive' | 'error' | 'offline';
  title: string;
  body?: string;
  cta?: { label: string; onPress: () => void };
}

function Illustration({ kind, color }: { kind: NonNullable<Props['illustration']>; color: string }) {
  const size = 72;
  if (kind === 'silence') {
    return (
      <Svg width={size} height={size} viewBox="0 0 72 72" fill="none">
        <Circle cx="36" cy="36" r="26" stroke={color} strokeWidth={1.2} strokeOpacity={0.4} />
        <Path d="M22 38 Q36 30 50 38" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
        <Circle cx="28" cy="30" r="1.5" fill={color} />
        <Circle cx="44" cy="30" r="1.5" fill={color} />
      </Svg>
    );
  }
  if (kind === 'search') {
    return (
      <Svg width={size} height={size} viewBox="0 0 72 72" fill="none">
        <Circle cx="30" cy="30" r="18" stroke={color} strokeWidth={1.6} />
        <Line x1="44" y1="44" x2="56" y2="56" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      </Svg>
    );
  }
  if (kind === 'archive') {
    return (
      <Svg width={size} height={size} viewBox="0 0 72 72" fill="none">
        <Path d="M14 22 L58 22 L58 56 L14 56 Z" stroke={color} strokeWidth={1.4} />
        <Line x1="14" y1="30" x2="58" y2="30" stroke={color} strokeWidth={1.4} />
        <Line x1="28" y1="38" x2="44" y2="38" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      </Svg>
    );
  }
  if (kind === 'offline') {
    return (
      <Svg width={size} height={size} viewBox="0 0 72 72" fill="none">
        <Path d="M12 30 Q36 12 60 30" stroke={color} strokeWidth={1.5} strokeOpacity={0.4} strokeLinecap="round" />
        <Path d="M22 38 Q36 26 50 38" stroke={color} strokeWidth={1.5} strokeOpacity={0.7} strokeLinecap="round" />
        <Circle cx="36" cy="48" r="3" fill={color} />
        <Line x1="14" y1="58" x2="58" y2="14" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      </Svg>
    );
  }
  // error
  return (
    <Svg width={size} height={size} viewBox="0 0 72 72" fill="none">
      <Circle cx="36" cy="36" r="26" stroke={color} strokeWidth={1.4} />
      <Line x1="36" y1="24" x2="36" y2="40" stroke={color} strokeWidth={2} strokeLinecap="round" />
      <Circle cx="36" cy="48" r="1.5" fill={color} />
    </Svg>
  );
}

export function EmptyState({ illustration = 'silence', title, body, cta }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <Illustration kind={illustration} color={colors.textTertiary} />
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      {body ? <Text style={[styles.body, { color: colors.textSecondary }]}>{body}</Text> : null}
      {cta ? (
        <Pressable
          onPress={cta.onPress}
          style={({ pressed }) => [
            styles.cta,
            { backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary, borderColor: colors.borderTertiary },
          ]}
        >
          <Text style={[styles.ctaText, { color: colors.textPrimary }]}>{cta.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 24, gap: 12 },
  title: { fontSize: 15, fontWeight: '500', textAlign: 'center', marginTop: 6 },
  body: { fontSize: 12.5, lineHeight: 18, textAlign: 'center', maxWidth: 280 },
  cta: { marginTop: 8, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  ctaText: { fontSize: 13, fontWeight: '500' },
});
