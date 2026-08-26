import React from 'react';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

export type IconName =
  | 'back' | 'search' | 'user' | 'grid' | 'heart' | 'doc' | 'speech'
  | 'court' | 'ballot' | 'globe' | 'plus' | 'check' | 'chevron' | 'share' | 'external'
  | 'play' | 'pause' | 'bell' | 'tree' | 'info' | 'alert';

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  /** Icons are decorative by default (hidden from screen readers). Pass `accessible` + `accessibilityLabel` to opt a specific icon back in when it is the sole meaning carrier. */
  accessible?: boolean;
  accessibilityLabel?: string;
}

export const Icon = React.memo(function Icon({
  name,
  size = 18,
  color = 'currentColor',
  strokeWidth = 1.8,
  accessible = false,
  accessibilityLabel,
}: Props) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    accessible,
    accessibilityLabel,
    importantForAccessibility: (accessible ? 'yes' : 'no-hide-descendants') as 'yes' | 'no-hide-descendants',
  };
  switch (name) {
    case 'back':
      return <Svg {...props}><Path d="m15 18-6-6 6-6" /></Svg>;
    case 'search':
      return <Svg {...props}><Circle cx="11" cy="11" r="7" /><Path d="m20 20-3.5-3.5" /></Svg>;
    case 'user':
      return <Svg {...props}><Circle cx="12" cy="7" r="3" /><Path d="M5 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" /></Svg>;
    case 'grid':
      return <Svg {...props}><Rect x="3" y="3" width="7" height="7" rx="1" /><Rect x="14" y="3" width="7" height="7" rx="1" /><Rect x="3" y="14" width="7" height="7" rx="1" /><Rect x="14" y="14" width="7" height="7" rx="1" /></Svg>;
    case 'heart':
      return <Svg {...props}><Path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.29 1.51 4.04 3 5.5l7 7Z" /></Svg>;
    case 'doc':
      return <Svg {...props}><Rect x="6" y="3" width="12" height="18" rx="1" /><Line x1="9" y1="9" x2="15" y2="9" /><Line x1="9" y1="13" x2="15" y2="13" /><Line x1="9" y1="17" x2="13" y2="17" /></Svg>;
    case 'speech':
      return <Svg {...props}><Path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></Svg>;
    case 'court':
      return <Svg {...props}><Path d="M3 21h18" /><Path d="M5 21V8l7-4 7 4v13" /><Line x1="9" y1="13" x2="9" y2="20" /><Line x1="15" y1="13" x2="15" y2="20" /></Svg>;
    case 'ballot':
      return <Svg {...props}><Rect x="3" y="3" width="18" height="18" rx="2" /><Path d="m8 12 3 3 5-6" /></Svg>;
    case 'globe':
      return <Svg {...props}><Circle cx="12" cy="12" r="9" /><Path d="M3 12h18" /><Path d="M12 3a14 14 0 0 1 0 18" /><Path d="M12 3a14 14 0 0 0 0 18" /></Svg>;
    case 'plus':
      return <Svg {...props} strokeWidth={2}><Line x1="12" y1="5" x2="12" y2="19" /><Line x1="5" y1="12" x2="19" y2="12" /></Svg>;
    case 'check':
      return <Svg {...props} strokeWidth={2.2}><Path d="M20 6 9 17l-5-5" /></Svg>;
    case 'chevron':
      return <Svg {...props}><Path d="m9 18 6-6-6-6" /></Svg>;
    case 'share':
      return <Svg {...props}><Path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><Path d="m16 6-4-4-4 4" /><Path d="M12 2v13" /></Svg>;
    case 'external':
      return <Svg {...props}><Path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><Path d="M15 3h6v6" /><Path d="M10 14 21 3" /></Svg>;
    case 'play':
      return <Svg {...props}><Path d="M5 3l14 9-14 9V3z" /></Svg>;
    case 'pause':
      return <Svg {...props}><Rect x="6" y="4" width="4" height="16" rx="1" /><Rect x="14" y="4" width="4" height="16" rx="1" /></Svg>;
    case 'bell':
      return <Svg {...props}><Path d="M18 16v-5a6 6 0 1 0-12 0v5l-2 2v1h16v-1l-2-2z" /><Path d="M10 22a2 2 0 0 0 4 0" /></Svg>;
    case 'tree':
      return <Svg {...props}><Path d="M12 2v20" /><Path d="M5 8h14" /><Path d="M5 8c-2 0-2-3 0-3" /><Path d="M19 8c2 0 2-3 0-3" /><Path d="M5 14h14" /><Path d="M5 14c-2 0-2-3 0-3" /><Path d="M19 14c2 0 2-3 0-3" /></Svg>;
    case 'info':
      return <Svg {...props}><Circle cx="12" cy="12" r="9" /><Line x1="12" y1="11" x2="12" y2="16" /><Circle cx="12" cy="8" r="0.5" fill={color} /></Svg>;
    case 'alert':
      return <Svg {...props}><Path d="M10.3 3.86a2 2 0 0 1 3.4 0l8 14A2 2 0 0 1 20 21H4a2 2 0 0 1-1.7-3.14z" /><Line x1="12" y1="9" x2="12" y2="14" /><Circle cx="12" cy="17" r="0.5" fill={color} /></Svg>;
  }
});
