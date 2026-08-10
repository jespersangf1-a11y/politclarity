import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, TextInput, Alert, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useBookmarkStore } from '@/store/bookmarkStore';
import { topics } from '@/data/topics';
import { Icon } from '@/components/Icon';

export default function BookmarksScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const items = useBookmarkStore((s) => s.bookmarks);
  const removeBookmark = useBookmarkStore((s) => s.remove);
  const updateNote = useBookmarkStore((s) => s.updateNote);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');

  const onExport = async (b: { snapshotStatus: string; note: string; savedAt: string; topicId: string }) => {
    const t = topics[b.topicId];
    const md = `# ${t?.title || b.topicId}\n\n_Gespeichert am ${new Date(b.savedAt).toLocaleString('de-DE')}_\n\n## Status (Snapshot)\n\n${b.snapshotStatus}\n\n## Notiz\n\n${b.note || '—'}\n\nQuelle: politclarity://topic/${b.topicId}`;
    try {
      await Share.share({ title: t?.title || 'POLITclarity-Notiz', message: md });
    } catch {}
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Recherche-Notizen" subtitle="Gespeicherte Status-Snapshots mit eigener Notiz" />

        {items.length === 0 ? (
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Noch keine Notizen</Text>
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              Auf jeder Themenseite kannst du den aktuellen Stand mit eigener Notiz festhalten und später als Markdown
              exportieren.
            </Text>
          </View>
        ) : (
          items.map((b) => {
            const t = topics[b.topicId];
            const editing = editingId === b.id;
            return (
              <View key={b.id} style={[styles.card, { borderColor: colors.borderTertiary }]}>
                <Pressable onPress={() => router.push(`/topic/${b.topicId}`)}>
                  <Text style={[styles.cardJuris, { color: colors.textTertiary }]}>{t?.juris || ''}</Text>
                  <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{t?.title || b.topicId}</Text>
                </Pressable>
                <Text style={[styles.snapshot, { color: colors.textSecondary, backgroundColor: colors.bgSecondary }]}>
                  {b.snapshotStatus}
                </Text>
                <Text style={[styles.savedAt, { color: colors.textTertiary }]}>
                  Stand vom {new Date(b.savedAt).toLocaleString('de-DE')}
                </Text>
                {editing ? (
                  <View style={[styles.noteEdit, { borderColor: colors.borderSecondary }]}>
                    <TextInput
                      value={draftNote}
                      onChangeText={setDraftNote}
                      placeholder="Notiz hinzufügen…"
                      placeholderTextColor={colors.textTertiary}
                      multiline
                      style={[styles.noteInput, { color: colors.textPrimary }]}
                    />
                    <View style={styles.noteActions}>
                      <Pressable onPress={() => setEditingId(null)}>
                        <Text style={[styles.linkText, { color: colors.textTertiary }]}>Abbrechen</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          updateNote(b.id, draftNote);
                          setEditingId(null);
                        }}
                      >
                        <Text style={[styles.linkText, { color: colors.textInfo, fontWeight: '500' }]}>Speichern</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => {
                      setDraftNote(b.note);
                      setEditingId(b.id);
                    }}
                  >
                    <Text style={[styles.note, { color: b.note ? colors.textPrimary : colors.textTertiary, fontStyle: b.note ? 'normal' : 'italic' }]}>
                      {b.note || 'Notiz hinzufügen…'}
                    </Text>
                  </Pressable>
                )}
                <View style={[styles.actionsRow, { borderTopColor: colors.borderTertiary }]}>
                  <Pressable onPress={() => onExport(b)}>
                    <Text style={[styles.linkText, { color: colors.textInfo, fontWeight: '500' }]}>Als Markdown teilen</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      Alert.alert('Notiz löschen?', undefined, [
                        { text: 'Abbrechen', style: 'cancel' },
                        { text: 'Löschen', style: 'destructive', onPress: () => removeBookmark(b.id) },
                      ]);
                    }}
                  >
                    <Text style={[styles.linkText, { color: colors.coral600 }]}>Löschen</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  empty: { paddingVertical: 60, alignItems: 'center' },
  emptyTitle: { fontSize: 17, fontWeight: '500', marginBottom: 10 },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 19, paddingHorizontal: 20 },
  card: { padding: 16, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, marginBottom: 12 },
  cardJuris: { fontSize: 11, fontWeight: '500', marginBottom: 4, letterSpacing: 0.2 },
  cardTitle: { fontSize: 17, fontWeight: '500', letterSpacing: -0.3, marginBottom: 10, lineHeight: 22 },
  snapshot: { fontSize: 13, lineHeight: 19, padding: 12, borderRadius: 8, marginBottom: 10 },
  savedAt: { fontSize: 11, marginBottom: 12, letterSpacing: 0.2 },
  note: { fontSize: 13.5, lineHeight: 20, marginBottom: 12, fontFamily: 'Georgia' },
  noteEdit: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, padding: 10, marginBottom: 12 },
  noteInput: { fontSize: 14, minHeight: 60 },
  noteActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16, marginTop: 8 },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth },
  linkText: { fontSize: 13 },
});
