import React from 'react';
import { Pressable, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '@/theme/useTheme';

interface Props {
  big?: boolean;
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export const TileBase = React.memo(function TileBase({ big = false, onPress, children, style, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
          borderColor: big ? colors.borderSecondary : colors.borderTertiary,
          padding: big ? 22 : 14,
          borderRadius: big ? 14 : 10,
          opacity: pressed ? 0.95 : 1,
        },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  base: {
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'column',
  },
});
