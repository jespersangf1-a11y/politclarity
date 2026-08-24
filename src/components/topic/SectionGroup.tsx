import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, LayoutAnimation, Platform, UIManager } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { useReducedMotion } from '@/hooks/useReducedMotion';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface Props {
  title: string;
  badge?: string | number;
  defaultOpen?: boolean;
  hint?: string;
  children: React.ReactNode;
}

export function SectionGroup({ title, badge, defaultOpen = false, hint, children }: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(defaultOpen);
  const reduced = useReducedMotion();

  const toggle = () => {
    if (!reduced) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((v) => !v);
  };

  return (
    <View style={[styles.wrap, { borderColor: colors.borderTertiary }]}>
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={title}
        accessibilityHint="Zum Aus-/Einklappen doppeltippen"
        style={({ pressed }) => [styles.header, { backgroundColor: pressed ? colors.bgSecondary : 'transparent' }]}
      >
        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
            {badge !== undefined ? (
              <Text style={[styles.badge, { color: colors.textTertiary, backgroundColor: colors.bgSecondary }]}>
                {badge}
              </Text>
            ) : null}
          </View>
          {hint && !open ? (
            <Text style={[styles.hint, { color: colors.textTertiary }]} numberOfLines={1}>{hint}</Text>
          ) : null}
        </View>
        <View style={[styles.chevron, { transform: [{ rotate: open ? '90deg' : '0deg' }] }]}>
          <Icon name="chevron" color={colors.textTertiary} size={14} />
        </View>
      </Pressable>
      {open ? <View style={styles.content}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: -0.5 },
  header: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, gap: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '500', letterSpacing: -0.1 },
  badge: { fontSize: 11, fontWeight: '500', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  hint: { fontSize: 12, marginTop: 4 },
  chevron: { width: 18, alignItems: 'center', justifyContent: 'center' },
  content: { paddingBottom: 16 },
});
