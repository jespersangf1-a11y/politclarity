import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Line, Polyline, Circle, Text as SvgText } from 'react-native-svg';
import { useTheme } from '@/theme/useTheme';

export interface DriftPoint {
  date: string;
  position: number;
  note?: string;
}

interface Props {
  topic: string;
  points: DriftPoint[];
}

const W = 320;
const H = 130;
const PAD_X = 30;
const PAD_TOP = 14;
const PAD_BOTTOM = 30;

export function PositionDriftChart({ topic, points }: Props) {
  const { colors } = useTheme();
  if (points.length < 2) return null;

  const innerW = W - PAD_X * 2;
  const innerH = H - PAD_TOP - PAD_BOTTOM;
  const xs = points.map((_, i) => PAD_X + (i / (points.length - 1)) * innerW);
  const yFor = (pos: number) => PAD_TOP + innerH * (1 - (pos + 1) / 2);

  const linePts = xs.map((x, i) => `${x},${yFor(points[i].position)}`).join(' ');

  return (
    <View style={[styles.wrap, { borderColor: colors.borderTertiary, backgroundColor: colors.bgSecondary }]}>
      <Text style={[styles.label, { color: colors.textTertiary }]}>POSITIONSVERLAUF · {topic.toUpperCase()}</Text>
      <Svg width={W} height={H}>
        <Line x1={PAD_X} y1={yFor(1)} x2={W - PAD_X} y2={yFor(1)} stroke={colors.borderTertiary} strokeWidth={0.5} />
        <Line x1={PAD_X} y1={yFor(0)} x2={W - PAD_X} y2={yFor(0)} stroke={colors.borderTertiary} strokeWidth={0.5} strokeDasharray="3 3" />
        <Line x1={PAD_X} y1={yFor(-1)} x2={W - PAD_X} y2={yFor(-1)} stroke={colors.borderTertiary} strokeWidth={0.5} />
        <SvgText x={4} y={yFor(1) + 4} fontSize="9" fill={colors.textTertiary}>pro</SvgText>
        <SvgText x={4} y={yFor(0) + 4} fontSize="9" fill={colors.textTertiary}>neutr</SvgText>
        <SvgText x={4} y={yFor(-1) + 4} fontSize="9" fill={colors.textTertiary}>kontra</SvgText>
        <Polyline points={linePts} fill="none" stroke={colors.textInfo} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <Circle key={i} cx={xs[i]} cy={yFor(p.position)} r={3.5} fill={colors.textInfo} />
        ))}
        {points.map((p, i) => (
          <SvgText key={`d-${i}`} x={xs[i]} y={H - 12} fontSize="9" fill={colors.textTertiary} textAnchor="middle">
            {p.date}
          </SvgText>
        ))}
      </Svg>
      {points[points.length - 1].note ? (
        <Text style={[styles.note, { color: colors.textSecondary }]}>
          Aktuell: {points[points.length - 1].note}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 12, marginBottom: 10 },
  label: { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, marginBottom: 6 },
  note: { fontSize: 11.5, lineHeight: 16, marginTop: 4 },
});
