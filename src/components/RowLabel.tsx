import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon, IconName } from './Icon';

interface Props {
  icon: IconName;
  label: string;
  onAllPress?: () => void;
}

export const RowLabel = React.memo(function RowLabel({ icon, label, onAllPress }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Icon name={icon} size={14} color={colors.textTertiary} strokeWidth={1.8} />
        <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
      </View>
      <Pressable onPress={onAllPress} hitSlop={8}>
        <Text style={[styles.link, { color: colors.textTertiary }]}>alle ›</Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 2,
    marginBottom: 16,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 13, fontWeight: '500', letterSpacing: -0.07 },
  link: { fontSize: 11, fontWeight: '400' },
});
