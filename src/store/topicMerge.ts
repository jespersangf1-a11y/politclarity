import type { Topic } from '@/data/types';

// Compare two topics for RENDER-relevant equality, ignoring the fetch stamps
// (lastCheckedISO/lastUpdate) that the backend restamps every refresh, and
// ignoring `sectionFreshness` — demo-mode's `ageTopic` (src/data/dataService.ts)
// restamps its nested `lastCheckedISO` values to `now` on every fetch too, which
// would otherwise make every demo-mode topic compare unequal on every refresh.
// This is freshness metadata, not rendered tile content; the topic-detail screen
// gets fresh data via `refreshTopic`, not this bulk merge.
function sameContent(a: Topic, b: Topic): boolean {
  const strip = (t: Topic) =>
    JSON.stringify({ ...t, lastCheckedISO: '', lastUpdate: '', sectionFreshness: undefined });
  return strip(a) === strip(b);
}

// Merge fetched topics into the previous map, preserving object identity for
// unchanged entries so memoized consumers don't re-render. Returns `prev`
// unchanged (same ref) when nothing changed at all.
export function mergeTopics(prev: Record<string, Topic>, next: Record<string, Topic>): Record<string, Topic> {
  const prevKeys = Object.keys(prev);
  const nextKeys = Object.keys(next);
  let changed = prevKeys.length !== nextKeys.length;
  const out: Record<string, Topic> = {};
  for (const id of nextKeys) {
    const p = prev[id];
    if (p && sameContent(p, next[id])) {
      out[id] = p; // preserve reference
    } else {
      out[id] = next[id];
      changed = true;
    }
  }
  return changed ? out : prev;
}
