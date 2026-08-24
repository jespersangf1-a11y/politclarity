import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';
import { haptics } from '@/utils/haptics';
import { Icon } from '@/components/Icon';

interface Props { following: boolean; onPress: () => void; entity: 'thema' | 'akteur'; }

export function FollowButton({ following, onPress, entity }: Props) {
  const { colors } = useTheme();
  const handle = () => { haptics.medium(); onPress(); };
  const label = following ? `${entity === 'thema' ? 'Thema' : 'Akteur'} nicht mehr folgen` : `${entity === 'thema' ? 'Thema' : 'Akteur'} folgen`;
  return (
    <Pressable
      onPress={handle}
      accessibilityRole="button"
      accessibilityState={{ selected: following }}
      accessibilityLabel={label}
      style={[styles.base, { backgroundColor: following ? colors.bgSecondary : colors.textPrimary, borderColor: colors.borderTertiary }]}
    >
      <Icon name={following ? 'check' : 'plus'} size={15} color={following ? colors.textPrimary : colors.bgPrimary} />
      <Text style={[styles.label, { color: following ? colors.textPrimary : colors.bgPrimary }]}>{following ? 'Folge ich' : 'Folgen'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, borderRadius: radii.md, borderWidth: StyleSheet.hairlineWidth, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  label: { ...typography.smallMedium },
});
