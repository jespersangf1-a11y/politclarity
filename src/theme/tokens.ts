export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  pill: 999,
  card: 12,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  xxl: 32,
} as const;

export const typography = {
  display: { fontSize: 28, fontWeight: '500' as const, letterSpacing: -0.6, lineHeight: 32 },
  title: { fontSize: 22, fontWeight: '500' as const, letterSpacing: -0.5, lineHeight: 26 },
  hero: { fontSize: 25, fontWeight: '500' as const, letterSpacing: -0.55, lineHeight: 29 },
  heading: { fontSize: 18, fontWeight: '500' as const, letterSpacing: -0.3, lineHeight: 24 },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 21 },
  bodyMedium: { fontSize: 14, fontWeight: '500' as const, lineHeight: 21 },
  small: { fontSize: 12, fontWeight: '400' as const, lineHeight: 17 },
  smallMedium: { fontSize: 12, fontWeight: '500' as const, lineHeight: 17 },
  tiny: { fontSize: 11, fontWeight: '400' as const, lineHeight: 15 },
  tinyMedium: { fontSize: 11, fontWeight: '500' as const, lineHeight: 15 },
  serif: { fontFamily: 'Georgia', fontStyle: 'italic' as const },
  serifLarge: { fontFamily: 'Georgia', fontStyle: 'italic' as const, fontSize: 19, lineHeight: 26 },
  serifSmall: { fontFamily: 'Georgia', fontStyle: 'italic' as const, fontSize: 13, lineHeight: 19 },
  screenTitle: { fontSize: 26, fontWeight: '500' as const, letterSpacing: -0.55, lineHeight: 30 },
  screenHeaderTitle: { fontSize: 17, fontWeight: '500' as const, letterSpacing: -0.3, lineHeight: 22 },
  eyebrow: { fontSize: 11, fontWeight: '500' as const, letterSpacing: 0.4, lineHeight: 15 },
} as const;
