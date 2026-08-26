import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { AvatarTint } from '@/data/types';

interface Props {
  initials: string;
  tint: AvatarTint;
  size?: number;
}

// Static tint→theme-key maps, hoisted to module scope so they aren't rebuilt
// every render. The actual color values are resolved from `colors` per
// render (theme-dependent), but the structure/keys are fixed.
const TINT_BG_KEYS = {
  'av-purple': 'purple50',
  'av-teal': 'teal50',
  'av-amber': 'amber50',
  'av-coral': 'coral50',
  'av-info': 'bgInfo',
} as const;
const TINT_FG_KEYS = {
  'av-purple': 'purple600',
  'av-teal': 'teal600',
  'av-amber': 'amber600',
  'av-coral': 'coral600',
  'av-info': 'textInfo',
} as const;

export const Avatar = React.memo(function Avatar({ initials, tint, size = 42 }: Props) {
  const { colors } = useTheme();
  const tintBg = colors[TINT_BG_KEYS[tint]];
  const tintFg = colors[TINT_FG_KEYS[tint]];
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: tintBg },
      ]}
    >
      <Text
        style={[styles.initials, { color: tintFg, fontSize: Math.max(11, size * 0.32) }]}
        maxFontSizeMultiplier={1.3}
      >
        {initials}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontWeight: '500' },
});
