// Liest Expo-Public-Env-Variablen sicher aus, ohne TDZ-Risiken durch
// gegenseitige Modul-Imports. Wird von dataService und medien.tsx beide
// genutzt, ohne dass ein Modul auf das andere wartet.

declare const process: any;

function readEnv(name: string): string | null {
  try {
    if (typeof process !== 'undefined' && process.env && process.env[name]) {
      return String(process.env[name]);
    }
  } catch {}
  return null;
}

export const API_BASE_URL: string | null = readEnv('EXPO_PUBLIC_API_BASE_URL');
export const IS_LIVE_BACKEND: boolean = !!API_BASE_URL;
