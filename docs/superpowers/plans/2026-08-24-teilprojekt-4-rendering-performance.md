# Teilprojekt 4 — Rendering-Performance — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Safe, layout-neutral re-render/lifecycle wins (identity-preserving topic merge, `React.memo`, memoized computations, background-paused interval) plus `FlatList` virtualization for the simple vertical growth lists.

**Architecture:** A pure `mergeTopics` helper preserves object identity for unchanged topics so `refreshAll` stops replacing every topic each fetch — the linchpin that makes `React.memo` on leaf components actually reduce re-renders. Stable props + memoized computations remove the per-render cascade; the 2-min interval pauses when backgrounded; the 4 simple vertical lists become `FlatList`. The overview grid stays `ScrollView`.

**Tech Stack:** React 19, RN 0.81, Expo SDK 54. No new deps (`FlatList` built-in). Tests via `tsx --test` on the RN-free helpers.

**Spec:** `docs/superpowers/specs/2026-08-24-teilprojekt-4-rendering-performance-design.md`

## Global Constraints

- **No device profiler here** — actual FPS/memory gain + `FlatList` layout correctness are verified by the device checklist (Task 7). Automated verification = the RN-free helper unit tests + `tsc` + lint.
- **Order matters:** the identity-preserving merge (Task 1) + stable props (Task 4) must land BEFORE `React.memo` (Task 5), or the memo won't bite.
- **`mergeTopics` equality ignores the always-changing fetch stamps** (`lastCheckedISO`, `lastUpdate`) — the backend restamps them every refresh, so comparing them would defeat identity preservation. Compare the rest.
- **Overview grid stays `ScrollView`** (E3). Only `topics-list`, `akteure-list`, `folgen`, `LiveTopicsList` become `FlatList`.
- **`FlatList` windowing defaults:** `initialNumToRender={8}`, `maxToRenderPerBatch={8}`, `windowSize={7}`; screen chrome → `ListHeaderComponent`; empty → `ListEmptyComponent`; no nested VirtualizedList (chrome goes in the header, not around the list).
- No new deps. Behavior unchanged — only fewer re-renders / virtualized lists.
- **Runner:** root `npm test` (`tsx --test "src/**/*.test.ts"`). Each task ends with `npx tsc --noEmit` (root) 0 errors, relevant tests green, `npm run lint` no NEW warnings on touched files, and a commit. Do NOT push.
- **Branch `teilprojekt-4-rendering-performance`, stacked on T3.** Reconcile against the ACTUAL current files (T1b changed `liveDataStore`/`useLiveAll`/`overviewRows`; T3 touched some components).

---

### Task 0: `mergeTopics` identity-preserving helper (P3 linchpin)

**Files:**
- Create: `src/store/topicMerge.ts`
- Test: `src/store/topicMerge.test.ts`

**Interfaces:**
- Produces: `mergeTopics(prev: Record<string, Topic>, next: Record<string, Topic>): Record<string, Topic>` — returns `prev` (same ref) when nothing changed; otherwise a new map that reuses the `prev` object reference for every entry whose content (ignoring `lastCheckedISO`/`lastUpdate`) is unchanged.

