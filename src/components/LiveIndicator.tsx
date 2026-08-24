import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { useLiveDataStore } from '@/store/liveDataStore';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Props {
  compact?: boolean;
  onPress?: () => void;
}

function humanAge(ms: number | null): string {
  if (ms == null) return '—';
  const diff = Date.now() - ms;
  if (diff < 5_000) return 'gerade eben';
  if (diff < 60_000) return `vor ${Math.floor(diff / 1000)} s`;
  if (diff < 3_600_000) return `vor ${Math.floor(diff / 60000)} Min`;
  return `vor ${Math.floor(diff / 3_600_000)} h`;
}

export function LiveIndicator({ compact = false, onPress }: Props) {
  const { colors } = useTheme();
  const apiOnline = useLiveDataStore((s) => s.apiOnline);
  const refreshing = useLiveDataStore((s) => s.bulkFetchStatus === 'loading');
  const lastBulkFetchAt = useLiveDataStore((s) => s.lastBulkFetchAt);

  const pulse = useRef(new Animated.Value(1)).current;
  const reduced = useReducedMotion();

  useEffect(() => {
    if (refreshing && !reduced) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 0.3, duration: 500, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 500, useNativeDriver: true }),
        ]),
      );
      loop.start();
      return () => loop.stop();
    } else {
      pulse.setValue(1);
    }
  }, [refreshing, reduced, pulse]);

  const status: 'live' | 'syncing' | 'offline' =
    refreshing ? 'syncing' :
    apiOnline === false ? 'offline' :
    'live';

  const dotColor =
    status === 'live' ? colors.teal600 :
    status === 'syncing' ? colors.textInfo :
    colors.coral600;

  const label =
    status === 'live' ? 'Live' :
    status === 'syncing' ? 'Aktualisiere' :
    'Offline';

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`Live-Status: ${label}, ${humanAge(lastBulkFetchAt)}`}
      style={({ pressed }) => [
        styles.wrap,
        compact ? styles.compact : null,
        { backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary, borderColor: colors.borderTertiary },
      ]}
    >
      <Animated.View style={[styles.dot, { backgroundColor: dotColor, opacity: pulse }]} />
      {!compact ? (
        <>
          <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
          <Text style={[styles.age, { color: colors.textTertiary }]}>· {humanAge(lastBulkFetchAt)}</Text>
        </>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 9, paddingVertical: 5,
    borderRadius: 12, borderWidth: StyleSheet.hairlineWidth,
  },
  compact: { paddingHorizontal: 5, paddingVertical: 5 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { fontSize: 11, fontWeight: '500' },
  age: { fontSize: 10 },
});
