import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';

interface Props { visible: boolean; onClose: () => void; children: React.ReactNode; title?: string; }

export function BottomSheet({ visible, onClose, children, title }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityRole="button" accessibilityLabel="Schließen" />
      <View
        accessibilityViewIsModal
        style={[styles.sheet, { backgroundColor: colors.bgPrimary, paddingBottom: insets.bottom + spacing.lg }]}
      >
        <View style={[styles.handle, { backgroundColor: colors.borderSecondary }]} />
        {title ? <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text> : null}
        {children}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, paddingTop: spacing.sm, paddingHorizontal: spacing.xl },
  handle: { width: 40, height: 4, borderRadius: radii.pill, alignSelf: 'center', marginBottom: spacing.md },
  title: { ...typography.title, marginBottom: spacing.md },
});