- [ ] **Step 1: Write the failing test.** Create `src/store/topicMerge.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeTopics } from './topicMerge';
import type { Topic } from '@/data/types';

const t = (id: string, title: string, ts: string): Topic => ({
  id, type: 'gesetzgebung', juris: 'Bund', title,
  statusSentence: 's', statusFull: 'sf', actorChips: [], activity: 'active',
  lastUpdate: ts, nextSteps: [], actorPositions: [], streitpunkte: [],
  auswirkungen: [], hintergrund: '', verlauf: [], quellen: [], lastCheckedISO: ts,
} as Topic);

test('unchanged content keeps the prev reference even if timestamps differ', () => {
  const a = t('x', 'Titel', '2026-01-01T00:00:00Z');
  const prev = { x: a };
  const next = { x: t('x', 'Titel', '2026-02-02T00:00:00Z') }; // only timestamps differ
  const merged = mergeTopics(prev, next);
  assert.equal(merged, prev, 'whole map ref stable when nothing changed');
  assert.equal(merged.x, a, 'entry ref preserved');
});

test('changed content replaces the entry', () => {
  const prev = { x: t('x', 'Alt', 'ts') };
  const next = { x: t('x', 'Neu', 'ts') };
  const merged = mergeTopics(prev, next);
  assert.notEqual(merged, prev);
  assert.equal(merged.x.title, 'Neu');
});

test('added and removed ids are handled; unchanged siblings keep refs', () => {
  const a = t('a', 'A', 'ts');
  const prev = { a, b: t('b', 'B', 'ts') };
  const next = { a: t('a', 'A', 'ts2'), c: t('c', 'C', 'ts') }; // b removed, c added, a unchanged content
  const merged = mergeTopics(prev, next);
  assert.equal(merged.a, a, 'unchanged a keeps ref');
  assert.equal(merged.b, undefined, 'removed b dropped');
  assert.ok(merged.c, 'added c present');
});
```

- [ ] **Step 2: Run, expect FAIL** (`npx tsx --test src/store/topicMerge.test.ts`).

- [ ] **Step 3: Implement `topicMerge.ts`.**

```ts
import type { Topic } from '@/data/types';

// Compare two topics for RENDER-relevant equality, ignoring the fetch stamps
// (lastCheckedISO/lastUpdate) that the backend restamps every refresh.
function sameContent(a: Topic, b: Topic): boolean {
  const strip = (t: Topic) => JSON.stringify({ ...t, lastCheckedISO: '', lastUpdate: '' });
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
```

- [ ] **Step 4: Run, expect PASS**, then `npx tsc --noEmit` → 0.

- [ ] **Step 5: Commit.**
```
git add src/store/topicMerge.ts src/store/topicMerge.test.ts
git commit -m "feat(perf): mergeTopics identity-preserving merge (tested)"
```

---

### Task 1: Use `mergeTopics` in `refreshAll` + skip unchanged persist (P3)

**Files:**
- Modify: `src/store/liveDataStore.ts` (`refreshAll`, `persistCache` call)

**Interfaces:** Consumes `mergeTopics` (Task 0).

- [ ] **Step 1: Integrate.** Read the current `refreshAll` in `src/store/liveDataStore.ts`. Replace the `set({ topics: data, ... })` so it merges and only writes/persist when the merged map actually changed:

```ts
// inside refreshAll, after `const data = await fetchTopics();`
const now = Date.now();
const merged = mergeTopics(get().topics, data);
const topicsChanged = merged !== get().topics;
const next: Record<string, number> = { ...get().lastFetchedAtByTopic };
Object.keys(data).forEach((id) => { next[id] = now; });
set({
  ...(topicsChanged ? { topics: merged } : {}),
  bulkFetchStatus: 'success',
  lastBulkFetchAt: now,
  lastFetchedAtByTopic: next,
  apiOnline: true,
});
if (topicsChanged) {
  persistCache({ topics: merged, lastFetchedAtByTopic: next, lastBulkFetchAt: now });
}
```

