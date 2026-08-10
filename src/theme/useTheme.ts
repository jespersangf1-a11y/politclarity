import { useColorScheme } from 'react-native';
import { lightColors, darkColors, ColorScheme } from './colors';
import { useSettingsStore } from '@/store/settingsStore';
import { radii, spacing, typography } from './tokens';

export function useTheme(): { colors: ColorScheme; isDark: boolean } {
  const systemScheme = useColorScheme();
  const themePref = useSettingsStore((s) => s.themePref);
  const isDark =
    themePref === 'dark' ? true : themePref === 'light' ? false : systemScheme === 'dark';
  return {
    colors: isDark ? darkColors : lightColors,
    isDark,
  };
}

export { radii, spacing, typography };
