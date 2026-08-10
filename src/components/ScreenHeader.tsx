import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { typography } from '@/theme/useTheme';
import { Icon } from './Icon';

interface Props {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightActions?: React.ReactNode;
  backLabel?: string;
}

export function ScreenHeader({ title, subtitle, onBack, rightActions, backLabel }: Props) {
  const { colors } = useTheme();
  const router = useRouter();
  const back = onBack || (() => router.back());
  return (
    <View style={styles.row}>
      <Pressable
        onPress={back}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Zurück"
        style={styles.backBtn}
      >
        <Icon name="back" color={colors.textSecondary} size={18} />
        {backLabel ? (
          <Text style={[styles.backLabel, { color: colors.textSecondary }]} numberOfLines={1}>
            {backLabel}
          </Text>
        ) : null}
      </Pressable>
      <View style={styles.titleWrap}>
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.textTertiary }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {rightActions ? <View style={styles.actions}>{rightActions}</View> : <View style={styles.spacer} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 22, gap: 8 },
  backBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minWidth: 28, height: 28, marginLeft: -4 },
  backLabel: { ...typography.smallMedium, marginLeft: 2 },
  titleWrap: { flex: 1 },
  title: { ...typography.screenHeaderTitle },
  subtitle: { ...typography.small, marginTop: 2 },
  spacer: { width: 28 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
