import type { ColorScheme } from '../../theme/colors';

export type BannerTone = 'info' | 'warn' | 'error' | 'success';

export function bannerToneSurface(tone: BannerTone, c: ColorScheme): { bg: string; fg: string; border: string } {
  switch (tone) {
    case 'warn': return { bg: c.bgWarn, fg: c.amber600, border: c.amber600 };
    case 'error': return { bg: c.bgError, fg: c.coral600, border: c.coral600 };
    case 'success': return { bg: c.bgSuccess, fg: c.teal600, border: c.teal600 };
    case 'info':
    default: return { bg: c.bgInfo, fg: c.textInfo, border: c.borderInfo };
  }
}

export type BadgeTone = 'neutral' | 'info' | 'warn' | 'error' | 'success' | 'live';

export function badgeToneStyle(tone: BadgeTone, c: ColorScheme): { bg: string; fg: string } {
  switch (tone) {
    case 'info': return { bg: c.bgInfo, fg: c.textInfo };
    case 'warn': return { bg: c.bgWarn, fg: c.amber600 };
    case 'error': return { bg: c.bgError, fg: c.coral600 };
    case 'success': return { bg: c.bgSuccess, fg: c.teal600 };
    case 'live': return { bg: c.live, fg: '#ffffff' };
    case 'neutral':
    default: return { bg: c.bgSecondary, fg: c.textSecondary };
  }
}
