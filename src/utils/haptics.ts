let H: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  H = require('expo-haptics');
} catch {}

export const haptics = {
  light: () => { try { H?.impactAsync?.(H.ImpactFeedbackStyle?.Light); } catch {} },
  medium: () => { try { H?.impactAsync?.(H.ImpactFeedbackStyle?.Medium); } catch {} },
  heavy: () => { try { H?.impactAsync?.(H.ImpactFeedbackStyle?.Heavy); } catch {} },
  success: () => { try { H?.notificationAsync?.(H.NotificationFeedbackType?.Success); } catch {} },
  warning: () => { try { H?.notificationAsync?.(H.NotificationFeedbackType?.Warning); } catch {} },
  error: () => { try { H?.notificationAsync?.(H.NotificationFeedbackType?.Error); } catch {} },
  select: () => { try { H?.selectionAsync?.(); } catch {} },
};
