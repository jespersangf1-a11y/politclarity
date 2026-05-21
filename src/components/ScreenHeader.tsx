import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { Icon } from './Icon';

interface Props {
  title: string;
  subtitle?: string;
  onBack?: () => void;
}

export function ScreenHeader({ title, subtitle, onBack }: Props) {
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
      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 22, gap: 8 },
  backBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', marginLeft: -4 },
  titleWrap: { flex: 1 },
  title: { fontSize: 17, fontWeight: '500', letterSpacing: -0.3 },
  subtitle: { fontSize: 12, marginTop: 2 },
  spacer: { width: 28 },
});
