import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '@/theme/useTheme';

const STATES: Record<string, { code: string; name: string; path: string }> = {
  bw: { code: 'BW', name: 'Baden-Württemberg', path: 'M 60,140 L 100,135 L 110,170 L 95,195 L 70,195 L 55,175 Z' },
  by: { code: 'BY', name: 'Bayern', path: 'M 110,135 L 165,130 L 170,170 L 155,200 L 110,195 L 100,170 Z' },
  be: { code: 'BE', name: 'Berlin', path: 'M 138,72 L 148,72 L 148,82 L 138,82 Z' },
  bb: { code: 'BB', name: 'Brandenburg', path: 'M 120,55 L 165,55 L 170,95 L 125,98 Z' },
  hb: { code: 'HB', name: 'Bremen', path: 'M 70,55 L 80,55 L 80,65 L 70,65 Z' },
  hh: { code: 'HH', name: 'Hamburg', path: 'M 88,40 L 100,40 L 100,52 L 88,52 Z' },
  he: { code: 'HE', name: 'Hessen', path: 'M 75,100 L 105,98 L 110,135 L 80,135 Z' },
  mv: { code: 'MV', name: 'Mecklenburg-Vorpommern', path: 'M 100,30 L 165,30 L 168,55 L 100,55 Z' },
  ni: { code: 'NI', name: 'Niedersachsen', path: 'M 50,40 L 120,40 L 122,95 L 75,98 L 55,80 Z' },
  nw: { code: 'NW', name: 'Nordrhein-Westfalen', path: 'M 30,80 L 75,80 L 80,125 L 35,125 Z' },
  rp: { code: 'RP', name: 'Rheinland-Pfalz', path: 'M 40,125 L 80,125 L 75,160 L 45,160 Z' },
  sl: { code: 'SL', name: 'Saarland', path: 'M 35,160 L 55,160 L 55,175 L 35,175 Z' },
  sn: { code: 'SN', name: 'Sachsen', path: 'M 130,100 L 175,100 L 175,128 L 132,128 Z' },
  st: { code: 'ST', name: 'Sachsen-Anhalt', path: 'M 105,75 L 135,75 L 135,108 L 105,108 Z' },
  sh: { code: 'SH', name: 'Schleswig-Holstein', path: 'M 80,15 L 110,15 L 110,40 L 80,40 Z' },
  th: { code: 'TH', name: 'Thüringen', path: 'M 100,108 L 135,108 L 135,135 L 100,135 Z' },
};

const NAME_TO_KEY: Record<string, string> = {
  'baden-württemberg': 'bw', 'bw': 'bw',
  'bayern': 'by', 'by': 'by',
  'berlin': 'be', 'be': 'be',
  'brandenburg': 'bb', 'bb': 'bb',
  'bremen': 'hb', 'hb': 'hb',
  'hamburg': 'hh', 'hh': 'hh',
  'hessen': 'he', 'he': 'he',
  'mecklenburg-vorpommern': 'mv', 'mv': 'mv',
  'niedersachsen': 'ni', 'ni': 'ni',
  'nordrhein-westfalen': 'nw', 'nw': 'nw', 'nrw': 'nw',
  'rheinland-pfalz': 'rp', 'rp': 'rp',
  'saarland': 'sl', 'sl': 'sl',
  'sachsen': 'sn', 'sn': 'sn',
  'sachsen-anhalt': 'st', 'st': 'st',
  'schleswig-holstein': 'sh', 'sh': 'sh',
  'thüringen': 'th', 'th': 'th',
};

interface Props {
  highlight: string;
  height?: number;
}

export function GermanyMap({ highlight, height = 140 }: Props) {
  const { colors } = useTheme();
  const key = NAME_TO_KEY[highlight.toLowerCase()] || NAME_TO_KEY[highlight.toLowerCase().split(' ')[0]] || '';
  const highlighted = STATES[key];
  return (
    <View style={[styles.wrap, { height }]}>
      <Svg width="100%" height={height} viewBox="0 0 200 220">
        {Object.entries(STATES).map(([k, s]) => (
          <Path
            key={k}
            d={s.path}
            fill={k === key ? colors.textInfo : colors.bgSecondary}
            stroke={colors.borderTertiary}
            strokeWidth="0.5"
          />
        ))}
      </Svg>
      {highlighted ? (
        <View style={[styles.label, { backgroundColor: colors.bgInfo }]}>
          <Text style={[styles.labelText, { color: colors.textInfo }]}>{highlighted.name}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', alignItems: 'center', position: 'relative' },
  label: { position: 'absolute', bottom: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  labelText: { fontSize: 11, fontWeight: '500', letterSpacing: 0.4 },
});
