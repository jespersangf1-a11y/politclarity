import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { AvatarTint } from '@/data/types';

interface Props {
  initials: string;
  tint: AvatarTint;
  size?: number;
}

export function Avatar({ initials, tint, size = 42 }: Props) {
  const { colors } = useTheme();
  const tintBg = {
    'av-purple': colors.purple50,
    'av-teal': colors.teal50,
    'av-amber': colors.amber50,
    'av-coral': colors.coral50,
    'av-info': colors.bgInfo,
  }[tint];
  const tintFg = {
    'av-purple': colors.purple600,
    'av-teal': colors.teal600,
    'av-amber': colors.amber600,
    'av-coral': colors.coral600,
    'av-info': colors.textInfo,
  }[tint];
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
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontWeight: '500' },
});
