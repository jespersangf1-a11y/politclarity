export interface ColorScheme {
  bgCanvas: string;
  bgPrimary: string;
  bgSecondary: string;
  bgTertiary: string;
  bgInfo: string;
  bgWarn: string;
  bgError: string;
  bgSuccess: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textInfo: string;
  borderTertiary: string;
  borderSecondary: string;
  borderInfo: string;
  teal50: string;
  teal600: string;
  teal800: string;
  purple50: string;
  purple600: string;
  amber50: string;
  amber600: string;
  coral50: string;
  coral600: string;
  live: string;
}

export const lightColors: ColorScheme = {
  bgCanvas: '#f1efe8',
  bgPrimary: '#ffffff',
  bgSecondary: '#f5f3ec',
  bgTertiary: '#efece4',
  bgInfo: '#e6f1fb',
  bgWarn: '#faeeda',
  bgError: '#faece7',
  bgSuccess: '#e1f5ee',
  textPrimary: '#1a1a18',
  textSecondary: '#5f5e5a',
  textTertiary: '#6d6c67',
  textInfo: '#185fa5',
  borderTertiary: 'rgba(26,26,24,0.08)',
  borderSecondary: 'rgba(26,26,24,0.16)',
  borderInfo: '#185fa5',
  teal50: '#e1f5ee',
  teal600: '#0f6e56',
  teal800: '#085041',
  purple50: '#eeedfe',
  purple600: '#3c3489',
  amber50: '#faeeda',
  amber600: '#854f0b',
  coral50: '#faece7',
  coral600: '#993c1d',
  live: '#c62828',
};

export const darkColors: ColorScheme = {
  bgCanvas: '#1a1a18',
  bgPrimary: '#232321',
  bgSecondary: '#2a2a27',
  bgTertiary: '#303030',
  bgInfo: '#0c1f3a',
  bgWarn: '#3d2c10',
  bgError: '#3a1f15',
  bgSuccess: '#143028',
  textPrimary: '#f5f3ec',
  textSecondary: '#b4b2a9',
  textTertiary: '#94938a',
  textInfo: '#85b7eb',
  borderTertiary: 'rgba(255,255,255,0.08)',
  borderSecondary: 'rgba(255,255,255,0.16)',
  borderInfo: '#85b7eb',
  teal50: '#143028',
  teal600: '#5dcaa5',
  teal800: '#9fe1cb',
  purple50: '#2a2649',
  purple600: '#afa9ec',
  amber50: '#3d2c10',
  amber600: '#fac775',
  coral50: '#3a1f15',
  coral600: '#f0997b',
  live: '#ef6d6d',
};
