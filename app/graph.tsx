import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Line, Circle, Text as SvgText } from 'react-native-svg';
import { useTheme } from '@/theme/useTheme';
import { ScreenHeader } from '@/components/ScreenHeader';
import { topics } from '@/data/topics';

interface Node { id: string; title: string; type: string; x: number; y: number; }
interface Edge { from: string; to: string; }

const W = 360;
const H = 480;

function buildGraph(): { nodes: Node[]; edges: Edge[] } {
  const allTopics = Object.values(topics);
  const edges: Edge[] = [];
  const involved = new Set<string>();
  allTopics.forEach((t) => {
    if (t.relatedTopics) {
      t.relatedTopics.forEach((rid) => {
        if (topics[rid]) {
          edges.push({ from: t.id, to: rid });
          involved.add(t.id);
          involved.add(rid);
        }
      });
    }
  });
  // Add a few synthetic edges based on shared actors / shared juris
  const buckets: Record<string, string[]> = {};
  allTopics.forEach((t) => {
    const key = t.juris.split('·')[0].trim();
    buckets[key] = buckets[key] || [];
    buckets[key].push(t.id);
  });
  Object.values(buckets).forEach((ids) => {
    if (ids.length >= 2) {
      for (let i = 0; i < ids.length - 1; i++) {
        edges.push({ from: ids[i], to: ids[i + 1] });
        involved.add(ids[i]);
        involved.add(ids[i + 1]);
      }
    }
  });

  const nodeIds = Array.from(involved);
  const radius = Math.min(W, H) / 2 - 36;
  const cx = W / 2;
  const cy = H / 2 - 8;
  const nodes: Node[] = nodeIds.map((id, i) => {
    const t = topics[id];
    const angle = (i / nodeIds.length) * 2 * Math.PI - Math.PI / 2;
    return {
      id,
      title: t.title,
      type: t.type,
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  });
  return { nodes, edges };
}

const TYPE_COLORS: Record<string, string> = {
  gesetzgebung: '#3c3489',
  reden: '#0f6e56',
  urteile: '#854f0b',
  personalien: '#185fa5',
  wahlen: '#993c1d',
  internationales: '#085041',
};

export default function GraphScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const graph = useMemo(buildGraph, []);
  const nodeMap = useMemo(() => Object.fromEntries(graph.nodes.map((n) => [n.id, n])), [graph]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScreenHeader title="Themen-Graph" subtitle="Wie Vorhaben miteinander verknüpft sind" />
        <Text style={[styles.lead, { color: colors.textSecondary }]}>
          Verbindungen zeigen direkte Verweise zwischen Themen sowie geteilte Akteure und Zuständigkeitsbereiche.
          Tippe einen Knoten, um das Thema zu öffnen.
        </Text>

        <View style={[styles.graphWrap, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }]}>
          <Svg width={W} height={H}>
            {graph.edges.map((e, i) => {
              const a = nodeMap[e.from];
              const b = nodeMap[e.to];
              if (!a || !b) return null;
              return <Line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={colors.borderTertiary} strokeWidth={1} />;
            })}
            {graph.nodes.map((n, i) => (
              <React.Fragment key={n.id}>
                <Circle cx={n.x} cy={n.y} r={9} fill={TYPE_COLORS[n.type] || colors.textPrimary} />
                <SvgText
                  x={n.x}
                  y={n.y + (n.y < H / 2 ? -14 : 22)}
                  fontSize="9.5"
                  fill={colors.textPrimary}
                  textAnchor="middle"
                >
                  {n.title.length > 22 ? `${n.title.slice(0, 21)}…` : n.title}
                </SvgText>
              </React.Fragment>
            ))}
          </Svg>
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>LEGENDE</Text>
        <View style={styles.legend}>
          {Object.entries(TYPE_COLORS).map(([k, c]) => (
            <View key={k} style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: c }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>{k}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.tag, { color: colors.textTertiary }]}>ALLE VERKNÜPFTEN THEMEN</Text>
        {graph.nodes.map((n) => (
          <Pressable
            key={n.id}
            onPress={() => router.push(`/topic/${n.id}`)}
            style={({ pressed }) => [
              styles.row,
              { borderBottomColor: colors.borderTertiary, backgroundColor: pressed ? colors.bgSecondary : 'transparent' },
            ]}
          >
            <View style={[styles.rowDot, { backgroundColor: TYPE_COLORS[n.type] || colors.textPrimary }]} />
            <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>{n.title}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
  lead: { fontSize: 12.5, lineHeight: 18, marginBottom: 16 },
  graphWrap: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 8, alignItems: 'center' },
  tag: { fontSize: 11, fontWeight: '500', marginTop: 22, marginBottom: 10, letterSpacing: 0.4 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  rowDot: { width: 8, height: 8, borderRadius: 4 },
  rowTitle: { fontSize: 13 },
});
