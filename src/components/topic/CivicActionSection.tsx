import React from 'react';
import { View, Text, StyleSheet, Pressable, Linking } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { CivicAction } from '@/data/types';
import { Icon } from '@/components/Icon';

interface Props {
  actions: CivicAction[];
}

export function CivicActionSection({ actions }: Props) {
  const { colors } = useTheme();
  const iconForType = (type: CivicAction['type']) => {
    switch (type) {
      case 'petition': return 'check' as const;
      case 'letter': return 'doc' as const;
      case 'event': return 'ballot' as const;
      case 'verband': return 'user' as const;
      case 'kontakt': return 'speech' as const;
    }
  };
  return (
    <View style={styles.list}>
      {actions.map((a, i) => (
        <Pressable
          key={i}
          onPress={() => a.url && Linking.openURL(a.url).catch(() => {})}
          accessibilityRole={a.url ? 'link' : undefined}
          accessibilityLabel={a.label}
          style={({ pressed }) => [
            styles.row,
            {
              backgroundColor: pressed && a.url ? colors.bgSecondary : colors.bgPrimary,
              borderColor: colors.borderTertiary,
            },
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: colors.bgInfo }]}>
            <Icon name={iconForType(a.type)} color={colors.textInfo} size={14} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>{a.label}</Text>
            <Text style={[styles.desc, { color: colors.textSecondary }]}>{a.description}</Text>
          </View>
          {a.url ? <Icon name="external" color={colors.textTertiary} size={14} /> : null}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 3 },
  desc: { fontSize: 12, lineHeight: 17 },
});