Add `import { mergeTopics } from './topicMerge';` at the top. Keep the existing error handling. (When topics didn't change, we still update `lastBulkFetchAt`/status but skip the topics setState and the AsyncStorage write.)

- [ ] **Step 2: Verify.** `npx tsc --noEmit` → 0; `npm test` → existing tests pass; `npm run lint src/store/liveDataStore.ts` → no new warnings.

- [ ] **Step 3: Commit.**
```
git add src/store/liveDataStore.ts
git commit -m "perf(store): merge topics identity-preserving; skip persist when unchanged"
```

- [ ] **Device check:** a 2-min refresh with no backend changes does not re-render the overview tiles (React DevTools "Highlight updates").

---

### Task 2: Pause the interval when backgrounded + demo early-return (P3)

**Files:**
- Modify: `src/hooks/useLiveAll.ts`

- [ ] **Step 1: Gate the interval on AppState + demo.** Read the current `useLiveAll`. (a) Early-return the whole auto-refresh behavior when `!IS_LIVE_BACKEND` (import from `@/utils/env`): the initial fetch + interval + resume-refresh should not run in demo mode (the screen already shows its demo state). (b) Only run the `setInterval` while `AppState.currentState === 'active'`: clear the timer when the app goes to background and (re)start it on return to `'active'`. Keep the existing 30s coalesce (T1b) and the resume-refresh. Concretely: track app state in a ref; in the interval effect, start the timer only if active; in the existing AppState listener, on `'active'` (re)create the interval and on `'background'/'inactive'` clear it.

- [ ] **Step 2: Verify.** `npx tsc --noEmit` → 0; `npm run lint src/hooks/useLiveAll.ts` → no new warnings. Read the code to confirm: demo mode does no fetching; the interval is cleared on background and restarted on foreground; no double-interval leak (always `clearInterval` before creating a new one).

- [ ] **Step 3: Commit.**
```
git add src/hooks/useLiveAll.ts
git commit -m "perf(hooks): pause 2-min interval when backgrounded; skip auto-refresh in demo"
```

- [ ] **Device check:** background the app → no `/api/v1/topics` requests fire; foreground → refresh resumes.

---

### Task 3: `LiveBanner` stable signal (P3)

**Files:**
- Create: `src/components/liveSession.ts` (pure helper extracted from LiveBanner)
- Modify: `src/components/LiveBanner.tsx`
- Test: `src/components/liveSession.test.ts`

**Interfaces:**
- Produces: `sessionSignal(session: { id?: string } | null): string | null` — a stable string for the current live session (its id, or null).

- [ ] **Step 1: Failing test.** Create `src/components/liveSession.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sessionSignal } from './liveSession';

test('same session id yields the same signal string', () => {
  assert.equal(sessionSignal({ id: 'plenar-42' }), sessionSignal({ id: 'plenar-42' }));
  assert.equal(sessionSignal(null), null);
  assert.notEqual(sessionSignal({ id: 'a' }), sessionSignal({ id: 'b' }));
});
```

- [ ] **Step 2: Run, expect FAIL.**

- [ ] **Step 3: Implement `liveSession.ts`.**

```ts
export function sessionSignal(session: { id?: string } | null): string | null {
  return session && session.id ? session.id : null;
}
```

- [ ] **Step 4: Use it in `LiveBanner`.** Read `src/components/LiveBanner.tsx`. Its 60s interval calls `setSession(getCurrentLiveSession())` — a fresh object each time → re-render every minute. Change the interval to compute the signal and only `setState` when it CHANGED: keep the last signal in a ref, compute `const sig = sessionSignal(getCurrentLiveSession())`, and only `setSession(...)`/re-render when `sig !== lastSigRef.current`. Reconcile to the actual session shape (adapt `sessionSignal`'s param type if the session has no `id` — use whatever stable field identifies it, e.g. a title+time; keep the helper pure + tested).

- [ ] **Step 5: Verify** (`npx tsx --test src/components/liveSession.test.ts` PASS; `tsc` 0; lint no new).

- [ ] **Step 6: Commit.**
```
git add src/components/liveSession.ts src/components/liveSession.test.ts src/components/LiveBanner.tsx
git commit -m "perf(ui): LiveBanner only re-renders when the session signal changes"
```

---

### Task 4: Memoize overview computations + decorate-sort + Object.values (P2)

**Files:**
- Modify: `app/(tabs)/index.tsx` (ThemenView/RenderRow), `src/data/overviewRows.ts` (sort), `app/topics-list.tsx` (sort), `app/(tabs)/diskurs.tsx` (Object.values)

- [ ] **Step 1: Decorate-sort in `overviewRows.ts`.** Read `src/data/overviewRows.ts`. In `pickByType`, the sort comparator parses `new Date(a.lastCheckedISO)` per comparison. Replace with decorate-sort: map the filtered topics to `{ topic, ts: Date.parse(topic.lastCheckedISO || '') || 0 }` once, sort on `ts` (numeric), then map back to ids. Same order, no per-comparison `Date` allocation. Keep `overviewRows.ts` RN-free.

- [ ] **Step 2: Same decorate-sort in `topics-list.tsx`.** Apply the identical precompute-`ts`-then-sort transformation to the `topics-list` sort comparator.

- [ ] **Step 3: Memoize ThemenView.** In `app/(tabs)/index.tsx`: wrap `filteredRows` in `useMemo` (deps: `liveRows`, `liveTopicsMap`, `jurisFilter`, `focusThemen`, `focusQuellen`). Subscribe to `topics` ONCE in `ThemenView` and pass a memoized `getTopic` (or the map) down to `RenderRow` as a prop, instead of each `RenderRow` calling `useLiveDataStore((s) => s.topics)`. Wrap `RenderRow` in `React.memo` and memoize its `activeCount` (`useMemo`). Hoist the `fristCfg` fallback (`{ pct: 0, l: '', r: '', muted: true }`) to a module-level `const`. Pass stable `onPress` (the existing `handleTopic` is already stable via the component; ensure tiles receive `onTopic`+`id` or a `useCallback`-stable handler rather than a fresh arrow allocated in the map — reconcile against the current RenderRow structure).

- [ ] **Step 4: Diskurs `Object.values`.** In `app/(tabs)/diskurs.tsx`, hoist `Object.values(diskurse)` / `Object.values(SAMPLE_MEDIA_ANALYSES)` to module-level constants (they are static module data) or wrap in `useMemo(() => ..., [])`.

- [ ] **Step 5: Verify.** `npx tsc --noEmit` → 0; `npm test` → pass; `npm run lint` on touched files → no new warnings. Confirm behavior unchanged (same rows, same order) by reading the code.

- [ ] **Step 6: Commit.**
```
git add app/(tabs)/index.tsx src/data/overviewRows.ts app/topics-list.tsx app/(tabs)/diskurs.tsx
git commit -m "perf: memoize overview filteredRows/RenderRow, decorate-sort, hoist Object.values"
```

---

### Task 5: `React.memo` the leaf components (P1)

**Files:**
- Modify: `src/components/Icon.tsx`, `src/components/Avatar.tsx`, `src/components/tiles/*` (8), `src/components/viz/*`, `src/components/TrendArrow.tsx`, `src/components/RowLabel.tsx`

- [ ] **Step 1: Wrap each pure leaf in `React.memo`.** For each component file, change the export so the component is wrapped: `export const X = React.memo(function X(props) { ... })` (or `const X = (...) => {...}; export const XMemo` — but keep the SAME export name so callers are unchanged; wrap in place). These are pure functions of props + theme.

- [ ] **Step 2: Hoist Avatar tint maps.** In `src/components/Avatar.tsx`, move the two tint→color object literals (built every render) to module-level `const`s, indexed by the tint key. Keep the theme-dependent parts computed from `colors` (if a map value depends on theme, derive it once per render from `colors`, but the static structure is module-level).

- [ ] **Step 3: Verify.** `npx tsc --noEmit` → 0; `npm test` → pass; `npm run lint` → no new warnings. Confirm every wrapped component keeps its original export name (grep importers still resolve).

- [ ] **Step 4: Commit.**
```
git add src/components/Icon.tsx src/components/Avatar.tsx src/components/tiles src/components/viz src/components/TrendArrow.tsx src/components/RowLabel.tsx
git commit -m "perf: React.memo leaf components (Icon/Avatar/tiles/viz/TrendArrow/RowLabel); hoist Avatar maps"
```

- [ ] **Device check (React DevTools):** on a 2-min refresh with unchanged data, tiles/Icon/Avatar do NOT re-render (relies on Tasks 1+4 giving stable props).

---

### Task 6: `FlatList` the simple vertical lists (P4)

**Files:**
- Modify: `app/topics-list.tsx`, `app/akteure-list.tsx`, `app/(tabs)/folgen.tsx`, `src/components/LiveTopicsList.tsx`

- [ ] **Step 1: Convert each list to `FlatList`.** For each file, read the current `ScrollView` + `.map()` structure. Replace with a single `FlatList`:
  - `data` = the array currently mapped.
  - `keyExtractor={(item) => item.id}` (use the row's stable id).
  - `renderItem={({ item }) => <RowComponent … />}` — extract the row JSX into a memoized component if it isn't already (so virtualization + memo compose).
  - `ListHeaderComponent` = the screen chrome (header, filter chips, section titles) that currently sits above the `.map()`.
  - `ListEmptyComponent` = the current empty state.
  - Windowing: `initialNumToRender={8} maxToRenderPerBatch={8} windowSize={7}`.
  - Preserve the existing `RefreshControl` (pass it to `FlatList`'s `refreshControl`).
  - Ensure the `FlatList` is NOT nested inside another `ScrollView` (move all chrome into `ListHeaderComponent`) to avoid the nested-VirtualizedList warning.
  For `folgen.tsx` (two sections — topics + actors), use either two `FlatList`s stacked (each with its own header) or a single `FlatList` with a combined `data` + a `renderItem` that switches on item kind; pick whichever keeps the current layout and reconcile against the live-data resolution added in T3.

- [ ] **Step 2: Verify.** `npx tsc --noEmit` → 0; `npm test` → pass; `npm run lint` on the 4 files → no new warnings. Read each to confirm no `ScrollView` wraps the `FlatList` and `keyExtractor` returns stable unique keys.

- [ ] **Step 3: Commit.**
```
git add app/topics-list.tsx app/akteure-list.tsx app/(tabs)/folgen.tsx src/components/LiveTopicsList.tsx
git commit -m "perf: virtualize topics-list/akteure-list/folgen/LiveTopicsList with FlatList"
```

- [ ] **Device check (the important one):** each list scrolls smoothly with many rows; header/filter chrome renders correctly at the top; empty states + pull-to-refresh work; no yellow "VirtualizedLists should never be nested" warning.

---

### Task 7: Final sweep + device-profiler checklist

**Files:**
- Create: `docs/superpowers/plans/2026-08-24-teilprojekt-4-perf-checklist.md`

- [ ] **Step 1: Full build + tests.** `npx tsc --noEmit` (root) → 0; `npm test` → all pass (incl. `topicMerge.test.ts`, `liveSession.test.ts`).

- [ ] **Step 2: Lint.** `npm run lint` → exit 0; no new warnings on touched files.

- [ ] **Step 3: Grep proofs.** `grep -rE "FlatList" app src --include=*.tsx | wc -l` > 0 (was 0); `grep -rE "React.memo|memo\(" src --include=*.tsx | wc -l` > 0 (was 0).

- [ ] **Step 4: Write the device-profiler checklist** to `docs/superpowers/plans/2026-08-24-teilprojekt-4-perf-checklist.md` consolidating every "Device check": (a) React DevTools "Highlight updates" on a 2-min refresh with unchanged data → no tile re-render cascade; (b) background the app → no network requests → foreground resumes; (c) each virtualized list scrolls smoothly with many rows, correct header/empty/refresh layout, no nested-VirtualizedList warning; (d) memory/mount-time on a long list. Note the honest scope (safe wins + FlatList on vertical lists only; overview grid unchanged; gains unmeasured in-repo).

- [ ] **Step 5: Commit.**
```
git add docs/superpowers/plans/2026-08-24-teilprojekt-4-perf-checklist.md
git commit -m "docs: Teilprojekt 4 performance device-profiler checklist + DoD proof"
```
