import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Linking, Share, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';
import { FactCheckSection } from '@/components/topic/FactCheckSection';
import { useMediaArchiveStore } from '@/store/mediaArchiveStore';
import { topics } from '@/data/topics';
import { diskurse } from '@/data/diskurs';
import { politicians } from '@/data/politicians';

export default function MedienDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const items = useMediaArchiveStore((s) => s.items);
  const update = useMediaArchiveStore((s) => s.update);
  const remove = useMediaArchiveStore((s) => s.remove);

  const item = items.find((x) => x.id === id);
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState(item?.userNotes || '');
  const [tagDraft, setTagDraft] = useState('');

  if (!item) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]}>
        <View style={styles.notFound}>
          <Text style={{ color: colors.textPrimary, marginBottom: 14 }}>Diese Analyse ist nicht mehr im Archiv.</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={{ color: colors.textInfo }}>Zurück</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const wants = (k: string) => item.focuses.includes(k as any);

  const onShare = async () => {
    try {
      const md = toMarkdown(item);
      await Share.share({ title: item.title, message: md });
    } catch {}
  };

  const onDelete = () => {
    Alert.alert(
      'Aus dem Archiv löschen?',
      `"${item.title}" wird unwiderruflich entfernt.`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Löschen', style: 'destructive', onPress: () => { remove(item.id); router.back(); } },
      ],
    );
  };

  const addTag = () => {
    const t = tagDraft.trim();
    if (!t) return;
    if (item.userTags.includes(t)) return;
    update(item.id, { userTags: [...item.userTags, t] });
    setTagDraft('');
  };

  const removeTag = (tag: string) => {
    update(item.id, { userTags: item.userTags.filter((x) => x !== tag) });
  };

  const saveNotes = () => {
    update(item.id, { userNotes: notesDraft });
    setEditingNotes(false);
  };

  const empfehlungColor =
    item.empfehlung === 'gut-recherchiert' ? colors.teal600 :
    item.empfehlung === 'hoertenswert' ? colors.textInfo :
    item.empfehlung === 'oberflaechlich' ? colors.amber600 :
    colors.coral600;

  const empfehlungLabel: Record<typeof item.empfehlung, string> = {
    'gut-recherchiert': 'Gut recherchiert',
    'hoertenswert': 'Hörens-/Lesenswert',
    'oberflaechlich': 'Oberflächlich',
    'mit-vorsicht': 'Mit Vorsicht',
  };

  const depthLabel = item.depth === 'quick' ? 'Schnellanalyse' : item.depth === 'standard' ? 'Standard-Analyse' : 'Deep-Dive';

  const goNext = (a: { type: string; refId?: string; url?: string }) => {
    if (a.url) Linking.openURL(a.url).catch(() => {});
    else if (a.type === 'topic' && a.refId && topics[a.refId]) router.push(`/topic/${a.refId}`);
    else if (a.type === 'diskurs' && a.refId && diskurse[a.refId]) router.push(`/diskurs/${a.refId}`);
    else if (a.type === 'politician' && a.refId && politicians[a.refId]) router.push(`/politician/${a.refId}`);
    else if (a.type === 'glossar') router.push('/glossar');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerBar}>
          <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
            <Icon name="back" color={colors.textSecondary} size={18} />
            <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
          </Pressable>
          <View style={styles.headerActions}>
            <Pressable onPress={onShare} hitSlop={10}>
              <Icon name="share" color={colors.textSecondary} size={18} />
            </Pressable>
            <Pressable onPress={onDelete} hitSlop={10}>
              <Text style={[styles.deleteText, { color: colors.coral600 }]}>Löschen</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.metaTop}>
          <Text style={[styles.eyebrow, { color: colors.textTertiary }]}>{item.format.toUpperCase()} · {item.source}</Text>
          <Text style={[styles.savedAt, { color: colors.textTertiary }]}>{new Date(item.savedAt).toLocaleDateString('de-DE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{item.title}</Text>
        <Text style={[styles.subDate, { color: colors.textTertiary }]}>
          {item.date}{item.duration ? ` · ${item.duration}` : ''} · {depthLabel}
        </Text>

        {item.userPrompt ? (
          <View style={[styles.promptCard, { backgroundColor: colors.bgInfo, borderColor: colors.borderInfo }]}>
            <Text style={[styles.promptLabel, { color: colors.textInfo }]}>DEIN FOKUS</Text>
            <Text style={[styles.promptText, { color: colors.textInfo }]}>{item.userPrompt}</Text>
          </View>
        ) : null}

        {wants('summary') ? (
          <View style={[styles.oneSentBox, { backgroundColor: colors.bgSecondary, borderLeftColor: empfehlungColor }]}>
            <Text style={[styles.oneSentText, { color: colors.textPrimary }]}>{item.oneSentence}</Text>
          </View>
        ) : null}

        <View style={[styles.empfehlungCard, { borderColor: empfehlungColor }]}>
          <View style={[styles.empfBadge, { backgroundColor: empfehlungColor }]}>
            <Text style={[styles.empfBadgeText, { color: colors.bgPrimary }]}>{empfehlungLabel[item.empfehlung].toUpperCase()}</Text>
          </View>
          <Text style={[styles.empfText, { color: colors.textPrimary }]}>{item.empfehlungBegruendung}</Text>
        </View>

        {wants('summary') ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>WORUM ES GEHT</Text>
            <Text style={[styles.bodyText, { color: colors.textPrimary }]}>{item.worumGehtsBei}</Text>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>POLITISCHER RAHMEN</Text>
            <Text style={[styles.bodyText, { color: colors.textSecondary }]}>{item.bigPicture}</Text>
          </>
        ) : null}

        {wants('takeaways') && item.takeaways.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>KERNAUSSAGEN ZUM MITNEHMEN</Text>
            <View style={[styles.takeBox, { backgroundColor: colors.bgInfo }]}>
              {item.takeaways.map((t, i) => (
                <View key={i} style={styles.takeRow}>
                  <Text style={[styles.takeNum, { color: colors.textInfo }]}>{i + 1}.</Text>
                  <Text style={[styles.takeText, { color: colors.textInfo }]}>{t}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {wants('participants') && item.participants.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>BETEILIGTE MIT POSITION</Text>
            <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
              {item.participants.map((p, i) => {
                const isClickable = p.politicianId && politicians[p.politicianId];
                return (
                  <Pressable
                    key={i}
                    onPress={() => isClickable && router.push(`/politician/${p.politicianId}`)}
                    disabled={!isClickable}
                    style={({ pressed }) => [
                      styles.partRow,
                      {
                        backgroundColor: pressed && isClickable ? colors.bgSecondary : 'transparent',
                        borderBottomColor: colors.borderTertiary,
                        borderBottomWidth: i < item.participants.length - 1 ? StyleSheet.hairlineWidth : 0,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.partName, { color: colors.textPrimary }]}>{p.name}{isClickable ? ' ›' : ''}</Text>
                      <Text style={[styles.partRole, { color: colors.textTertiary }]}>{p.rolle}</Text>
                      <Text style={[styles.partHaltung, { color: colors.textSecondary }]}>{p.haltung}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}

        {wants('factcheck') && item.factClaims.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>FAKTENCHECK</Text>
            <FactCheckSection claims={item.factClaims} />
          </>
        ) : null}

        {wants('talkingpoints') && item.talkingPointsSpotted.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>TALKING POINTS GESPOTTED</Text>
            {item.talkingPointsSpotted.map((tp, i) => (
              <Pressable
                key={i}
                onPress={() => tp.diskursId && diskurse[tp.diskursId] && router.push(`/diskurs/${tp.diskursId}`)}
                disabled={!tp.diskursId || !diskurse[tp.diskursId || '']}
                style={({ pressed }) => [
                  styles.tpCard,
                  { borderColor: colors.borderTertiary, backgroundColor: pressed && tp.diskursId ? colors.bgSecondary : colors.bgPrimary },
                ]}
              >
                <Text style={[styles.tpPhrase, { color: colors.textPrimary }]}>{tp.phrase}</Text>
                <Text style={[styles.tpFrame, { color: colors.textTertiary }]}>Frame: {tp.frame}</Text>
                <Text style={[styles.tpEinordnung, { color: colors.textSecondary }]}>{tp.einordnung}</Text>
                {tp.diskursId && diskurse[tp.diskursId] ? (
                  <Text style={[styles.tpLink, { color: colors.textInfo }]}>Mehr im Diskurs „{diskurse[tp.diskursId].title}" ›</Text>
                ) : null}
              </Pressable>
            ))}
          </>
        ) : null}

        {wants('redflags') && item.rotFlaggenSpotted.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>RED FLAGS</Text>
            <View style={[styles.warnBox, { borderColor: colors.coral600, backgroundColor: colors.bgInfo }]}>
              {item.rotFlaggenSpotted.map((f, i) => (
                <View key={i} style={styles.warnRow}>
                  <Text style={[styles.warnDot, { color: colors.coral600 }]}>!</Text>
                  <Text style={[styles.warnText, { color: colors.textPrimary }]}>{f}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {wants('actions') && item.nextActions.length > 0 ? (
          <>
            <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>HANDLUNGSEMPFEHLUNGEN</Text>
            <View style={[styles.list, { borderColor: colors.borderTertiary }]}>
              {item.nextActions.map((a, i) => (
                <Pressable
                  key={i}
                  onPress={() => goNext(a)}
                  style={({ pressed }) => [
                    styles.actionRow,
                    {
                      backgroundColor: pressed ? colors.bgSecondary : 'transparent',
                      borderBottomColor: colors.borderTertiary,
                      borderBottomWidth: i < item.nextActions.length - 1 ? StyleSheet.hairlineWidth : 0,
                    },
                  ]}
                >
                  <Text style={[styles.actionType, { color: colors.textTertiary }]}>{a.type.toUpperCase()}</Text>
                  <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>{a.label}</Text>
                  <Icon name="chevron" color={colors.textTertiary} size={13} />
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>MEINE NOTIZEN</Text>
        {editingNotes ? (
          <>
            <TextInput
              value={notesDraft}
              onChangeText={setNotesDraft}
              multiline
              placeholder="Was bleibt dir wichtig?"
              placeholderTextColor={colors.textTertiary}
              style={[styles.notesEdit, { color: colors.textPrimary, backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}
              textAlignVertical="top"
              autoFocus
            />
            <View style={styles.noteBtns}>
              <Pressable onPress={() => { setNotesDraft(item.userNotes || ''); setEditingNotes(false); }} style={[styles.noteBtn, { borderColor: colors.borderTertiary }]}>
                <Text style={[styles.noteBtnText, { color: colors.textSecondary }]}>Abbrechen</Text>
              </Pressable>
              <Pressable onPress={saveNotes} style={[styles.noteBtnPrimary, { backgroundColor: colors.textPrimary }]}>
                <Text style={[styles.noteBtnPrimaryText, { color: colors.bgPrimary }]}>Speichern</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <Pressable
            onPress={() => setEditingNotes(true)}
            style={({ pressed }) => [
              styles.notesCard,
              { backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary, borderColor: colors.borderTertiary },
            ]}
          >
            {item.userNotes ? (
              <Text style={[styles.notesText, { color: colors.textPrimary }]}>{item.userNotes}</Text>
            ) : (
              <Text style={[styles.notesEmpty, { color: colors.textTertiary }]}>Tippe, um eigene Notizen hinzuzufügen.</Text>
            )}
            <Text style={[styles.notesEdit2, { color: colors.textInfo }]}>{item.userNotes ? 'Bearbeiten' : 'Hinzufügen'} ›</Text>
          </Pressable>
        )}

        <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>TAGS</Text>
        <View style={styles.tagsRow}>
          {item.userTags.map((t) => (
            <Pressable
              key={t}
              onPress={() => removeTag(t)}
              accessibilityRole="button"
              accessibilityLabel={`Tag ${t} entfernen`}
              style={({ pressed }) => [
                styles.tag,
                { backgroundColor: pressed ? colors.bgTertiary : colors.bgSecondary, borderColor: colors.borderTertiary },
              ]}
            >
              <Text style={[styles.tagText, { color: colors.textPrimary }]}>{t}</Text>
              <Text style={[styles.tagX, { color: colors.textTertiary }]}>×</Text>
            </Pressable>
          ))}
          <View style={[styles.tagInputWrap, { borderColor: colors.borderTertiary }]}>
            <TextInput
              value={tagDraft}
              onChangeText={setTagDraft}
              onSubmitEditing={addTag}
              placeholder="+ Tag hinzufügen"
              placeholderTextColor={colors.textTertiary}
              style={[styles.tagInput, { color: colors.textPrimary }]}
            />
          </View>
        </View>

        <View style={[styles.disclaimer, { backgroundColor: colors.bgSecondary }]}>
          <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
            Diese Einordnung bezieht sich auf konkrete Aussagen, nicht auf Personen. POLITclarity bewertet keine
            Menschen, nur Behauptungen — und macht Tier-1-Quellen sichtbar, wo immer möglich.
          </Text>
        </View>

        {item.submittedInput ? (
          <Text style={[styles.foot, { color: colors.textTertiary }]}>Quelle: {item.submittedInput}</Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function toMarkdown(item: any): string {
  return `# ${item.title}
${item.source} · ${item.date}

${item.oneSentence}

${item.takeaways.map((t: string, i: number) => `${i + 1}. ${t}`).join('\n')}

Erstellt mit POLITclarity am ${new Date(item.savedAt).toLocaleDateString('de-DE')}.`;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  headerBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backText: { fontSize: 13 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  deleteText: { fontSize: 12, fontWeight: '500' },
  metaTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  eyebrow: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.6 },
  savedAt: { fontSize: 10.5 },
  title: { fontSize: 22, fontWeight: '500', letterSpacing: -0.5, lineHeight: 27, marginBottom: 4 },
  subDate: { fontSize: 11.5, marginBottom: 14 },
  promptCard: { padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 14 },
  promptLabel: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, marginBottom: 4 },
  promptText: { fontSize: 12.5, lineHeight: 18 },
  oneSentBox: { padding: 14, borderRadius: 8, borderLeftWidth: 3, marginBottom: 10 },
  oneSentText: { fontSize: 14, lineHeight: 20, fontFamily: 'Georgia', letterSpacing: -0.1 },
  empfehlungCard: { borderWidth: 1.5, borderRadius: 10, padding: 12 },
  empfBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, marginBottom: 8 },
  empfBadgeText: { fontSize: 10, fontWeight: '600', letterSpacing: 0.4 },
  empfText: { fontSize: 12.5, lineHeight: 18 },
  sectionTag: { fontSize: 11, fontWeight: '500', marginTop: 22, marginBottom: 10, letterSpacing: 0.4 },
  bodyText: { fontSize: 13.5, lineHeight: 20 },
  takeBox: { padding: 14, borderRadius: 10, gap: 8 },
  takeRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  takeNum: { fontSize: 13, fontWeight: '600', minWidth: 18 },
  takeText: { flex: 1, fontSize: 13, lineHeight: 19 },
  list: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 },
  partRow: { padding: 12 },
  partName: { fontSize: 13.5, fontWeight: '500', marginBottom: 2 },
  partRole: { fontSize: 11, marginBottom: 4, letterSpacing: 0.2 },
  partHaltung: { fontSize: 12, lineHeight: 17 },
  tpCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 12, marginBottom: 8 },
  tpPhrase: { fontSize: 13, fontWeight: '500', lineHeight: 18, marginBottom: 6, fontStyle: 'italic' },
  tpFrame: { fontSize: 11, lineHeight: 16, marginBottom: 4 },
  tpEinordnung: { fontSize: 12, lineHeight: 17, marginBottom: 6 },
  tpLink: { fontSize: 11.5, fontWeight: '500' },
  warnBox: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 8 },
  warnRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  warnDot: { fontSize: 16, fontWeight: '700', minWidth: 14 },
  warnText: { flex: 1, fontSize: 12.5, lineHeight: 18 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  actionType: { fontSize: 9.5, fontWeight: '500', letterSpacing: 0.4, minWidth: 60 },
  actionLabel: { flex: 1, fontSize: 12.5, lineHeight: 17 },
  notesEdit: { minHeight: 100, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, fontSize: 13, lineHeight: 18 },
  noteBtns: { flexDirection: 'row', gap: 10, marginTop: 10 },
  noteBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  noteBtnText: { fontSize: 13 },
  noteBtnPrimary: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  noteBtnPrimaryText: { fontSize: 13, fontWeight: '500' },
  notesCard: { padding: 14, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  notesText: { fontSize: 13, lineHeight: 19, marginBottom: 8 },
  notesEmpty: { fontSize: 12, fontStyle: 'italic', marginBottom: 8 },
  notesEdit2: { fontSize: 11.5, fontWeight: '500' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth },
  tagText: { fontSize: 12 },
  tagX: { fontSize: 14 },
  tagInputWrap: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, paddingHorizontal: 10 },
  tagInput: { fontSize: 12, paddingVertical: 6, minWidth: 110 },
  disclaimer: { padding: 14, borderRadius: 10, marginTop: 22 },
  disclaimerText: { fontSize: 11.5, lineHeight: 17, fontStyle: 'italic' },
  foot: { fontSize: 10.5, lineHeight: 15, marginTop: 14, fontStyle: 'italic' },
});
