import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Line, Circle, Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { medienprofile, MediumProfile } from '@/data/medienkompass';

const W = 340;
const H = 320;
const PAD = 30;

export default function MedienkompassScreen() {
  const { colors } = useTheme();
  const [selected, setSelected] = useState<MediumProfile | null>(null);
  const innerW = W - PAD * 2;
  const innerH = H - PAD * 2;

  const xFor = (h: number) => PAD + ((h + 1) / 2) * innerW;
  const yFor = (v: number) => PAD + (1 - (v + 1) / 2) * innerH;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Medienkompass" subtitle="Wo Medien politisch stehen, wie verlässlich sie berichten" />

        <Text style={[styles.lead, { color: colors.textSecondary }]}>
          Position auf der Achse links–rechts (waagerecht) und in der Berichts-Verlässlichkeit (senkrecht: oben = höher).
          Punktgröße entspricht der Verlässlichkeit. Tippe einen Punkt für Details und Eigentümerstruktur.
        </Text>

        <View style={[styles.chartCard, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
          <Svg width={W} height={H}>
            <Rect x={PAD} y={PAD} width={innerW} height={innerH} fill="none" stroke={colors.borderTertiary} strokeWidth={0.5} />
            <Line x1={PAD} y1={H / 2} x2={W - PAD} y2={H / 2} stroke={colors.borderTertiary} strokeWidth={0.5} strokeDasharray="3 3" />
            <Line x1={W / 2} y1={PAD} x2={W / 2} y2={H - PAD} stroke={colors.borderTertiary} strokeWidth={0.5} strokeDasharray="3 3" />
            <SvgText x={PAD - 4} y={H / 2 + 4} fontSize="9" fill={colors.textTertiary} textAnchor="end">links</SvgText>
            <SvgText x={W - PAD + 4} y={H / 2 + 4} fontSize="9" fill={colors.textTertiary}>rechts</SvgText>
            <SvgText x={W / 2} y={PAD - 6} fontSize="9" fill={colors.textTertiary} textAnchor="middle">verlässlich</SvgText>
            <SvgText x={W / 2} y={H - PAD + 14} fontSize="9" fill={colors.textTertiary} textAnchor="middle">unzuverlässig</SvgText>

            {medienprofile.map((m) => {
              const cx = xFor(m.axisH);
              const cy = yFor(m.axisV);
              const r = 4 + m.reliability * 6;
              const isActive = selected?.id === m.id;
              return (
                <React.Fragment key={m.id}>
                  <Circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={isActive ? colors.textInfo : colors.textPrimary}
                    fillOpacity={isActive ? 1 : 0.65}
                    onPress={() => setSelected(m)}
                  />
                  <SvgText x={cx} y={cy + r + 10} fontSize="8.5" fill={colors.textSecondary} textAnchor="middle">
                    {m.name.length > 14 ? `${m.name.slice(0, 13)}…` : m.name}
                  </SvgText>
                </React.Fragment>
              );
            })}
          </Svg>
        </View>

        {selected ? (
          <View style={[styles.detail, { backgroundColor: colors.bgInfo, borderColor: colors.borderInfo }]}>
            <Text style={[styles.detailName, { color: colors.textInfo }]}>{selected.name}</Text>
            <Text style={[styles.detailType, { color: colors.textInfo }]}>{selected.type.replace('-', ' ')}</Text>
            <Text style={[styles.detailDesc, { color: colors.textInfo }]}>{selected.description}</Text>
            <Text style={[styles.detailMeta, { color: colors.textInfo }]}>Eigentümer: {selected.ownership}</Text>
            <Text style={[styles.detailMeta, { color: colors.textInfo }]}>Verlässlichkeit: {Math.round(selected.reliability * 100)}%</Text>
          </View>
        ) : null}

        <Text style={[styles.tag, { color: colors.textTertiary }]}>ALLE MEDIEN</Text>
        {medienprofile.map((m) => (
          <Pressable
            key={m.id}
            onPress={() => setSelected(m)}
            style={({ pressed }) => [
              styles.row,
              { backgroundColor: pressed ? colors.bgSecondary : 'transparent', borderBottomColor: colors.borderTertiary },
            ]}
          >
            <Text style={[styles.rowName, { color: colors.textPrimary }]}>{m.name}</Text>
            <Text style={[styles.rowType, { color: colors.textTertiary }]}>{m.type.replace('-', ' ')}</Text>
          </Pressable>
        ))}

        <Text style={[styles.foot, { color: colors.textTertiary }]}>
          Einordnungen sind redaktionell und basieren auf Inhalts-Analysen sowie wissenschaftlicher Literatur.
          Verlässlichkeit ≠ Wahrhaftigkeit einzelner Beiträge: Auch Medien mit hoher Einordnung können Fehler machen.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  lead: { fontSize: 12.5, lineHeight: 18, marginBottom: 14 },
  chartCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 8, alignItems: 'center', marginBottom: 14 },
  detail: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 14, marginBottom: 14 },
  detailName: { fontSize: 14, fontWeight: '500', marginBottom: 2 },
  detailType: { fontSize: 11, letterSpacing: 0.3, marginBottom: 8, textTransform: 'capitalize' },
  detailDesc: { fontSize: 12.5, lineHeight: 17, marginBottom: 8 },
  detailMeta: { fontSize: 11, lineHeight: 15 },
  tag: { fontSize: 11, fontWeight: '500', marginTop: 16, marginBottom: 10, letterSpacing: 0.4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  rowName: { fontSize: 13 },
  rowType: { fontSize: 11, textTransform: 'capitalize' },
  foot: { fontSize: 11, lineHeight: 16, fontStyle: 'italic', marginTop: 14 },
});
