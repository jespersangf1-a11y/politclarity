import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// Subscribes to the OS-level "Reduce Motion" accessibility setting so
// components can freeze decorative animations (pulses, shimmers) instead
// of merely slowing them down.
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (mounted) setReduced(v); });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { mounted = false; sub.remove(); };
  }, []);
  return reduced;
}
