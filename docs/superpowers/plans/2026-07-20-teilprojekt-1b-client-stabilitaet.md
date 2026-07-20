# POLITclarity Teilprojekt 1b — Client-Stabilität — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminate the app-replacing crash and make the live-data client honest and correct — crash-free loading/empty/no-backend states, working per-topic fetch for `rss-*`, a Fokus filter that actually filters, cancellable fetches, refreshable actors/diskurse, and no dead cross-links or dead screens.

**Architecture:** Expo Router + Zustand. The overview screen renders honest loading/empty/no-backend states instead of the empty `rows.ts` template. Pure logic (row slot-fill, focus matching, wire→Row mapping) is extracted into React-Native/Expo-free leaf modules so it is unit-testable with `tsx`; React-Native view behavior is verified manually against the running app.

**Tech Stack:** React 19, React Native 0.81, Expo SDK 54, expo-router 6, Zustand 5. Tests via `tsx` + `node:test` on RN-free modules; manual verification for RN views.

## Global Constraints

- **Live-only:** topics come exclusively from the live backend when `IS_LIVE_BACKEND` (`src/utils/env.ts`). On demo/empty/unreachable, show honest loading/empty/error states — **never** render the empty `rows.ts` template into tiles.
- **`matchesFocus` semantics (fixed):** `(themen.length===0 || themen.some(t => topicMatchesThema(title, juris, t))) && (quellen.length===0 || quellen.some(q => topicMatchesQuelle(juris, q)))`.
- **Tiles null-guard** their `topic` prop (`if (!topic) return null;`); `getTopic` is typed `Topic | undefined`; empty slots are filtered out before rendering (no `!` non-null assertions).
- **Hooks expose `refresh()`:** `useLiveActors`/`useLiveDiskurse` return a `refresh()` that clears their module cache and refetches.
- **Client test isolation (critical — overrides any task step that conflicts):** automated tests may import ONLY React-Native/Expo-free modules. Extract pure logic into leaf modules that import *only* `import type`:
  - `src/data/overviewRows.ts` — row slot-fill (`buildLiveRows`/`pickByType`) over `Topic[]` (A1).
  - `src/store/focusMatch.ts` — `topicMatchesThema`, `topicMatchesQuelle`, `matchesFocus` with **no** `zustand`/`AsyncStorage` import; `src/store/focusStore.ts` re-exports them (A3). Tests import `focusMatch.ts`, never `focusStore.ts`.
  - `src/data/dataService.ts` is already RN/Expo-free (imports only `env.ts` [pure `process.env`], `dateHelpers`, `topics`, and types) and may be imported directly (A2).
  - Any wire→Row mapping for `frische`/„Heute aktiv" (A6) lives in an RN-free module.
  Test files import the module under test via **relative paths** (not the `@/` alias). `tsx` resolves tsconfig `paths`, so `@/` imports inside *product* code are fine; keeping *test* imports relative avoids loader edge-cases.
- **RN view behavior** (crash states, dead-link hiding, refresh wiring) is verified with each task's **manual verification steps**, not automated RN-render tests (no RN test infra in this repo).
- Each task ends with a green `npm test` (where it has automated tests) and/or completed manual verification, plus a commit; `npx tsc --noEmit` at repo root stays clean.

---

### Task 0: Client test harness

**Files:**
- Modify: `package.json` (root — add a `test` script + `tsx` devDep)
- Create: `src/_harness.test.ts` (temporary smoke test)

**Interfaces:**
- Produces: an `npm test` script — `tsx --test "src/**/*.test.ts"` — that later client tasks' test steps rely on.

- [ ] **Step 1: Add the test script and `tsx` devDep to the root `package.json`.**

Add a `"scripts"` entry:

```json
"test": "tsx --test \"src/**/*.test.ts\""
```

Add to `"devDependencies"`:

```json
"tsx": "^4.19.2"
```

- [ ] **Step 2: Install.**

Run (repo root):

```
npm install
```

Expected: `tsx` added, no errors.

- [ ] **Step 3: Add an RN-free smoke test and run it.**

Create `src/_harness.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert';

test('client harness runs', () => {
  assert.strictEqual(1 + 1, 2);
});
```

Run (repo root):

```
npm test
```

Expected: PASS — `# pass 1 # fail 0`. Confirms `tsx --test` executes TypeScript tests. (On PowerShell, if the `**` glob does not expand, run `npx tsx --test src/_harness.test.ts` explicitly.)

- [ ] **Step 4: Commit.**

```
git add package.json package-lock.json src/_harness.test.ts
git commit -m "test: client test harness (tsx --test)"
```

---

### Task 1: Crash-Fix: ehrliche Loading/Empty/No-Backend-Zustände + Slot-Guards (A1)

The overview screen's `ThemenView` currently returns the raw `rows` template (whose slot IDs are all `''`) whenever there is no live data, then blindly resolves each empty ID with `getTopic(id)!` and passes the `undefined` result into tiles that dereference `topic.*` — that is the crash that replaces the whole app. This task makes the empty-slot path impossible: pure slot-fill logic that never emits `''`, honest loading/empty/no-backend states, `getTopic` typed as `Topic | undefined`, and a `null`-guard in every tile.

**Files:**
- Create: `src/data/overviewRows.ts` (RN-free slot-fill logic)
- Create: `src/data/overviewRows.test.ts` (node:test unit tests)
- Modify: `package.json` (add `test` script + `tsx`/`@types/node` devDeps — folded setup for the first client pure-logic test)
- Modify: `src/components/tiles/TileSmall.tsx` (Props line 8, add guard at top of body ~line 14)
- Modify: `src/components/tiles/TileQuoteSmall.tsx` (Props line 8, guard ~line 14)
- Modify: `src/components/tiles/TileUrteil.tsx` (Props line 9, guard ~line 15)
- Modify: `src/components/tiles/TilePerson.tsx` (Props line 10, guard ~line 15)
- Modify: `src/components/tiles/TileWahl.tsx` (Props line 9, guard ~line 14)
- Modify: `src/components/tiles/TileGesetzgebungHero.tsx` (Props line 9, guard ~line 14)
- Modify: `src/components/tiles/TileQuoteHero.tsx` (Props line 9, guard ~line 25)
- Modify: `src/components/tiles/TileInternationalHero.tsx` (Props line 9, guard ~line 14)
- Modify: `app/(tabs)/index.tsx` (add import after line 37; replace `ThemenView` lines 194–267; replace `RenderRow` lines 286–390)

**Interfaces:**
- Consumes:
  - `IS_LIVE_BACKEND: boolean` from `@/utils/env`
  - `rows: Row[]` from `@/data/rows` (all slots are `''`/placeholder; used only as a layout template)
  - `Topic`, `Row` from `@/data/types` (`Topic['type']` = `TopicType`; `Topic.lastCheckedISO?: string`; `Topic.jurisdiction?: 'bund'|'land'|'eu'|'international'`)
  - `useLiveDataStore` from `@/store/liveDataStore` with selectors `s => s.topics` (`Record<string, Topic>`) and `s => s.bulkFetchStatus` (`'idle'|'loading'|'success'|'error'`)
  - `EmptyState` from `@/components/EmptyState` (props `{ illustration?: 'silence'|'search'|'archive'|'error'|'offline'; title: string; body?: string }`)
  - `TileSkeleton` from `@/components/Skeleton` (props `{ tall?: boolean }`)
- Produces:
  - `pickByType(topics: Topic[], type: Topic['type'], n: number, exclude: Set<string>, jurisFilter: string): string[]` in `src/data/overviewRows.ts`
  - `buildLiveRows(template: Row[], topics: Topic[], jurisFilter: string): Row[]` in `src/data/overviewRows.ts` — fills hero/stack/items with real live IDs, NEVER emits `''`, drops rows with no resolvable topic, never pads short slots.
  - Every tile now accepts `topic?: Topic` and returns `null` when `topic` is undefined.
  - `getTopic` in `RenderRow` typed `(id: string) => Topic | undefined` (used by later client tasks that render rows).

---

- [ ] **Step 1: Fold in the test runner (root `package.json`) and install.**
  The root `package.json` has no `test` script and no `tsx`; add both so pure-logic tests run via `tsx --test` (the backend already uses `tsx ^4.7.1`). Apply these two exact edits.

  Edit the `scripts` block:
  ```json
    "scripts": {
      "start": "expo start",
      "ios": "expo start --ios",
      "android": "expo start --android",
      "web": "expo start --web",
      "test": "tsx --test \"src/**/*.test.ts\" \"backend/**/*.test.ts\""
    },
  ```
  Edit the `devDependencies` block:
  ```json
    "devDependencies": {
      "@babel/core": "^7.25.0",
      "@types/node": "^20.11.30",
      "@types/react": "~19.1.0",
      "tsx": "^4.19.0",
      "typescript": "~5.9.0"
    },
  ```
  Then install:
  ```bash
  npm install
  ```
  (The npm `test` glob discovers every `*.test.ts`; for a single file during TDD below we invoke `npx tsx --test <file>` explicitly, which is Windows/Node-version safe.)

- [ ] **Step 2: Write the failing test `src/data/overviewRows.test.ts` (RED).**
  Create the file with the FULL test code:
  ```ts
  import test from 'node:test';
  import assert from 'node:assert/strict';
  import { buildLiveRows, pickByType } from './overviewRows';
  import { rows } from './rows';
  import type { Topic } from './types';

  function mkTopic(
    id: string,
    type: Topic['type'],
    jurisdiction: NonNullable<Topic['jurisdiction']>,
    lastCheckedISO: string
  ): Topic {
    return { id, type, jurisdiction, lastCheckedISO } as unknown as Topic;
  }

  function allSlots(row: { hero?: string; stack?: string[]; items?: string[] }): string[] {
    return [
      ...(row.hero !== undefined ? [row.hero] : []),
      ...(row.stack || []),
      ...(row.items || []),
    ];
  }

  test('buildLiveRows returns no rows for empty topics', () => {
    assert.deepEqual(buildLiveRows(rows, [], 'alle'), []);
  });

  test('buildLiveRows fills a feat row and never emits empty strings', () => {
    const topics = [
      mkTopic('g1', 'gesetzgebung', 'bund', '2026-07-01T10:00:00Z'),
      mkTopic('g2', 'gesetzgebung', 'bund', '2026-07-02T10:00:00Z'),
      mkTopic('g3', 'gesetzgebung', 'bund', '2026-07-03T10:00:00Z'),
    ];
    const built = buildLiveRows(rows, topics, 'alle');
    // Nur die Gesetzgebungs-Row hat passende Topics; alle anderen entfallen.
    assert.equal(built.length, 1);
    const row = built[0];
    assert.equal(row.id, 'gesetzgebung');
    // Neuestes zuerst: g3 wird Hero.
    assert.equal(row.hero, 'g3');
    assert.equal(row.stack?.length, 2);
    const slots = allSlots(row);
    assert.equal(slots.length, 3);
    for (const s of slots) {
      assert.notEqual(s, '');
      assert.ok(['g1', 'g2', 'g3'].includes(s));
    }
  });

  test('buildLiveRows does not pad short slots', () => {
    const topics = [mkTopic('g1', 'gesetzgebung', 'bund', '2026-07-01T10:00:00Z')];
    const built = buildLiveRows(rows, topics, 'alle');
    assert.equal(built.length, 1);
    const row = built[0];
    assert.equal(row.hero, 'g1');
    // Kein Auffüllen mit "": Stack bleibt leer statt ['', ''].
    assert.equal(row.stack?.length, 0);
    assert.ok(!allSlots(row).includes(''));
  });

  test('buildLiveRows respects jurisFilter', () => {
    const topics = [
      mkTopic('gb', 'gesetzgebung', 'bund', '2026-07-01T10:00:00Z'),
      mkTopic('gl', 'gesetzgebung', 'land', '2026-07-02T10:00:00Z'),
    ];
    const bund = buildLiveRows(rows, topics, 'bund');
    assert.equal(bund.length, 1);
    assert.deepEqual(allSlots(bund[0]), ['gb']);
    // Ebene ohne Topics → keine Rows.
    assert.deepEqual(buildLiveRows(rows, topics, 'eu'), []);
  });

  test('pickByType excludes already-used ids', () => {
    const topics = [
      mkTopic('a', 'reden', 'bund', '2026-07-01T10:00:00Z'),
      mkTopic('b', 'reden', 'bund', '2026-07-02T10:00:00Z'),
      mkTopic('c', 'reden', 'bund', '2026-07-03T10:00:00Z'),
    ];
    const used = new Set<string>();
    const first = pickByType(topics, 'reden', 2, used, 'alle');
    assert.deepEqual(first, ['c', 'b']); // neuestes zuerst
    const second = pickByType(topics, 'reden', 2, used, 'alle');
    assert.deepEqual(second, ['a']); // c, b bereits verbraucht
  });
  ```

- [ ] **Step 3: Run the test and confirm it FAILS.**
  ```bash
  npx tsx --test src/data/overviewRows.test.ts
  ```
  Expected FAIL: the run errors while loading the file because `./overviewRows` does not exist yet, e.g. `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../src/data/overviewRows'` (or `Cannot find package`), reported as a failed test file with a non-zero exit code (`# fail 1`).

- [ ] **Step 4: Create `src/data/overviewRows.ts` (minimal GREEN implementation).**
  ```ts
  import type { Row, Topic } from './types';

  // Reine, RN-freie Slot-Fill-Logik für die Themen-Übersicht. Nimmt das
  // Layout-Template (rows) und die flachen Live-Topics und füllt die Slots pro
  // Typ, nach Aktualität (lastCheckedISO, neuestes zuerst) sortiert. Kurze Slots
  // werden NIE mit "" aufgefüllt; Rows ohne passendes Live-Topic entfallen ganz.

  export function pickByType(
    topics: Topic[],
    type: Topic['type'],
    n: number,
    exclude: Set<string>,
    jurisFilter: string
  ): string[] {
    const matching = topics
      .filter((t) => t.type === type && !exclude.has(t.id))
      .filter((t) => jurisFilter === 'alle' || t.jurisdiction === jurisFilter)
      .sort((a, b) => {
        const da = a.lastCheckedISO ? new Date(a.lastCheckedISO).getTime() : 0;
        const db = b.lastCheckedISO ? new Date(b.lastCheckedISO).getTime() : 0;
        return db - da;
      })
      .slice(0, n)
      .map((t) => t.id);
    matching.forEach((id) => exclude.add(id));
    return matching;
  }

  export function buildLiveRows(template: Row[], topics: Topic[], jurisFilter: string): Row[] {
    const used = new Set<string>();
    const result: Row[] = [];
    for (const row of template) {
      const type = row.id as Topic['type'];
      const heroNeeded = row.hero !== undefined ? 1 : 0;
      const stackNeeded = row.stack?.length || 0;
      const itemsNeeded = row.items?.length || 0;
      const total = heroNeeded + stackNeeded + itemsNeeded;
      const picks = pickByType(topics, type, total, used, jurisFilter);
      if (picks.length === 0) continue; // kein passendes Live-Topic → Row entfällt

      const next: Row = { ...row };
      let i = 0;
      if (heroNeeded) {
        next.hero = picks[i];
        i += 1;
      }
      if (stackNeeded) {
        const filled: string[] = [];
        for (let idx = 0; idx < stackNeeded; idx += 1) {
          const id = picks[i + idx];
          if (id !== undefined) filled.push(id);
        }
        next.stack = filled;
        i += stackNeeded;
      }
      if (itemsNeeded) {
        const filled: string[] = [];
        for (let idx = 0; idx < itemsNeeded; idx += 1) {
          const id = picks[i + idx];
          if (id !== undefined) filled.push(id);
        }
        next.items = filled;
      }
      result.push(next);
    }
    return result;
  }
  ```

- [ ] **Step 5: Run the test and confirm it PASSES, then commit.**
  ```bash
  npx tsx --test src/data/overviewRows.test.ts
  ```
  Expected PASS: `# tests 5`, `# pass 5`, `# fail 0`, exit code 0.
  ```bash
  git add package.json package-lock.json src/data/overviewRows.ts src/data/overviewRows.test.ts
  git commit -m "$(cat <<'EOF'
  Add RN-free overview slot-fill (buildLiveRows/pickByType) + tests

  Never emits empty-string slots and drops rows with no resolvable topic;
  wires up tsx --test as the client test runner.

  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>
  EOF
  )"
  ```

- [ ] **Step 6: Null-guard tiles part 1 (`TileSmall`, `TileQuoteSmall`, `TileUrteil`, `TilePerson`).**
  For each tile: make `topic` optional in `Props`, and add `if (!topic) return null;` as the FIRST statement of the component body (before `useTheme()`). This is safe against the Rules of Hooks because each tile instance is keyed by its topic id (or a fixed hero slot that always resolves), so `topic` never flips defined↔undefined for a given instance.

  `src/components/tiles/TileSmall.tsx` — change `  topic: Topic;` → `  topic?: Topic;`, then:
  ```ts
  export function TileSmall({ topic, onPress, style }: Props) {
    if (!topic) return null;
    const { colors } = useTheme();
  ```
  `src/components/tiles/TileQuoteSmall.tsx` — change `  topic: Topic;` → `  topic?: Topic;`, then:
  ```ts
  export function TileQuoteSmall({ topic, onPress, style }: Props) {
    if (!topic) return null;
    const { colors } = useTheme();
  ```
  `src/components/tiles/TileUrteil.tsx` — change `  topic: Topic;` → `  topic?: Topic;`, then:
  ```ts
  export function TileUrteil({ topic, fristCfg, onPress }: Props) {
    if (!topic) return null;
    const { colors } = useTheme();
  ```
  `src/components/tiles/TilePerson.tsx` — change `  topic: Topic;` → `  topic?: Topic;`, then:
  ```ts
  export function TilePerson({ topic, onPress }: Props) {
    if (!topic) return null;
    const { colors } = useTheme();
  ```

- [ ] **Step 7: Null-guard tiles part 2 (`TileWahl`, `TileGesetzgebungHero`, `TileQuoteHero`, `TileInternationalHero`), then commit.**
  `src/components/tiles/TileWahl.tsx` — change `  topic: Topic;` → `  topic?: Topic;`, then:
  ```ts
  export function TileWahl({ topic, onPress }: Props) {
    if (!topic) return null;
    const { colors } = useTheme();
  ```
  `src/components/tiles/TileGesetzgebungHero.tsx` — change `  topic: Topic;` → `  topic?: Topic;`, then:
  ```ts
  export function TileGesetzgebungHero({ topic, onPress }: Props) {
    if (!topic) return null;
    const { colors } = useTheme();
  ```
  `src/components/tiles/TileQuoteHero.tsx` — change `  topic: Topic;` → `  topic?: Topic;`, then:
  ```ts
  export function TileQuoteHero({ topic, onPress }: Props) {
    if (!topic) return null;
    const { colors } = useTheme();
  ```
  `src/components/tiles/TileInternationalHero.tsx` — change `  topic: Topic;` → `  topic?: Topic;`, then:
  ```ts
  export function TileInternationalHero({ topic, onPress }: Props) {
    if (!topic) return null;
    const { colors } = useTheme();
  ```
  Commit:
  ```bash
  git add src/components/tiles/TileSmall.tsx src/components/tiles/TileQuoteSmall.tsx src/components/tiles/TileUrteil.tsx src/components/tiles/TilePerson.tsx src/components/tiles/TileWahl.tsx src/components/tiles/TileGesetzgebungHero.tsx src/components/tiles/TileQuoteHero.tsx src/components/tiles/TileInternationalHero.tsx
  git commit -m "$(cat <<'EOF'
  Guard all 8 overview tiles against undefined topic

  topic is now optional; each tile returns null instead of dereferencing an
  undefined topic, preventing the app-replacing crash on empty slots.

  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>
  EOF
  )"
  ```

- [ ] **Step 8: Rewrite `ThemenView` + add `ThemenSkeletons` in `app/(tabs)/index.tsx`.**
  First, add the import directly after line 37 (`import { useLiveActors, groupActors } from '@/hooks/useLiveActors';`):
  ```ts
  import { buildLiveRows } from '@/data/overviewRows';
  ```
  Then replace the ENTIRE current `ThemenView` function (lines 194–267) with the following two functions. This drops the buggy `if (!hasLiveData) return rows;` path and the local `getTopic`/`matchesFilter`/`filteredRows` (juris filtering now happens inside `buildLiveRows`):
  ```tsx
  function ThemenView({ router, jurisFilter }: { router: ReturnType<typeof useRouter>; jurisFilter: JurisFilter }) {
    const liveTopicsMap = useLiveDataStore((s) => s.topics);
    const bulkFetchStatus = useLiveDataStore((s) => s.bulkFetchStatus);
    const topicCount = Object.keys(liveTopicsMap).length;

    const liveRows = useMemo(
      () =>
        IS_LIVE_BACKEND && topicCount > 0
          ? buildLiveRows(rows, Object.values(liveTopicsMap) as Topic[], jurisFilter)
          : [],
      [liveTopicsMap, jurisFilter]
    );

    // Demo-Modus / kein Backend konfiguriert: NIE das leere rows-Template rendern.
    if (!IS_LIVE_BACKEND) {
      return (
        <EmptyState
          illustration="offline"
          title="Kein Backend verbunden"
          body="Diese Vorschau läuft ohne Live-Backend. Setze EXPO_PUBLIC_API_BASE_URL und starte neu, um aktuelle Themen zu laden."
        />
      );
    }

    // Erster Ladevorgang, noch keine (auch keine gecachten) Topics: Skeletons.
    if (topicCount === 0 && bulkFetchStatus === 'loading') {
      return <ThemenSkeletons />;
    }

    // Live verbunden, aber das Backend liefert aktuell keine Themen.
    if (topicCount === 0) {
      return (
        <EmptyState
          illustration="silence"
          title="Hier ist gerade Ruhe"
          body="Das Backend liefert aktuell keine Themen. Sobald sich etwas tut, erscheint es hier."
        />
      );
    }

    // Live-Daten vorhanden: Layout-Slots dynamisch füllen, leere Rows entfallen.
    if (liveRows.length === 0) return <FilterEmptyState filter={jurisFilter} />;

    const handleTopic = (id: string) => router.push(`/topic/${id}`);
    return (
      <>
        {liveRows.map((row) => (
          <RenderRow key={row.id} row={row} onTopic={handleTopic} jurisFilter={jurisFilter} />
        ))}
      </>
    );
  }

  function ThemenSkeletons() {
    return (
      <>
        <View style={styles.rowSection}>
          <View style={styles.rowFeat}>
            <View style={{ flex: 1.6 }}>
              <TileSkeleton tall />
            </View>
            <View style={{ flex: 1, gap: 10 }}>
              <TileSkeleton />
              <TileSkeleton />
            </View>
          </View>
        </View>
        <View style={styles.rowSection}>
          <View style={styles.rowGrid}>
            <View style={{ flex: 1 }}>
              <TileSkeleton />
            </View>
            <View style={{ flex: 1 }}>
              <TileSkeleton />
            </View>
          </View>
        </View>
      </>
    );
  }
  ```

- [ ] **Step 9: Rewrite `RenderRow` in `app/(tabs)/index.tsx` (type `getTopic`, drop `!`, id-based `onPress`).**
  Replace the ENTIRE current `RenderRow` function (lines 286–390) with the version below. Key changes: `getTopic` is typed `(id: string) => Topic | undefined`; hero/stack are mapped from the (already-filled, non-empty) IDs so `hero.id`/`stack0.id` dereferences are gone; the three `getTopic(id)!` non-null assertions in the `two`/`three`/`quad` layouts are removed. `matchesFilter` uses optional chaining and stays valid with the new `getTopic` type.
  ```tsx
  function RenderRow({ row, onTopic, jurisFilter }: { row: RowType; onTopic: (id: string) => void; jurisFilter: JurisFilter }) {
    const router = useRouter();
    const liveTopicsMap = useLiveDataStore((s) => s.topics);
    const getTopic = (id: string): Topic | undefined => liveTopicsMap[id] || topics[id];
    const matchesFilter = (id: string) => {
      if (jurisFilter === 'alle') return true;
      return getTopic(id)?.jurisdiction === jurisFilter;
    };
    const activeCount = (() => {
      const ids: string[] = [
        ...(row.hero ? [row.hero] : []),
        ...(row.stack || []),
        ...(row.items || []),
      ];
      return ids.filter(matchesFilter).filter((id) => getTopic(id)?.activity === 'active').length;
    })();
    const renderRowContent = () => {
      if (row.layout === 'feat' && row.hero) {
        const heroId = row.hero;
        const stack = row.stack || [];
        return (
          <View style={styles.rowFeat}>
            <View style={{ flex: 1.6 }}>
              <TileGesetzgebungHero topic={getTopic(heroId)} onPress={() => onTopic(heroId)} />
            </View>
            <View style={{ flex: 1, gap: 10 }}>
              {stack.map((id) => (
                <TileSmall key={id} topic={getTopic(id)} onPress={() => onTopic(id)} style={styles.stackTile} />
              ))}
            </View>
          </View>
        );
      }
      if (row.layout === 'feat-quote' && row.hero) {
        const heroId = row.hero;
        const stack = row.stack || [];
        return (
          <View style={styles.rowFeat}>
            <View style={{ flex: 1.6 }}>
              <TileQuoteHero topic={getTopic(heroId)} onPress={() => onTopic(heroId)} />
            </View>
            <View style={{ flex: 1, gap: 10 }}>
              {stack.map((id) => (
                <TileQuoteSmall key={id} topic={getTopic(id)} onPress={() => onTopic(id)} style={styles.stackTile} />
              ))}
            </View>
          </View>
        );
      }
      if (row.layout === 'feat-intl' && row.hero) {
        const heroId = row.hero;
        const stack = row.stack || [];
        return (
          <View style={styles.rowFeat}>
            <View style={{ flex: 1.6 }}>
              <TileInternationalHero topic={getTopic(heroId)} onPress={() => onTopic(heroId)} />
            </View>
            <View style={{ flex: 1, gap: 10 }}>
              {stack.map((id) => (
                <TileSmall key={id} topic={getTopic(id)} onPress={() => onTopic(id)} style={styles.stackTile} />
              ))}
            </View>
          </View>
        );
      }
      if (row.layout === 'two' && row.items) {
        return (
          <View style={styles.rowGrid}>
            {row.items.map((id) => (
              <View key={id} style={{ flex: 1, minWidth: 0 }}>
                <TileUrteil topic={getTopic(id)} fristCfg={row.fristMap?.[id] || { pct: 0, l: '', r: '', muted: true }} onPress={() => onTopic(id)} />
              </View>
            ))}
          </View>
        );
      }
      if (row.layout === 'three' && row.items) {
        return (
          <View style={styles.rowGrid}>
            {row.items.map((id) => (
              <View key={id} style={{ flex: 1, minWidth: 0 }}>
                <TilePerson topic={getTopic(id)} onPress={() => onTopic(id)} />
              </View>
            ))}
          </View>
        );
      }
      if (row.layout === 'quad' && row.items) {
        return (
          <View style={styles.quadGrid}>
            {row.items.map((id) => (
              <View key={id} style={styles.quadCell}>
                <TileWahl topic={getTopic(id)} onPress={() => onTopic(id)} />
              </View>
            ))}
          </View>
        );
      }
      return null;
    };
    return (
      <View style={styles.rowSection}>
        <RowLabel
          icon={row.icon as IconName}
          label={activeCount > 0 ? `${row.label} · ${activeCount} aktiv` : row.label}
          onAllPress={() => router.push({ pathname: '/topics-list', params: { type: row.id } })}
        />
        {renderRowContent()}
      </View>
    );
  }
  ```

- [ ] **Step 10: Manual verification of the three view states, then commit.**
  There is no RN render-test infra, so verify these exact observable states in the browser (Metro/web). Use two shells.

  (a) Demo mode (no backend configured) — must show the honest empty state, NOT a crash:
  ```bash
  # bash (do NOT set EXPO_PUBLIC_API_BASE_URL)
  npx expo start --web
  ```
  ```powershell
  # PowerShell (ensure the var is unset for this session)
  Remove-Item Env:EXPO_PUBLIC_API_BASE_URL -ErrorAction SilentlyContinue; npx expo start --web
  ```
  Open the app, "Themen" tab: expected — the `offline` illustration with the title **"Kein Backend verbunden"** and its body text. No red error screen, no blank tiles.

  (b) Live cold start (backend running, empty AsyncStorage cache) — must show skeletons then content. In shell 1 start the backend:
  ```bash
  cd backend && npm run dev   # backend läuft auf http://localhost:3030
  ```
  In shell 2 start the app pointed at it:
  ```bash
  EXPO_PUBLIC_API_BASE_URL=http://localhost:3030 npx expo start --web
  ```
  ```powershell
  $env:EXPO_PUBLIC_API_BASE_URL="http://localhost:3030"; npx expo start --web
  ```
  Expected on first load of the "Themen" tab: shimmering `TileSkeleton` rows (one feat row + one 2-up grid row) while `bulkFetchStatus === 'loading'`, which then replace themselves with real topic tiles once `/api/v1/topics` resolves. No crash, no `''`-slot tiles.

  (c) Live but zero topics — must show the silence empty state. Make the backend return an empty topic set (`GET /api/v1/topics` → `{ "data": [] }`): stop the backend, edit `backend/data/cache.json` so its topics collection is empty (back up the file first), and restart `npm run dev`; or run against a backend whose cache has not been populated. Reload the web app's "Themen" tab: expected — the `silence` illustration with title **"Hier ist gerade Ruhe"** (because `topicCount === 0` and `bulkFetchStatus !== 'loading'`). Not skeletons, not a crash. Restore `cache.json` afterwards.

  Commit:
  ```bash
  git add "app/(tabs)/index.tsx"
  git commit -m "$(cat <<'EOF'
  Honest Themen states: skeleton / kein-Backend / silence, no empty-slot crash

  ThemenView branches on the live store instead of rendering the empty rows
  template; getTopic is Topic|undefined and the "!" assertions are gone, with
  hero/stack driven by buildLiveRows' non-empty IDs.

  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>
  EOF
  )"
  ```

---

### Task 2: rss-Topics per-Topic-Fetch reparieren (A2)

**Files:**
- Modify: `src/data/dataService.ts` — delete `isBackendId` and its comment (lines 128-133), rewrite `fetchTopic` (lines 135-151).
- Create/Test: `src/data/dataService.test.ts` (new, RN-free node:test file).
- Verify (no code change): `src/hooks/useLiveTopic.ts` — behavior stays; confirm no error-loop for `rss-*` via manual step.

**Interfaces:**
- Consumes:
  - `IS_LIVE_BACKEND: boolean` and `API_BASE_URL: string | null` from `@/utils/env` (both already re-exported by `dataService.ts`; `IS_LIVE_BACKEND` is `!!process.env.EXPO_PUBLIC_API_BASE_URL`, derived once at module load).
  - `fetchFromBackend<T>(path: string, opts?: { signal?: AbortSignal }): Promise<T>` — existing, unchanged; calls global `fetch` and throws on non-ok.
  - `class BackendHttpError extends Error { status: number }` — existing, unchanged.
  - `localTopics: Record<string, Topic>` (imported as `topics` from `./topics`, now `{}`), and `ageTopic(t: Topic): Topic` — existing, unchanged.
  - Shared contract 2: in `fetchTopic(id)`, when `IS_LIVE_BACKEND` always hit `/api/v1/topics/:id` and treat 404 as the not-found signal; only fall back to `localTopics` when `!IS_LIVE_BACKEND`.
- Produces:
  - `fetchTopic(id: string, opts?: { signal?: AbortSignal }): Promise<Topic | null>` — signature unchanged; new behavior: live mode always calls the backend (no prefix gate), 404 → `null` (no warning), other errors → `null` (one `console.warn`), demo mode → `localTopics[id]` aged (or `null`). `isBackendId` is REMOVED (no longer defined or referenced).

- [ ] **Step 1: Write the failing test.** Create `src/data/dataService.test.ts` with the full content below. It sets `EXPO_PUBLIC_API_BASE_URL` BEFORE dynamically importing `dataService` (so `IS_LIVE_BACKEND` is `true`), stubs the global `fetch`, and asserts the backend is called for an `rss-*` id. `tsx` resolves the transitive `@/utils/env` alias from `tsconfig.json` `paths`, so no extra test config is needed.

```ts
import { test, before, afterEach } from 'node:test';
import assert from 'node:assert/strict';

// IS_LIVE_BACKEND wird in @/utils/env EINMALIG beim Modul-Load aus dieser
// Env-Variable abgeleitet. Sie MUSS gesetzt sein, BEVOR dataService (und damit
// env.ts) importiert wird — daher der dynamische Import im before().
process.env.EXPO_PUBLIC_API_BASE_URL = 'http://backend.test';

let fetchTopic: (id: string) => Promise<{ id?: string } | null>;

before(async () => {
  ({ fetchTopic } = await import('./dataService'));
});

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test('fetchTopic ruft im Live-Modus das Backend fuer rss-IDs auf und liefert das Payload', async () => {
  const calls: string[] = [];
  globalThis.fetch = (async (url: unknown) => {
    calls.push(String(url));
    return {
      ok: true,
      status: 200,
      json: async () => ({ data: { id: 'rss-abc', title: 'RSS Topic' } }),
    };
  }) as unknown as typeof fetch;

  const t = await fetchTopic('rss-abc');

  assert.equal(calls.length, 1, 'Backend muss genau einmal aufgerufen werden');
  assert.equal(calls[0], 'http://backend.test/api/v1/topics/rss-abc');
  assert.ok(t, 'Payload darf nicht null sein');
  assert.equal(t!.id, 'rss-abc');
});

test('fetchTopic liefert bei 404 null (legitimer Not-Found, kein Fallback)', async () => {
  const calls: string[] = [];
  globalThis.fetch = (async (url: unknown) => {
    calls.push(String(url));
    return {
      ok: false,
      status: 404,
      json: async () => ({}),
    };
  }) as unknown as typeof fetch;

  const t = await fetchTopic('rss-doesnotexist');

  assert.equal(calls.length, 1, 'Backend muss auch fuer unbekannte IDs aufgerufen werden');
  assert.equal(t, null);
});
```

- [ ] **Step 2: Run the test and watch it FAIL.** Run the single file directly (`tsx` is available from the Task 1 runner setup, contract 7; `npx` resolves it either way):

```
npx tsx --test src/data/dataService.test.ts
```

Expected FAIL — with the current code `IS_LIVE_BACKEND && isBackendId('rss-abc')` is `false` (`'rss-abc'` has no `dip-`/`bverfg-` prefix), so `fetch` is never called and the empty `localTopics` yields `null`. Both tests fail on the call-count assertion:

```
✖ fetchTopic ruft im Live-Modus das Backend fuer rss-IDs auf und liefert das Payload
  AssertionError [ERR_ASSERTION]: Backend muss genau einmal aufgerufen werden
  + expected - actual
  -0
  +1
✖ fetchTopic liefert bei 404 null (legitimer Not-Found, kein Fallback)
  AssertionError [ERR_ASSERTION]: Backend muss auch fuer unbekannte IDs aufgerufen werden
  -0
  +1
# tests 2
# pass 0
# fail 2
```

- [ ] **Step 3: Delete `isBackendId`.** In `src/data/dataService.ts`, remove the 3-line comment + function (current lines 128-133):

```ts
// IDs aus dem statischen Datensatz (z.B. 'buergergeld') sind im Backend nicht
// vorhanden — das Backend kennt nur 'dip-*' und 'bverfg-*'. Wenn die ID kein
// Backend-Präfix hat, sparen wir uns den Roundtrip.
function isBackendId(id: string): boolean {
  return id.startsWith('dip-') || id.startsWith('bverfg-');
}
```

Delete that whole block (leave the surrounding blank lines tidy so `BackendHttpError`/`fetchFromBackend` above are directly followed by the `fetchTopic` export below).

- [ ] **Step 4: Rewrite `fetchTopic` (minimal implementation).** Replace the current `fetchTopic` body (was lines 135-151) with the version below. This drops the `isBackendId` gate, always calls the backend when live, returns `null` silently on 404, warns + returns `null` on other errors (mirroring `fetchDiskurs`), and only reaches `localTopics` when `!IS_LIVE_BACKEND`. The artificial `delay(180, 520, …)` call is removed from the demo branch per contract 6 (the `delay` **function** stays — `fetchTopics`/`pingApi` still use it; its full removal is a separate task).

```ts
export async function fetchTopic(id: string, opts: FetchOptions = {}): Promise<Topic | null> {
  // Live-Modus: IMMER das Backend fragen — auch für rss-*, dip-*, bverfg-*.
  // Kein Präfix-Gate mehr. Ein 404 bedeutet "Topic existiert (noch) nicht" und
  // ist ein legitimer Not-Found — null zurückgeben, ohne Warnung.
  if (IS_LIVE_BACKEND) {
    try {
      const resp = await fetchFromBackend<{ data: Topic }>(`/api/v1/topics/${encodeURIComponent(id)}`, opts);
      return resp.data;
    } catch (e: any) {
      if (!(e instanceof BackendHttpError) || e.status !== 404) {
        console.warn('[live] fetchTopic failed:', e.message);
      }
      return null;
    }
  }
  // Demo-Modus (!IS_LIVE_BACKEND): jetzt leere statische Topics, kein Live-Fallback.
  const t = localTopics[id];
  if (!t) return null;
  return ageTopic(t);
}
```

- [ ] **Step 5: Run the test and watch it PASS.**

```
npx tsx --test src/data/dataService.test.ts
```

Expected PASS:

```
# tests 2
# pass 2
# fail 0
```

- [ ] **Step 6: Confirm `isBackendId` is fully gone and the suite still passes.** Grep must return nothing under `src/`, and the full runner must be green:

```
grep -rn "isBackendId" src/
npm test
```

Expected: the `grep` prints no matches (exit 1 / empty), and `npm test` reports `# fail 0` including `dataService.test.ts`. (Per contract 7, `npm test` runs `tsx --test` over the test files; do not re-add or reconfigure the runner.)

- [ ] **Step 7: Manual verification — no error-loop for `rss-*` and honest demo state (RN view, no unit-testable surface).** Start the backend, then the app, and drive the topic detail screen (`app/topic/[id].tsx`, which calls `useLiveTopic`). Concrete steps + exact observable states:
  1. Backend up: in `backend/`, run `npm run dev` (serves on `http://localhost:3030`).
  2. Live web (bash): `EXPO_PUBLIC_API_BASE_URL=http://localhost:3030 npx expo start --web` — or PowerShell: `$env:EXPO_PUBLIC_API_BASE_URL='http://localhost:3030'; npx expo start --web`.
  3. Open a real backend topic, e.g. browse to `http://localhost:8081/topic/<an-existing-id-from-http://localhost:3030/api/v1/topics>` (pick any `id` returned by that list, including an `rss-*` one). Expected: the detail screen renders the topic (title/status visible, NOT "Thema nicht gefunden."); DevTools Network shows exactly one `GET /api/v1/topics/<id>` → 200 on load; the Console shows NO `[live] fetchTopic failed` line; and on the periodic refresh (~20s) a fresh `GET` fires again with still no warning spam — i.e. no error loop.
  4. Open a fabricated id: browse to `http://localhost:8081/topic/rss-zzz-does-not-exist`. Expected: Network shows `GET /api/v1/topics/rss-zzz-does-not-exist` → 404; the screen shows "Thema nicht gefunden."; the Console shows NO `[live] fetchTopic failed` warning (404 is silent), and repeated ~20s refreshes stay on 404 → "Thema nicht gefunden." without any console warning flood or crash.
  5. Demo mode (bash): stop the server, run `npx expo start --web` with NO `EXPO_PUBLIC_API_BASE_URL` set. Browse to `http://localhost:8081/topic/anything`. Expected: screen shows "Thema nicht gefunden." with NO network request to `/api/v1/topics/...` (empty `localTopics`), and no crash.

- [ ] **Step 8: Commit.**

```
git add src/data/dataService.ts src/data/dataService.test.ts
git commit -m "fix(client): fetchTopic hits backend for all live ids (rss-*), 404 => null; remove isBackendId gate"
```

---

### Task 3: Fokus-Filter verdrahten (A3)

The Fokus UI (`FocusSheet`, `FocusBadge`) lets the user pick Themenbereiche and Quellen, and the store persists them, but nothing actually filters the overview by them. `app/(tabs)/index.tsx:35` imports `topicMatchesThema`/`topicMatchesQuelle` but never calls them. This task adds one combined matcher `matchesFocus(...)`, unit-tests its pure logic, and wires it into the two places on the overview that must agree: the row slot-fill (`pickByType`) and the jurisdiction chip counts (`counts`). It also confirms the store is hydrated at app start so the filter survives a restart.

**Files:**
- Test: `src/store/focusStore.test.ts` (create)
- Create: `src/store/focusMatch.ts` (RN-free — the pure matchers + `matchesFocus`; imports **no** `zustand`/`AsyncStorage`, so `tsx` can load it in tests)
- Modify: `src/store/focusStore.ts` (move `topicMatchesThema`/`topicMatchesQuelle` into `focusMatch.ts`; re-export them + `matchesFocus` from there)
- Modify: `app/(tabs)/index.tsx` (import at line 35; `counts` memo at lines 70-81; `ThemenView`/`pickByType` at lines 194-216 and deps at line 240)
- Verify only (no edit expected): `app/_layout.tsx` (lines 22, 34)

**Interfaces:**
- Consumes (already exist in `src/store/focusStore.ts`):
  - `export function topicMatchesThema(title: string, source: string, t: ThemenBereich): boolean`
  - `export function topicMatchesQuelle(juris: string, q: QuellenTyp): boolean`
  - `export type ThemenBereich`, `export type QuellenTyp`
  - `useFocusStore` with state `{ themen: ThemenBereich[]; quellen: QuellenTyp[]; hydrate: () => Promise<void> }`
  - `Topic` (from `@/data/types`) has string fields `title` and `juris`.
- Produces (relied on by this task and the shared client contract):
  - `export function matchesFocus(title: string, juris: string, themen: ThemenBereich[], quellen: QuellenTyp[]): boolean` in `src/store/focusMatch.ts` (re-exported by `src/store/focusStore.ts`), defined exactly as `(themen.length===0 || themen.some(t => topicMatchesThema(title, juris, t))) && (quellen.length===0 || quellen.some(q => topicMatchesQuelle(juris, q)))`.

> **⚠️ Test isolation (per Global Constraints).** `matchesFocus` and the two pure matchers live in a NEW RN-free module `src/store/focusMatch.ts` (no `zustand`/`AsyncStorage` import). `focusStore.ts` re-exports them, so product code keeps importing from `@/store/focusStore` unchanged. The test **value-imports from `./focusMatch`** — value-importing `focusStore.ts` would pull in `AsyncStorage` → `react-native` and crash under Node/tsx. Type-only imports from `./focusStore` are erased at runtime and therefore safe. The runner (`tsx --test`) is set up by Task 0 — do not re-add it.

---

- [ ] **Step 1: Write the failing test.** Create `src/store/focusStore.test.ts` with the FULL contents below. Cases cover: no selection → true; a matching thema → true; a non-matching thema → false; AND across dimensions (thema matches but quelle does not → false); and both dimensions match → true.

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesFocus } from './focusMatch';
import type { ThemenBereich, QuellenTyp } from './focusStore';

// 'Bürgergeld' matches the 'soziales' thema regex; 'Bundestag' matches the
// 'parlament' quelle predicate but NOT the 'gericht' one.
const TITLE = 'Bürgergeld steigt 2026';
const JURIS = 'Bundestag';

const soziales: ThemenBereich[] = ['soziales'];
const klima: ThemenBereich[] = ['klima'];
const parlament: QuellenTyp[] = ['parlament'];
const gericht: QuellenTyp[] = ['gericht'];

test('matchesFocus: no selection matches everything', () => {
  assert.equal(matchesFocus(TITLE, JURIS, [], []), true);
});

test('matchesFocus: a selected thema that matches -> true', () => {
  assert.equal(matchesFocus(TITLE, JURIS, soziales, []), true);
});

test('matchesFocus: a selected thema that does not match -> false', () => {
  assert.equal(matchesFocus(TITLE, JURIS, klima, []), false);
});

test('matchesFocus: AND across dimensions — thema matches but quelle does not -> false', () => {
  assert.equal(matchesFocus(TITLE, JURIS, soziales, gericht), false);
});

test('matchesFocus: both dimensions match -> true', () => {
  assert.equal(matchesFocus(TITLE, JURIS, soziales, parlament), true);
});
```

- [ ] **Step 2: Run the test, expect FAIL.** Command:
  ```
  npx tsx --test src/store/focusStore.test.ts
  ```
  Expected FAIL: the module has no `matchesFocus` export yet, so the run aborts at load with an error like `SyntaxError: The requested module './focusStore' does not provide an export named 'matchesFocus'` (equivalently `matchesFocus is not a function`) — 0 passing tests.

- [ ] **Step 3: Create the RN-free `src/store/focusMatch.ts`; re-export from `focusStore.ts`.**

(a) Create `src/store/focusMatch.ts`. Move `topicMatchesThema` and `topicMatchesQuelle` **verbatim** out of `src/store/focusStore.ts` (their current definitions at lines 60-89 — copy them unchanged) into this new file, and add the type import above them and `matchesFocus` below them:

```ts
import type { ThemenBereich, QuellenTyp } from './focusStore';

// ↓↓↓ topicMatchesThema und topicMatchesQuelle: unverändert aus focusStore.ts (alte Zeilen 60-89) hierher verschoben ↓↓↓
// export function topicMatchesThema(title: string, source: string, t: ThemenBereich): boolean { ... }
// export function topicMatchesQuelle(juris: string, q: QuellenTyp): boolean { ... }
// ↑↑↑ (die beiden Funktionskörper 1:1 übernehmen — sie importieren nichts außer den beiden Typen) ↑↑↑

// Kombinierter Fokus-Matcher: UND über Dimensionen, ODER innerhalb einer Dimension.
// Leere Dimension = kein Filter aktiv (alles passt).
export function matchesFocus(
  title: string,
  juris: string,
  themen: ThemenBereich[],
  quellen: QuellenTyp[]
): boolean {
  const themenOk = themen.length === 0 || themen.some((t) => topicMatchesThema(title, juris, t));
  const quellenOk = quellen.length === 0 || quellen.some((q) => topicMatchesQuelle(juris, q));
  return themenOk && quellenOk;
}
```

(b) In `src/store/focusStore.ts`, delete the two moved functions (old lines 60-89) and re-export them plus `matchesFocus` so every existing importer keeps working unchanged. Add this line after the store's `import` statements:

```ts
export { topicMatchesThema, topicMatchesQuelle, matchesFocus } from './focusMatch';
```

Note the runtime import graph is one-directional (`focusStore` → `focusMatch`); `focusMatch`'s only import from `focusStore` is `import type`, which is erased, so there is no runtime cycle and the test never loads `AsyncStorage`.

- [ ] **Step 4: Run the test, expect PASS.** Command:
  ```
  npx tsx --test src/store/focusStore.test.ts
  ```
  Expected PASS: `# tests 5`, `# pass 5`, `# fail 0`.

- [ ] **Step 5: Commit the pure matcher + test.**
  ```
  git add src/store/focusMatch.ts src/store/focusStore.ts src/store/focusStore.test.ts
  git commit -m "A3: add matchesFocus combined focus matcher + unit tests"
  ```

- [ ] **Step 6: Swap the import in `index.tsx`.** In `app/(tabs)/index.tsx`, replace line 35 exactly:
  - OLD: `import { useFocusStore, topicMatchesThema, topicMatchesQuelle } from '@/store/focusStore';`
  - NEW: `import { useFocusStore, matchesFocus } from '@/store/focusStore';`

  (`topicMatchesThema`/`topicMatchesQuelle` are no longer referenced directly in this file — `matchesFocus` wraps them.)

- [ ] **Step 7: Wire `matchesFocus` into the `counts` memo (OverviewScreen).** In `app/(tabs)/index.tsx`, replace the current block at lines 70-81:

  OLD:
  ```ts
  const liveTopicsMap = useLiveDataStore((s) => s.topics);
  const counts = useMemo(() => {
    const hasLive = IS_LIVE_BACKEND && Object.keys(liveTopicsMap).length > 0;
    const all = hasLive ? Object.values(liveTopicsMap) : Object.values(topics);
    return {
      alle: all.length,
      bund: all.filter((t: Topic) => t.jurisdiction === 'bund').length,
      land: all.filter((t: Topic) => t.jurisdiction === 'land').length,
      eu: all.filter((t: Topic) => t.jurisdiction === 'eu').length,
      international: all.filter((t: Topic) => t.jurisdiction === 'international').length,
    };
  }, [liveTopicsMap]);
  ```

  NEW (two separate selectors — never one object selector; filter the source by `matchesFocus` before counting so chip numbers match the filtered set):
  ```ts
  const liveTopicsMap = useLiveDataStore((s) => s.topics);
  const focusThemen = useFocusStore((s) => s.themen);
  const focusQuellen = useFocusStore((s) => s.quellen);
  const counts = useMemo(() => {
    const hasLive = IS_LIVE_BACKEND && Object.keys(liveTopicsMap).length > 0;
    const source = hasLive ? Object.values(liveTopicsMap) : Object.values(topics);
    const all = source.filter((t: Topic) => matchesFocus(t.title, t.juris, focusThemen, focusQuellen));
    return {
      alle: all.length,
      bund: all.filter((t: Topic) => t.jurisdiction === 'bund').length,
      land: all.filter((t: Topic) => t.jurisdiction === 'land').length,
      eu: all.filter((t: Topic) => t.jurisdiction === 'eu').length,
      international: all.filter((t: Topic) => t.jurisdiction === 'international').length,
    };
  }, [liveTopicsMap, focusThemen, focusQuellen]);
  ```

- [ ] **Step 8: Wire `matchesFocus` into `pickByType` (ThemenView) + add its two selectors.** In `app/(tabs)/index.tsx`:

  (a) Add the two focus selectors to `ThemenView`. Replace lines 194-196:

  OLD:
  ```ts
  function ThemenView({ router, jurisFilter }: { router: ReturnType<typeof useRouter>; jurisFilter: JurisFilter }) {
    const liveTopicsMap = useLiveDataStore((s) => s.topics);
    const hasLiveData = IS_LIVE_BACKEND && Object.keys(liveTopicsMap).length > 0;
  ```

  NEW:
  ```ts
  function ThemenView({ router, jurisFilter }: { router: ReturnType<typeof useRouter>; jurisFilter: JurisFilter }) {
    const liveTopicsMap = useLiveDataStore((s) => s.topics);
    const focusThemen = useFocusStore((s) => s.themen);
    const focusQuellen = useFocusStore((s) => s.quellen);
    const hasLiveData = IS_LIVE_BACKEND && Object.keys(liveTopicsMap).length > 0;
  ```

  (b) Insert the focus filter into the `pickByType` chain — after the `jurisFilter` filter, before `.sort`/`.slice`. Replace lines 203-216:

  OLD:
  ```ts
      const pickByType = (type: Topic['type'], n: number, exclude: Set<string>): string[] => {
        const matching = allLive
          .filter((t) => t.type === type && !exclude.has(t.id))
          .filter((t) => jurisFilter === 'alle' || t.jurisdiction === jurisFilter)
          .sort((a, b) => {
            const da = a.lastCheckedISO ? new Date(a.lastCheckedISO).getTime() : 0;
            const db = b.lastCheckedISO ? new Date(b.lastCheckedISO).getTime() : 0;
            return db - da;
          })
          .slice(0, n)
          .map((t) => t.id);
        matching.forEach((id) => exclude.add(id));
        return matching;
      };
  ```

  NEW:
  ```ts
      const pickByType = (type: Topic['type'], n: number, exclude: Set<string>): string[] => {
        const matching = allLive
          .filter((t) => t.type === type && !exclude.has(t.id))
          .filter((t) => jurisFilter === 'alle' || t.jurisdiction === jurisFilter)
          .filter((t) => matchesFocus(t.title, t.juris, focusThemen, focusQuellen))
          .sort((a, b) => {
            const da = a.lastCheckedISO ? new Date(a.lastCheckedISO).getTime() : 0;
            const db = b.lastCheckedISO ? new Date(b.lastCheckedISO).getTime() : 0;
            return db - da;
          })
          .slice(0, n)
          .map((t) => t.id);
        matching.forEach((id) => exclude.add(id));
        return matching;
      };
  ```

  (c) Add the two focus arrays to the `liveRows` `useMemo` dependency array. Replace line 240 exactly:
  - OLD: `  }, [hasLiveData, liveTopicsMap, jurisFilter]);`
  - NEW: `  }, [hasLiveData, liveTopicsMap, jurisFilter, focusThemen, focusQuellen]);`

- [ ] **Step 9: Verify hydrate is wired at startup (no edit expected).** Confirm `app/_layout.tsx` already hydrates the focus store — it must contain both:
  - line 22: `const hydrateFocus = useFocusStore((s) => s.hydrate);`
  - line 34 (inside the mount `useEffect`): `hydrateFocus();`
  Run:
  ```
  grep -n "hydrateFocus" app/_layout.tsx
  ```
  Expected: two matches (declaration + call). This is already present — do NOT add a duplicate. Only if a match is missing, add `const hydrateFocus = useFocusStore((s) => s.hydrate);` next to the other `hydrate` selectors and call `hydrateFocus();` inside the existing mount `useEffect` (and append `hydrateFocus` to that effect's dependency array), mirroring `hydrateLive`.

- [ ] **Step 10: Manual verification in the live app (RN view — no automated test).** The `counts` chips are the most direct observable this task controls; they must drop when a Fokus is set and restore on reset, surviving a restart.
  1. Start the backend so live topics exist (in a separate terminal, from `backend/`: `npm run dev` — it serves on `http://localhost:3030`).
  2. Start the web app against it. Bash: `EXPO_PUBLIC_API_BASE_URL=http://localhost:3030 npx expo start --web`. PowerShell (this dev box): `$env:EXPO_PUBLIC_API_BASE_URL="http://localhost:3030"; npx expo start --web`.
  3. On the "Stand der Dinge" overview, in "Themen" mode, read the FilterChips numbers, e.g. `Alle N` where N > 0, and note the overview rows shown.
  4. Tap the Fokus badge (top-right of the filter row) → in the sheet tap one Themenbereich chip, e.g. "Klima & Umwelt", then close the sheet. EXPECT: the `Alle` chip count drops to only Klima-matching topics (N decreases, or 0 with the empty state if none match), the FocusBadge shows an active count of 1, and the visible rows shrink to Klima topics. Add a Quelle chip that no source satisfies (e.g. "Gerichte") → EXPECT the count drops further / to 0 (AND across dimensions).
  5. Fully restart the app (stop and re-run the `expo start` command in step 2, reload the browser tab). EXPECT: the Fokus selection is still active (chip counts still reduced, FocusBadge still shows the active count) — proving `hydrate()` restored it.
  6. Open the Fokus sheet → tap "Zurücksetzen". EXPECT: chip counts return to the original full N and all rows reappear.

- [ ] **Step 11: Commit the wiring.**
  ```
  git add "app/(tabs)/index.tsx"
  git commit -m "A3: wire matchesFocus into overview pickByType and jurisdiction counts"
  ```
  (If Step 9 required an edit to `app/_layout.tsx`, add it to this commit: `git add app/_layout.tsx`.)

---

### Task 4: Abbrechbare Fetches + künstliche Delays entfernen (A5)

This task removes the `Math.random()` artificial `delay()` from the data service, adds a **request-id ("latest-wins") guard** so a slow older response can never overwrite a newer committed value, coalesces repeated bulk refreshes within a 30s window, and guards every `setState`-after-unmount site. We deliberately choose the **request-id guard** approach over threading an `AbortController` from the hooks: the store actions are already invoked from several mount sites (mount, timer, AppState-resume, pull-to-refresh), so a single per-effect signal cannot express "latest wins" for the store — a monotonic per-key token can, and it is pure/testable. HTTP-level cancellation (`FetchOptions.signal` on `fetchFromBackend`) is pre-existing and left untouched; we simply do not need to thread it. Public signatures of `refreshAll` / `refreshTopic` are **unchanged** (`() => Promise<void>` / `(id: string) => Promise<void>`), so `useLiveAll` and `useLiveTopic` callers need no edits.

**Files:**
- Create: `src/store/liveFetchGuards.ts` (RN-free pure module: request-id guard + bulk coalesce predicate)
- Create: `src/store/liveFetchGuards.test.ts` (node:test, runs under `tsx --test`)
- Modify: `src/store/liveDataStore.ts` (add import + module consts near lines 1-6; rewrite `refreshAll` lines 62-81 and `refreshTopic` lines 83-115)
- Modify: `src/data/dataService.ts` (delete `delay` helper lines 16-24; delete `await delay(...)` at lines 147, 164, 180)
- Modify: `src/hooks/useLiveActors.ts` (guard the effect, lines 20-33)
- Modify: `src/hooks/useLiveDiskurse.ts` (guard both effects: `useLiveDiskurse` lines 19-29, `useLiveDiskurs` lines 45-56)
- Modify: `app/politician/[id].tsx` (guard the effect, lines 36-48)
- Verify only (no code change): `src/hooks/useLiveTopic.ts` — it commits state exclusively through the store (`refreshTopic`), which is now latest-wins guarded, and its own effects (timer, AppState) already clean up; it has no direct async `setState`, so nothing to change.

**Interfaces:**
- Consumes (existing, unchanged): `IS_LIVE_BACKEND` from `@/utils/env`; `fetchTopic(id, opts?) => Promise<Topic|null>`, `fetchTopics(opts?) => Promise<Record<string,Topic>>`, `pingApi(opts?)`, `fetchActors`, `fetchDiskurse`, `fetchDiskurs`, `fetchPoliticianProfile` from `@/data/dataService`; `FetchOptions.signal` on `fetchFromBackend` (left intact).
- Produces (new, RN-free — later tasks may reuse):
  - `interface RequestGuard { next(key: string): number; isCurrent(key: string, token: number): boolean }`
  - `createRequestGuard(): RequestGuard`
  - `shouldSkipBulkFetch(lastBulkFetchAt: number | null, now: number, windowMs: number): boolean`
- Unchanged store surface relied on by other tasks: `refreshAll: () => Promise<void>`, `refreshTopic: (id: string) => Promise<void>`.

---

- [ ] **Step 1: Write the failing test for the pure guard module.**
  Create `src/store/liveFetchGuards.test.ts` with the FULL code below. It imports the not-yet-existing module (so the run fails), and pins the exact "older resolved promise does not overwrite a newer committed value" behaviour plus the 30s coalesce boundaries.

  ```ts
  import { test } from 'node:test';
  import assert from 'node:assert/strict';
  import { createRequestGuard, shouldSkipBulkFetch } from './liveFetchGuards';

  test('request guard: newer token is current, older token is stale', () => {
    const g = createRequestGuard();
    const t1 = g.next('topic:a');
    const t2 = g.next('topic:a');
    assert.equal(g.isCurrent('topic:a', t2), true);
    assert.equal(g.isCurrent('topic:a', t1), false);
  });

  test('request guard: an older resolved promise does not overwrite a newer committed value', async () => {
    const g = createRequestGuard();
    let committed: string | null = null;
    const commit = (key: string, token: number, value: string) => {
      if (g.isCurrent(key, token)) committed = value;
    };
    // Request 1 starts but resolves LATER (slow network).
    const t1 = g.next('bulk');
    const slow = new Promise<string>((r) => setTimeout(() => r('old'), 20));
    // Request 2 starts after 1 and resolves EARLIER.
    const t2 = g.next('bulk');
    const fast = Promise.resolve('new');
    commit('bulk', t2, await fast); // newest wins -> committed = 'new'
    commit('bulk', t1, await slow); // stale -> ignored
    assert.equal(committed, 'new');
  });

  test('request guard: keys are independent', () => {
    const g = createRequestGuard();
    const a = g.next('a');
    const b = g.next('b');
    assert.equal(g.isCurrent('a', a), true);
    assert.equal(g.isCurrent('b', b), true);
  });

  test('shouldSkipBulkFetch: never skips when there was no prior fetch', () => {
    assert.equal(shouldSkipBulkFetch(null, 1000, 30_000), false);
  });

  test('shouldSkipBulkFetch: skips inside the window', () => {
    assert.equal(shouldSkipBulkFetch(1000, 1000 + 29_999, 30_000), true);
  });

  test('shouldSkipBulkFetch: does not skip at or after the window edge', () => {
    assert.equal(shouldSkipBulkFetch(1000, 1000 + 30_000, 30_000), false);
    assert.equal(shouldSkipBulkFetch(1000, 1000 + 45_000, 30_000), false);
  });
  ```

- [ ] **Step 2: Run the test and confirm it FAILS.**
  Command (from repo root):
  ```
  npx tsx --test "src/store/liveFetchGuards.test.ts"
  ```
  Expected FAIL: the run errors before any test executes with a module-resolution error, e.g. `Error [ERR_MODULE_NOT_FOUND]: Cannot find ... 'src/store/liveFetchGuards'` (or `Cannot find module './liveFetchGuards'`), exit code non-zero.

- [ ] **Step 3: Implement the pure guard module (minimal).**
  Create `src/store/liveFetchGuards.ts` with the FULL code below. No imports, no RN — a `Map`-backed monotonic per-key counter plus a numeric-window predicate.

  ```ts
  // Reine, RN-freie Hilfen zum Koordinieren von Live-Fetches.
  //
  // createRequestGuard: "latest-wins" — pro Key vergibt `next()` ein
  // monoton steigendes Token. Nur wenn `isCurrent(key, token)` noch wahr
  // ist, darf eine (evtl. spät auflösende) Antwort ihren Zustand committen.
  // Ältere, langsamere Antworten werden so verworfen.
  //
  // shouldSkipBulkFetch: koalesziert wiederholte Bulk-Refreshes innerhalb
  // eines Zeitfensters (z.B. Mount + AppState-Resume feuern kurz nacheinander).

  export interface RequestGuard {
    /** Startet eine neue Anfrage fuer `key` und liefert deren Token. */
    next(key: string): number;
    /** True, solange `token` die neueste Anfrage fuer `key` ist. */
    isCurrent(key: string, token: number): boolean;
  }

  export function createRequestGuard(): RequestGuard {
    const counters = new Map<string, number>();
    return {
      next(key: string): number {
        const n = (counters.get(key) ?? 0) + 1;
        counters.set(key, n);
        return n;
      },
      isCurrent(key: string, token: number): boolean {
        return counters.get(key) === token;
      },
    };
  }

  export function shouldSkipBulkFetch(
    lastBulkFetchAt: number | null,
    now: number,
    windowMs: number,
  ): boolean {
    return lastBulkFetchAt !== null && now - lastBulkFetchAt < windowMs;
  }
  ```

- [ ] **Step 4: Run the test and confirm it PASSES.**
  Command:
  ```
  npx tsx --test "src/store/liveFetchGuards.test.ts"
  ```
  Expected PASS: `# tests 6`, `# pass 6`, `# fail 0`, exit code 0. (`npm test` runs the same file via the repo's `tsx --test` runner.)

- [ ] **Step 5: Commit the pure module + test.**
  ```
  git add src/store/liveFetchGuards.ts src/store/liveFetchGuards.test.ts
  git commit -m "A5: add latest-wins request guard + bulk-coalesce predicate

  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
  ```

- [ ] **Step 6: Wire the guard + 30s coalesce into `src/store/liveDataStore.ts`.**
  Add the import after the existing `import { fetchTopic, ... }` line (currently line 3) and the two module constants after the `CACHE_KEY` line (currently line 6):

  ```ts
  import { fetchTopic, fetchTopics, pingApi } from '@/data/dataService';
  import type { Topic } from '@/data/types';
  import { createRequestGuard, shouldSkipBulkFetch } from './liveFetchGuards';

  const CACHE_KEY = '@politclarity:liveCache';

  // Modul-globaler Guard: nur die neueste Anfrage pro Key committet ihren State.
  const guard = createRequestGuard();
  // Bulk-Refreshes (Mount / Resume / Timer) werden innerhalb dieses Fensters koalesziert.
  const BULK_COALESCE_MS = 30_000;
  ```

  Replace the CURRENT `refreshAll` (lines 62-81) with:

  ```ts
    refreshAll: async () => {
      if (get().bulkFetchStatus === 'loading') return;
      if (shouldSkipBulkFetch(get().lastBulkFetchAt, Date.now(), BULK_COALESCE_MS)) return;
      const token = guard.next('bulk');
      set({ bulkFetchStatus: 'loading' });
      try {
        const data = await fetchTopics();
        if (!guard.isCurrent('bulk', token)) return;
        const now = Date.now();
        const next: Record<string, number> = { ...get().lastFetchedAtByTopic };
        Object.keys(data).forEach((id) => { next[id] = now; });
        set({
          topics: data,
          bulkFetchStatus: 'success',
          lastBulkFetchAt: now,
          lastFetchedAtByTopic: next,
          apiOnline: true,
        });
        persistCache({ topics: data, lastFetchedAtByTopic: next, lastBulkFetchAt: now });
      } catch (e: any) {
        if (!guard.isCurrent('bulk', token)) return;
        set({ bulkFetchStatus: 'error', apiOnline: false });
      }
    },
  ```

  Replace the CURRENT `refreshTopic` (lines 83-115) with (only the two `if (!guard.isCurrent(...)) return;` checks after each await are new; everything else is preserved):

  ```ts
    refreshTopic: async (id) => {
      const status = get().fetchStatusByTopic[id];
      if (status === 'loading') return;
      const key = 'topic:' + id;
      const token = guard.next(key);
      set({
        fetchStatusByTopic: { ...get().fetchStatusByTopic, [id]: 'loading' },
        errorByTopic: { ...get().errorByTopic, [id]: null },
      });
      try {
        const t = await fetchTopic(id);
        if (!guard.isCurrent(key, token)) return;
        if (!t) {
          set({
            fetchStatusByTopic: { ...get().fetchStatusByTopic, [id]: 'error' },
            errorByTopic: { ...get().errorByTopic, [id]: 'Nicht gefunden' },
          });
          return;
        }
        const now = Date.now();
        set({
          topics: { ...get().topics, [id]: t },
          fetchStatusByTopic: { ...get().fetchStatusByTopic, [id]: 'success' },
          lastFetchedAtByTopic: { ...get().lastFetchedAtByTopic, [id]: now },
          apiOnline: true,
        });
        const s = get();
        persistCache({ topics: s.topics, lastFetchedAtByTopic: s.lastFetchedAtByTopic, lastBulkFetchAt: s.lastBulkFetchAt });
      } catch (e: any) {
        if (!guard.isCurrent(key, token)) return;
        set({
          fetchStatusByTopic: { ...get().fetchStatusByTopic, [id]: 'error' },
          errorByTopic: { ...get().errorByTopic, [id]: 'Verbindung fehlgeschlagen' },
          apiOnline: false,
        });
      }
    },
  ```

  Behaviour note (intended, in-scope): because coalescing lives inside `refreshAll`, a pull-to-refresh that fires within 30s of the last **successful** bulk fetch resolves instantly without a network round-trip (the data is <30s old, `refreshing` returns to `false` immediately). First mount (`lastBulkFetchAt === null`) and the 2-minute timer are unaffected. Commit:
  ```
  git add src/store/liveDataStore.ts
  git commit -m "A5: latest-wins guard + 30s bulk coalesce in liveDataStore

  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
  ```

- [ ] **Step 7: Remove the artificial `delay()` from `src/data/dataService.ts`.**
  (1) Delete the entire `delay` helper — CURRENT lines 16-24:
  ```ts
  function delay(min: number, max: number, signal?: AbortSignal): Promise<void> {
    const ms = Math.round(min + Math.random() * (max - min));
    return new Promise((resolve, reject) => {
      const t = setTimeout(resolve, ms);
      if (signal) {
        signal.addEventListener('abort', () => { clearTimeout(t); reject(new Error('aborted')); });
      }
    });
  }
  ```
  (2) In `fetchTopic`, delete CURRENT line 147 `    await delay(180, 520, opts.signal);` so the fallback returns immediately. Resulting function body (lines 135-151 become):
  ```ts
  export async function fetchTopic(id: string, opts: FetchOptions = {}): Promise<Topic | null> {
    if (IS_LIVE_BACKEND && isBackendId(id)) {
      try {
        const resp = await fetchFromBackend<{ data: Topic }>(`/api/v1/topics/${encodeURIComponent(id)}`, opts);
        return resp.data;
      } catch (e: any) {
        // 404 ist erwartbar (Backend kennt das Topic nicht (mehr)) — kein Log
        if (!(e instanceof BackendHttpError) || e.status !== 404) {
          console.warn('[live] fetchTopic fallback:', e.message);
        }
      }
    }
    const t = localTopics[id];
    if (!t) return null;
    return ageTopic(t);
  }
  ```
  (3) In `fetchTopics`, delete CURRENT line 164 `  await delay(220, 700, opts.signal);`. Resulting tail:
  ```ts
    const out: Record<string, Topic> = {};
    Object.entries(localTopics).forEach(([id, t]) => { out[id] = ageTopic(t); });
    return out;
  }
  ```
  (4) In `pingApi`, delete CURRENT line 180 `  await delay(60, 220, opts.signal);`. Resulting tail:
  ```ts
    return { ok: true, latencyMs: Date.now() - t0, live: false };
  }
  ```
  `FetchOptions` and `opts.signal` stay — they are still passed to `fetchFromBackend` in each function, so no imports become unused. Do NOT touch `isBackendId` (a separate task removes it). Re-run the pure test to confirm nothing regressed, then commit:
  ```
  npx tsx --test "src/store/liveFetchGuards.test.ts"
  git add src/data/dataService.ts
  git commit -m "A5: remove Math.random() artificial delay from data service

  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
  ```

- [ ] **Step 8: Guard the async `setState` in `src/hooks/useLiveActors.ts` and `src/hooks/useLiveDiskurse.ts`.**
  Replace the WHOLE `src/hooks/useLiveActors.ts` with (module cache still updates on completion; only React state setters are gated by a per-effect `active` flag cleared on unmount):
  ```ts
  import { useEffect, useState } from 'react';
  import { fetchActors, BackendActor } from '@/data/dataService';

  interface State {
    actors: BackendActor[];
    loading: boolean;
    error: string | null;
  }

  // Modul-globaler Cache, damit wir nicht bei jedem Mount neu fetchen
  let cache: BackendActor[] | null = null;
  let cacheAt = 0;
  const TTL_MS = 5 * 60_000;

  export function useLiveActors(): State {
    const [actors, setActors] = useState<BackendActor[]>(cache || []);
    const [loading, setLoading] = useState(cache === null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      const fresh = cache && Date.now() - cacheAt < TTL_MS;
      if (fresh) return;
      let active = true;
      setLoading(true);
      fetchActors()
        .then((list) => {
          cache = list;
          cacheAt = Date.now();
          if (!active) return;
          setActors(list);
          setError(null);
        })
        .catch((e) => { if (active) setError(e?.message || 'Akteure konnten nicht geladen werden'); })
        .finally(() => { if (active) setLoading(false); });
      return () => { active = false; };
    }, []);

    return { actors, loading, error };
  }

  export function groupActors(list: BackendActor[]): Record<'parteien' | 'ministerien' | 'institutionen', BackendActor[]> {
    return {
      parteien: list.filter((a) => a.group === 'parteien'),
      ministerien: list.filter((a) => a.group === 'ministerien'),
      institutionen: list.filter((a) => a.group === 'institutionen'),
    };
  }
  ```
  Replace the WHOLE `src/hooks/useLiveDiskurse.ts` with (both `useLiveDiskurse` list effect and `useLiveDiskurs` detail effect get the `active` flag; the detail effect additionally re-runs on `id` change, so a stale-`id` resolution is dropped by cleanup):
  ```ts
  import { useEffect, useState } from 'react';
  import { fetchDiskurse, fetchDiskurs, BackendDiskurs } from '@/data/dataService';

  interface ListState {
    diskurse: BackendDiskurs[];
    loading: boolean;
    error: string | null;
  }

  let listCache: BackendDiskurs[] | null = null;
  let listAt = 0;
  const TTL = 10 * 60_000;

  export function useLiveDiskurse(): ListState {
    const [list, setList] = useState<BackendDiskurs[]>(listCache || []);
    const [loading, setLoading] = useState(listCache === null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      if (listCache && Date.now() - listAt < TTL) return;
      let active = true;
      setLoading(true);
      fetchDiskurse()
        .then((r) => {
          listCache = r; listAt = Date.now();
          if (!active) return;
          setList(r); setError(null);
        })
        .catch((e) => { if (active) setError(e?.message || 'Fehler beim Laden'); })
        .finally(() => { if (active) setLoading(false); });
      return () => { active = false; };
    }, []);

    return { diskurse: list, loading, error };
  }

  interface DetailState {
    diskurs: BackendDiskurs | null;
    loading: boolean;
    error: string | null;
  }

  export function useLiveDiskurs(id: string | undefined): DetailState {
    const [diskurs, setDiskurs] = useState<BackendDiskurs | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      if (!id) return;
      let active = true;
      // Optimistic: aus Liste-Cache vorbelegen
      const fromCache = listCache?.find((d) => d.id === id);
      if (fromCache) setDiskurs(fromCache);

      setLoading(true);
      fetchDiskurs(id)
        .then((r) => {
          if (!active) return;
          if (r) { setDiskurs(r); setError(null); }
          else if (!fromCache) { setError('Diskurs nicht gefunden'); }
        })
        .catch((e) => { if (active) setError(e?.message || 'Fehler beim Laden'); })
        .finally(() => { if (active) setLoading(false); });
      return () => { active = false; };
    }, [id]);

    return { diskurs, loading, error };
  }
  ```
  Commit:
  ```
  git add src/hooks/useLiveActors.ts src/hooks/useLiveDiskurse.ts
  git commit -m "A5: drop stale setState after unmount in live list hooks

  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
  ```

- [ ] **Step 9: Guard the async `setState` in `app/politician/[id].tsx`.**
  Replace the CURRENT effect (lines 36-48):
  ```ts
    useEffect(() => {
      if (p) return; // statisches Profil vorhanden — kein Backend nötig
      if (!id) return;
      setDynLoading(true);
      setDynError(null);
      fetchPoliticianProfile(id)
        .then((profile) => {
          if (profile) setDynamic(profile);
          else setDynError('Profil nicht im Backend gefunden.');
        })
        .catch((e) => setDynError(e?.message || 'Fehler beim Laden'))
        .finally(() => setDynLoading(false));
    }, [id, p]);
  ```
  with (per-effect `active` flag; a fast open→close no longer commits a late-arriving profile):
  ```ts
    useEffect(() => {
      if (p) return; // statisches Profil vorhanden — kein Backend nötig
      if (!id) return;
      let active = true;
      setDynLoading(true);
      setDynError(null);
      fetchPoliticianProfile(id)
        .then((profile) => {
          if (!active) return;
          if (profile) setDynamic(profile);
          else setDynError('Profil nicht im Backend gefunden.');
        })
        .catch((e) => { if (active) setDynError(e?.message || 'Fehler beim Laden'); })
        .finally(() => { if (active) setDynLoading(false); });
      return () => { active = false; };
    }, [id, p]);
  ```
  Commit:
  ```
  git add "app/politician/[id].tsx"
  git commit -m "A5: drop stale setState after unmount in politician detail

  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
  ```

- [ ] **Step 10: Confirm `src/hooks/useLiveTopic.ts` needs no change.**
  Read the file and verify: it never calls a React state setter from a resolved promise — it reads via `useLiveDataStore((s) => ...)` selectors and only calls `refresh(id)` (which routes to the now-guarded `refreshTopic`), sets up an interval, and an `AppState` listener, both cleaned up in their effect returns. No edit and no commit for this file. (If any future direct async `setState` is added here, it must adopt the same `let active = true; ... return () => { active = false; }` pattern.)

- [ ] **Step 11: Manual verification — demo mode (no backend).**
  From repo root, start with NO backend env set:
  ```
  npx expo start --web
  ```
  Observable states to confirm:
  1. Overview and any detail screen render immediately with no artificial pause (the removed `delay()` previously stalled ~0.2-0.7s before content appeared).
  2. Open a topic detail, then a politician detail — content is present with no red error overlay and no console error in the web console.
  3. Pull-to-refresh on the overview twice within a few seconds: the second pull returns instantly without a second network attempt (30s coalesce). Wait >30s and pull again: it re-runs.

- [ ] **Step 12: Manual verification — live mode, fast open/close (unmount guard).**
  With the backend running on `:3030`, start the app in live mode. PowerShell:
  ```
  $env:EXPO_PUBLIC_API_BASE_URL='http://localhost:3030'; npx expo start --web
  ```
  (bash equivalent: `EXPO_PUBLIC_API_BASE_URL=http://localhost:3030 npx expo start --web`)
  To make the late resolution observable, throttle the browser Network tab to "Slow 3G" (or momentarily stop the backend after a screen requests, then restart), then:
  1. Tap into a **politician** whose profile is backend-only (triggers `fetchPoliticianProfile`), and immediately press Back before the request resolves. When the slow response lands, the web console shows **no** React state-update error/warning and the app does not navigate or flash the dynamic profile. (Note: React 19 no longer emits the legacy "state update on an unmounted component" text at all — the concrete pass criterion is: no console error/warning, no stale-content flash, no crash.)
  2. Repeat quickly opening/closing the **Diskurse** list and a **Diskurs** detail, and the **Akteure** list: after each fast close, no console error appears when the in-flight fetch resolves.
  3. Positive path: open each screen and let it settle — data still loads and renders normally, confirming the `active` guard only suppresses post-unmount commits.

---

### Task 5: Live-Actors/Diskurse per Pull-to-Refresh aktualisierbar (A4)

The two live-data hooks fetch exactly once (a `[]`-effect) and their module-level caches are never invalidated. Pull-to-refresh on the overview only refreshes topics; the Diskurs tab has no pull-to-refresh at all. This task extracts a tiny **RN-free** cache helper (`createModuleCache`) so the cache-clear logic is unit-testable, has both hooks expose a `refresh()` that clears their cache and refetches, and wires that `refresh()` into the overview's `RefreshControl` (Akteure mode) and a new `RefreshControl` on the Diskurs tab — plus an AppState-resume trigger in each screen.

**Files:**
- Create: `src/hooks/moduleCache.ts` (new RN-free cache helper)
- Create/Test: `src/hooks/moduleCache.test.ts` (node:test via `tsx --test`)
- Modify: `src/hooks/useLiveActors.ts` (whole file — use `createModuleCache`, add `refresh`)
- Modify: `src/hooks/useLiveDiskurse.ts` (whole file — use `createModuleCache`, add `refresh` on the list hook; point `useLiveDiskurs` detail hook at the shared cache)
- Modify: `app/(tabs)/index.tsx` (imports L1–2 & after L37; lift `useLiveActors` into `OverviewScreen` after L45; AppState effect after L50; `onRefresh` L94–102; `AkteureView` render L186; `AkteureView` signature L393–397)
- Modify: `app/(tabs)/diskurs.tsx` (imports L1–2 & after L10; hook + handlers at L23; `RefreshControl` on the `ScrollView` L27)

**Interfaces:**

Consumes (from `src/data/dataService.ts`, unchanged):
- `fetchActors(opts?: FetchOptions): Promise<BackendActor[]>`
- `fetchDiskurse(opts?: FetchOptions): Promise<BackendDiskurs[]>`
- `fetchDiskurs(id: string, opts?: FetchOptions): Promise<BackendDiskurs | null>`
- types `BackendActor`, `BackendDiskurs`
- `haptics.light()` / `haptics.success()` (from `src/utils/haptics.ts`)
- Shared contract 5: each hook returns a `refresh()` that clears its module cache and refetches; the overview `RefreshControl` and AppState-resume call it in the relevant mode.

Produces (later tasks — notably A5/cancellation — build on these):
- `createModuleCache<T>(): ModuleCache<T>` where `ModuleCache<T> = { read(): T | null; isFresh(ttlMs: number): boolean; write(value: T): void; clear(): void }`
- `useLiveActors(): { actors: BackendActor[]; loading: boolean; error: string | null; refresh: () => Promise<void> }`
- `useLiveDiskurse(): { diskurse: BackendDiskurs[]; loading: boolean; error: string | null; refresh: () => Promise<void> }`

---

- [ ] **Step 1: Write the failing test for `createModuleCache`.**
  Create `src/hooks/moduleCache.test.ts` with the full content below. It imports the not-yet-existing helper via a relative path (no `@/` alias, so `tsx` needs no path config):
  ```ts
  import { test } from 'node:test';
  import assert from 'node:assert/strict';
  import { createModuleCache } from './moduleCache';

  test('read() is null before any write', () => {
    const c = createModuleCache<number[]>();
    assert.equal(c.read(), null);
  });

  test('write() stores the value and read() returns it', () => {
    const c = createModuleCache<number[]>();
    c.write([1, 2, 3]);
    assert.deepEqual(c.read(), [1, 2, 3]);
  });

  test('isFresh() is true within the TTL right after a write', () => {
    const c = createModuleCache<string>();
    c.write('x');
    assert.equal(c.isFresh(60_000), true);
  });

  test('isFresh() is false with a zero TTL', () => {
    const c = createModuleCache<string>();
    c.write('x');
    assert.equal(c.isFresh(0), false);
  });

  test('isFresh() is false before any write', () => {
    const c = createModuleCache<string>();
    assert.equal(c.isFresh(60_000), false);
  });

  test('clear() drops the value so read() is null and isFresh() is false', () => {
    const c = createModuleCache<string>();
    c.write('x');
    c.clear();
    assert.equal(c.read(), null);
    assert.equal(c.isFresh(60_000), false);
  });
  ```

- [ ] **Step 2: Run the test and confirm it FAILS (module missing).**
  ```bash
  npx tsx --test src/hooks/moduleCache.test.ts
  ```
  Expected: the run aborts with a module-resolution error before any test executes — `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../src/hooks/moduleCache'` — and a non-zero exit code. (The repo's `npm test` runs `tsx --test` across all test files; this file-scoped command is the fast local gate — do not re-add or edit the runner.)

- [ ] **Step 3: Implement `createModuleCache` (minimal, RN-free).**
  Create `src/hooks/moduleCache.ts` with exactly:
  ```ts
  // RN-freier Modul-Cache-Helfer für die Live-Hooks (useLiveActors,
  // useLiveDiskurse). Hält einen Wert plus Zeitstempel und erlaubt gezieltes
  // Leeren (clear), damit Pull-to-Refresh den Cache invalidieren und neu laden
  // kann. Bewusst frei von react / react-native, damit die Cache-Logik per
  // `tsx --test` (node:test) prüfbar ist.

  export interface ModuleCache<T> {
    read(): T | null;
    isFresh(ttlMs: number): boolean;
    write(value: T): void;
    clear(): void;
  }

  export function createModuleCache<T>(): ModuleCache<T> {
    let value: T | null = null;
    let at = 0;
    return {
      read: () => value,
      isFresh: (ttlMs: number) => value !== null && Date.now() - at < ttlMs,
      write: (v: T) => {
        value = v;
        at = Date.now();
      },
      clear: () => {
        value = null;
        at = 0;
      },
    };
  }
  ```

- [ ] **Step 4: Run the test and confirm it PASSES.**
  ```bash
  npx tsx --test src/hooks/moduleCache.test.ts
  ```
  Expected tail: `# tests 6`, `# pass 6`, `# fail 0`, exit code 0.

- [ ] **Step 5: Commit the helper + test.**
  ```bash
  git add src/hooks/moduleCache.ts src/hooks/moduleCache.test.ts
  git commit -m "feat(hooks): add RN-free createModuleCache helper with node:test coverage" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
  ```

- [ ] **Step 6: Rewrite `src/hooks/useLiveActors.ts` to use the cache helper and expose `refresh()`.**
  Replace the ENTIRE file with:
  ```ts
  import { useCallback, useEffect, useState } from 'react';
  import { fetchActors, BackendActor } from '@/data/dataService';
  import { createModuleCache } from './moduleCache';

  interface State {
    actors: BackendActor[];
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
  }

  // Modul-globaler Cache, damit wir nicht bei jedem Mount neu fetchen
  const actorsCache = createModuleCache<BackendActor[]>();
  const TTL_MS = 5 * 60_000;

  export function useLiveActors(): State {
    const [actors, setActors] = useState<BackendActor[]>(actorsCache.read() || []);
    const [loading, setLoading] = useState(actorsCache.read() === null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
      setLoading(true);
      try {
        const list = await fetchActors();
        actorsCache.write(list);
        setActors(list);
        setError(null);
      } catch (e: any) {
        setError(e?.message || 'Akteure konnten nicht geladen werden');
      } finally {
        setLoading(false);
      }
    }, []);

    const refresh = useCallback(async () => {
      actorsCache.clear();
      await load();
    }, [load]);

    useEffect(() => {
      if (actorsCache.isFresh(TTL_MS)) return;
      load();
    }, [load]);

    return { actors, loading, error, refresh };
  }

  export function groupActors(list: BackendActor[]): Record<'parteien' | 'ministerien' | 'institutionen', BackendActor[]> {
    return {
      parteien: list.filter((a) => a.group === 'parteien'),
      ministerien: list.filter((a) => a.group === 'ministerien'),
      institutionen: list.filter((a) => a.group === 'institutionen'),
    };
  }
  ```
  (The added `refresh` is additive — existing consumers `app/akteure-list.tsx:22` and `app/actor/[id].tsx:24` destructure only `actors`/`loading`/`error` and keep working unchanged.)

- [ ] **Step 7: Rewrite `src/hooks/useLiveDiskurse.ts` to use the cache helper and expose `refresh()` on the list hook.**
  Replace the ENTIRE file with:
  ```ts
  import { useCallback, useEffect, useState } from 'react';
  import { fetchDiskurse, fetchDiskurs, BackendDiskurs } from '@/data/dataService';
  import { createModuleCache } from './moduleCache';

  interface ListState {
    diskurse: BackendDiskurs[];
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
  }

  const diskurseListCache = createModuleCache<BackendDiskurs[]>();
  const TTL = 10 * 60_000;

  export function useLiveDiskurse(): ListState {
    const [list, setList] = useState<BackendDiskurs[]>(diskurseListCache.read() || []);
    const [loading, setLoading] = useState(diskurseListCache.read() === null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
      setLoading(true);
      try {
        const r = await fetchDiskurse();
        diskurseListCache.write(r);
        setList(r);
        setError(null);
      } catch (e: any) {
        setError(e?.message || 'Fehler beim Laden');
      } finally {
        setLoading(false);
      }
    }, []);

    const refresh = useCallback(async () => {
      diskurseListCache.clear();
      await load();
    }, [load]);

    useEffect(() => {
      if (diskurseListCache.isFresh(TTL)) return;
      load();
    }, [load]);

    return { diskurse: list, loading, error, refresh };
  }

  interface DetailState {
    diskurs: BackendDiskurs | null;
    loading: boolean;
    error: string | null;
  }

  export function useLiveDiskurs(id: string | undefined): DetailState {
    const [diskurs, setDiskurs] = useState<BackendDiskurs | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      if (!id) return;
      // Optimistic: aus Liste-Cache vorbelegen
      const fromCache = diskurseListCache.read()?.find((d) => d.id === id);
      if (fromCache) setDiskurs(fromCache);

      setLoading(true);
      fetchDiskurs(id)
        .then((r) => { if (r) { setDiskurs(r); setError(null); } else if (!fromCache) { setError('Diskurs nicht gefunden'); } })
        .catch((e) => setError(e?.message || 'Fehler beim Laden'))
        .finally(() => setLoading(false));
    }, [id]);

    return { diskurs, loading, error };
  }
  ```

- [ ] **Step 8: Typecheck the hooks.**
  ```bash
  npx tsc --noEmit
  ```
  Expected: no error lines referencing `src/hooks/moduleCache.ts`, `src/hooks/useLiveActors.ts`, or `src/hooks/useLiveDiskurse.ts`. (This is a mid-migration WIP tree; pre-existing errors in files outside this task's scope are not introduced by this change and are out of scope here.)

- [ ] **Step 9: Commit the hooks.**
  ```bash
  git add src/hooks/useLiveActors.ts src/hooks/useLiveDiskurse.ts
  git commit -m "feat(hooks): expose refresh() from useLiveActors/useLiveDiskurse via createModuleCache" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
  ```

- [ ] **Step 10: Wire the actors `refresh()` into the overview — imports.** In `app/(tabs)/index.tsx`, apply these three exact replacements.
  (a) Line 1 — add `useEffect, useRef`:
  ```
  Find:    import React, { useState, useMemo, useCallback } from 'react';
  Replace: import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
  ```
  (b) Line 2 — add `AppState`:
  ```
  Find:    import { View, Text, ScrollView, StyleSheet, Pressable, RefreshControl } from 'react-native';
  Replace: import { View, Text, ScrollView, StyleSheet, Pressable, RefreshControl, AppState } from 'react-native';
  ```
  (c) After line 37 — add the `BackendActor` type import (used by the new `AkteureView` props). Insert a new line directly beneath the existing `useLiveActors` import:
  ```
  Find:    import { useLiveActors, groupActors } from '@/hooks/useLiveActors';
  Replace: import { useLiveActors, groupActors } from '@/hooks/useLiveActors';
  import { BackendActor } from '@/data/dataService';
  ```

- [ ] **Step 11: Wire the overview — lift `useLiveActors` into `OverviewScreen` and add the AppState-resume effect.**
  (a) Lift the hook (replace at ~line 45):
  ```
  Find:
    const live = useLiveAll();
    const [mode, setMode] = useState<Mode>('themen');
  Replace:
    const live = useLiveAll();
    const { actors: liveActors, loading: actorsLoading, error: actorsError, refresh: refreshActors } = useLiveActors();
    const [mode, setMode] = useState<Mode>('themen');
  ```
  (b) Add the resume effect right after the state block (replace at ~line 50–52):
  ```
  Find:
    const [refreshedAt, setRefreshedAt] = useState<Date | null>(null);

    const today = useMemo(() => {
  Replace:
    const [refreshedAt, setRefreshedAt] = useState<Date | null>(null);

    // Aktuellen Modus in einem Ref spiegeln, damit der AppState-Listener nicht an
    // eine veraltete Closure gebunden ist.
    const modeRef = useRef<Mode>(mode);
    useEffect(() => { modeRef.current = mode; }, [mode]);

    // App-Resume: im Akteure-Modus die Live-Actors neu laden (Topics übernimmt useLiveAll).
    useEffect(() => {
      const sub = AppState.addEventListener('change', (state) => {
        if (state === 'active' && modeRef.current === 'akteure') refreshActors();
      });
      return () => sub.remove();
    }, [refreshActors]);

    const today = useMemo(() => {
  ```

- [ ] **Step 12: Wire the overview — `onRefresh` also refreshes actors in Akteure mode.**
  Replace lines 94–102:
  ```
  Find:
    const onRefresh = useCallback(() => {
      setRefreshing(true);
      haptics.light();
      live.refresh().finally(() => {
        setRefreshing(false);
        setRefreshedAt(new Date());
        haptics.success();
      });
    }, [live]);
  Replace:
    const onRefresh = useCallback(() => {
      setRefreshing(true);
      haptics.light();
      const tasks: Promise<unknown>[] = [live.refresh()];
      if (mode === 'akteure') tasks.push(refreshActors());
      Promise.all(tasks).finally(() => {
        setRefreshing(false);
        setRefreshedAt(new Date());
        haptics.success();
      });
    }, [live, mode, refreshActors]);
  ```

- [ ] **Step 13: Wire the overview — pass actors state into `AkteureView` and convert it to props (drop its internal hook call so there is a single hook instance).**
  (a) Render call (line 186):
  ```
  Find:    <AkteureView router={router} />
  Replace: <AkteureView router={router} liveActors={liveActors} loading={actorsLoading} error={actorsError} />
  ```
  (b) Component signature + remove the internal `useLiveActors()` (lines 393–397):
  ```
  Find:
  function AkteureView({ router }: { router: ReturnType<typeof useRouter> }) {
    const { colors } = useTheme();
    const { actors: liveActors, loading, error } = useLiveActors();
    const grouped = useMemo(() => groupActors(liveActors), [liveActors]);
    const handleActor = (id: string) => router.push(`/actor/${id}`);
  Replace:
  function AkteureView({ router, liveActors, loading, error }: { router: ReturnType<typeof useRouter>; liveActors: BackendActor[]; loading: boolean; error: string | null }) {
    const { colors } = useTheme();
    const grouped = useMemo(() => groupActors(liveActors), [liveActors]);
    const handleActor = (id: string) => router.push(`/actor/${id}`);
  ```
  (`useLiveActors` is now called once in `OverviewScreen`; `groupActors` is still used inside `AkteureView` — no import becomes unused.)

- [ ] **Step 14: Add pull-to-refresh + resume to the Diskurs tab — imports.** In `app/(tabs)/diskurs.tsx`, apply:
  (a) Line 1:
  ```
  Find:    import React from 'react';
  Replace: import React, { useCallback, useEffect, useState } from 'react';
  ```
  (b) Line 2 — add `RefreshControl, AppState`:
  ```
  Find:    import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
  Replace: import { View, Text, ScrollView, StyleSheet, Pressable, ActivityIndicator, RefreshControl, AppState } from 'react-native';
  ```
  (c) After line 10 — add the haptics import:
  ```
  Find:    import { useLiveDiskurse } from '@/hooks/useLiveDiskurse';
  Replace: import { useLiveDiskurse } from '@/hooks/useLiveDiskurse';
  import { haptics } from '@/utils/haptics';
  ```

- [ ] **Step 15: Add pull-to-refresh + resume to the Diskurs tab — hook, state, handlers.**
  Replace line 23:
  ```
  Find:
    const { diskurse: liveList, loading: liveLoading, error: liveError } = useLiveDiskurse();
  Replace:
    const { diskurse: liveList, loading: liveLoading, error: liveError, refresh: refreshDiskurse } = useLiveDiskurse();
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = useCallback(() => {
      setRefreshing(true);
      haptics.light();
      refreshDiskurse().finally(() => {
        setRefreshing(false);
        haptics.success();
      });
    }, [refreshDiskurse]);

    // App-Resume: Live-Diskurse neu laden.
    useEffect(() => {
      const sub = AppState.addEventListener('change', (state) => {
        if (state === 'active') refreshDiskurse();
      });
      return () => sub.remove();
    }, [refreshDiskurse]);
  ```

- [ ] **Step 16: Add the `RefreshControl` to the Diskurs `ScrollView`.**
  Replace line 27 (`colors` is already in scope from `useTheme()` at line 19):
  ```
  Find:
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
  Replace:
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.textTertiary} title="Aktualisiere…" titleColor={colors.textTertiary} />
          }
        >
  ```

- [ ] **Step 17: Typecheck the screens.**
  ```bash
  npx tsc --noEmit
  ```
  Expected: no error lines referencing `app/(tabs)/index.tsx` or `app/(tabs)/diskurs.tsx` (WIP-tree caveat as in Step 8).

- [ ] **Step 18: Manual verification (view + behavior — no RN render-test infra).** Start the app in live mode against a locally-running backend on port 3030:
  ```bash
  EXPO_PUBLIC_API_BASE_URL=http://localhost:3030 npx expo start --web
  ```
  Open browser DevTools → **Network** tab, filter for `api/v1`. Verify each observable exactly:
  - **Akteure resume + cache-clear (web):** On the overview, tap the **Akteure** toggle → exactly one `GET /api/v1/actors` appears and actor cards render. Switch to a different browser tab and back (fires AppState `active`) → a **second** `GET /api/v1/actors` appears (proves the resume listener clears the cache and refetches even within the 5-min TTL). Switch to **Themen** mode, then tab away and back → **no** new `/api/v1/actors` request (resume is gated to Akteure mode via `modeRef`).
  - **Diskurse resume + cache-clear (web):** Open the **Diskurs** tab → exactly one `GET /api/v1/diskurse` appears and live-cluster cards render. Tab away and back → a **second** `GET /api/v1/diskurse` appears.
  - **Actual pull gesture (iOS/Android simulator or device, where `RefreshControl` responds to touch):** run `npx expo start` with `EXPO_PUBLIC_API_BASE_URL=http://<your-LAN-IP>:3030`, open the app, and on the **Akteure** overview drag down from the top → the "Aktualisiere…" spinner shows and one new `GET /api/v1/actors` fires; on release the spinner disappears (success haptic). On the **Diskurs** tab drag down → spinner shows and one new `GET /api/v1/diskurse` fires. Pulling again immediately still issues a fresh request each time (cache is cleared on every pull).

- [ ] **Step 19: Commit the screen wiring.**
  ```bash
  git add "app/(tabs)/index.tsx" "app/(tabs)/diskurs.tsx"
  git commit -m "feat(overview,diskurs): wire live actors/diskurse refresh into pull-to-refresh and app resume" -m "Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
  ```

---

### Task 6: Tote Cross-Links & tote Screens beheben (A6)

Cross-entity links (Fraktion link, position/vote links, "verbundene Vorhaben") and the Frische screen currently read from `src/data/topics.ts` and `src/data/actors.ts`, which are now **empty maps** (`export const topics = {}` / `export const actors = {}`). This makes links unclickable-but-still-arrowed ("dead ›"), the Frische screen a wall of zeros, and leaves an entire unreachable static-render branch in the actor screen. This task resolves every cross-link against the **live store** (`useLiveDataStore((s) => s.topics)`) and the **live actor list** (`useLiveActors()`), hides links that cannot be resolved, wires the Frische screen to live data with an honest empty state, and deletes dead code. The one piece of pure logic (topic→row mapping, partyId→actor-id mapping) is extracted into a RN-free module and unit-tested.

**Files:**
- Create: `src/data/crossLinks.ts` (pure mapping module — RN-free)
- Create: `src/data/crossLinks.test.ts` (node:test via tsx)
- Modify: `app/frische.tsx` (imports lines 8-10; `interface Row` lines 12-19; `rows` memo lines 25-39; `statusColor`/`statusLabel` signatures lines 56 & 63; add empty-state early-return before line 70)
- Modify: `app/politician/[id].tsx` (imports lines 8-10; add hooks after line 27; add `partyActorId` before line 97; Fraktion link lines 115-119; positions map lines 146-167; vote guard lines 190-191)
- Modify: `app/actor/[id].tsx` (full rewrite — remove unreachable static-actor branch lines 103-227 and orphaned imports lines 6-13)
- Modify: `app/diskurs/[id].tsx` (imports lines 12-14; add hook after line 26; `verbundeneTopics` section lines 378-407)
- Modify: `app/(tabs)/index.tsx` (remove `HeuteAktivPin` import line 21; remove dead `heuteAktiv` memo lines 65-68)

**Interfaces:**
- Consumes:
  - `useLiveDataStore((s) => s.topics): Record<string, Topic>` from `src/store/liveDataStore.ts` (already exists; hydrated at app start per shared contract).
  - `useLiveActors(): { actors: BackendActor[]; loading: boolean; error: string | null }` from `src/hooks/useLiveActors.ts`. `BackendActor` has `{ id: string; name: string; ... }`; party actors have ids like `partei-spd`, `partei-cdu-csu`.
  - `URGENCY: Record<UrgencyClass, UrgencyConfig>` and `type UrgencyClass` from `src/data/freshness.ts` (RN-free). `UrgencyConfig.staleAfterMin: number`.
  - `type Topic` from `src/data/types.ts` (has `id`, `title`, `urgencyClass?`, `lastCheckedISO?`, `juris`, `statusSentence`).
  - `EmptyState({ illustration?, title, body? })` from `src/components/EmptyState.tsx` (`illustration` accepts `'offline'`).
- Produces (relied on by `frische.tsx`, `politician/[id].tsx`, and future tasks):
  - `interface FreshnessRow { id: string; title: string; urgency: UrgencyClass; lastCheckedISO?: string; status: 'fresh' | 'aging' | 'stale' | 'unknown'; ageMin: number }`
  - `topicToFreshnessRow(t: Pick<Topic, 'id' | 'title' | 'urgencyClass' | 'lastCheckedISO'>, nowMs: number): FreshnessRow`
  - `buildFreshnessRows(topics: Record<string, Pick<Topic, 'id' | 'title' | 'urgencyClass' | 'lastCheckedISO'>>, nowMs: number): FreshnessRow[]`
  - `resolvePartyActorId(partyId: string, liveActors: { id: string; name: string }[]): string | undefined`

---

- [ ] **Step 1: Write the failing test for the pure mapping module.**
  Create `src/data/crossLinks.test.ts` with the full content below. It uses only `node:test` + `node:assert/strict` and relative imports (no `@/` alias, no RN), so it runs under the already-configured `tsx --test` runner.
  ```ts
  import { test } from 'node:test';
  import assert from 'node:assert/strict';
  import { buildFreshnessRows, topicToFreshnessRow, resolvePartyActorId } from './crossLinks';

  // Fixed clock so the tests are deterministic.
  const NOW = Date.UTC(2026, 6, 20, 12, 0, 0); // 2026-07-20T12:00:00Z
  const isoMinAgo = (min: number) => new Date(NOW - min * 60_000).toISOString();

  test('topicToFreshnessRow marks a just-checked topic as fresh', () => {
    const row = topicToFreshnessRow(
      { id: 't1', title: 'A', urgencyClass: 'regular', lastCheckedISO: isoMinAgo(1) } as any,
      NOW,
    );
    assert.equal(row.status, 'fresh');
    assert.ok(Math.abs(row.ageMin - 1) < 0.001);
    assert.equal(row.urgency, 'regular');
  });

  test('topicToFreshnessRow marks a very old topic as stale', () => {
    // regular.staleAfterMin = 7*24*60 = 10080 min; 40 days is far past that.
    const row = topicToFreshnessRow(
      { id: 't2', title: 'B', urgencyClass: 'regular', lastCheckedISO: isoMinAgo(40 * 24 * 60) } as any,
      NOW,
    );
    assert.equal(row.status, 'stale');
  });

  test('topicToFreshnessRow returns unknown + Infinity age when lastCheckedISO missing', () => {
    const row = topicToFreshnessRow({ id: 't3', title: 'C', urgencyClass: 'breaking' } as any, NOW);
    assert.equal(row.status, 'unknown');
    assert.equal(row.ageMin, Infinity);
    assert.equal(row.urgency, 'breaking');
  });

  test('topicToFreshnessRow defaults urgency to regular', () => {
    const row = topicToFreshnessRow({ id: 't4', title: 'D' } as any, NOW);
    assert.equal(row.urgency, 'regular');
  });

  test('buildFreshnessRows sorts by urgency class then by age descending', () => {
    const topics = {
      a: { id: 'a', title: 'A', urgencyClass: 'regular', lastCheckedISO: isoMinAgo(10) },
      b: { id: 'b', title: 'B', urgencyClass: 'realtime', lastCheckedISO: isoMinAgo(2) },
      c: { id: 'c', title: 'C', urgencyClass: 'regular', lastCheckedISO: isoMinAgo(100) },
    } as any;
    const rows = buildFreshnessRows(topics, NOW);
    // realtime (b) first; within regular the older one (c, 100min) before newer (a, 10min).
    assert.deepEqual(rows.map((r) => r.id), ['b', 'c', 'a']);
  });

  test('resolvePartyActorId matches the exact backend id for spd', () => {
    const actors = [{ id: 'partei-spd', name: 'SPD' }, { id: 'bmi', name: 'BMI' }];
    assert.equal(resolvePartyActorId('spd', actors), 'partei-spd');
  });

  test('resolvePartyActorId matches cdu via id prefix (partei-cdu-csu)', () => {
    const actors = [{ id: 'partei-cdu-csu', name: 'CDU/CSU' }];
    assert.equal(resolvePartyActorId('cdu', actors), 'partei-cdu-csu');
  });

  test('resolvePartyActorId matches gruene via name alias when id does not match', () => {
    const actors = [{ id: 'partei-b-ndnis-90-die-gr-nen', name: 'BÜNDNIS 90/DIE GRÜNEN' }];
    assert.equal(resolvePartyActorId('gruene', actors), 'partei-b-ndnis-90-die-gr-nen');
  });

  test('resolvePartyActorId returns undefined when no live actor matches', () => {
    const actors = [{ id: 'bmi', name: 'BMI' }];
    assert.equal(resolvePartyActorId('spd', actors), undefined);
  });
  ```

- [ ] **Step 2: Run the test and confirm it FAILS.**
  Command (the `tsx --test` runner is already wired per the shared test-runner contract):
  ```
  npm test
  ```
  Expected: failure resolving the module under test, e.g. `Error: Cannot find module './crossLinks'` (or `Cannot find package './crossLinks'`) originating from `src/data/crossLinks.test.ts`, with a non-zero exit code. This is the red state — the implementation module does not exist yet.

- [ ] **Step 3: Write the minimal implementation module.**
  Create `src/data/crossLinks.ts` with the full content below. Imports are relative (`./freshness`, `./types`) so the module stays RN-free and `tsx`-runnable.
  ```ts
  import { URGENCY, UrgencyClass } from './freshness';
  import type { Topic } from './types';

  // ============================================================
  // Frische-Row-Mapping: Live-Topic -> Zeile für den Daten-Frische-Screen.
  // Reine Logik (kein React/RN) — deshalb per `tsx --test` testbar.
  // ============================================================

  export interface FreshnessRow {
    id: string;
    title: string;
    urgency: UrgencyClass;
    lastCheckedISO?: string;
    status: 'fresh' | 'aging' | 'stale' | 'unknown';
    ageMin: number;
  }

  const CLASS_ORDER: Record<UrgencyClass, number> = {
    realtime: 0,
    breaking: 1,
    active: 2,
    regular: 3,
    background: 4,
  };

  export function topicToFreshnessRow(
    t: Pick<Topic, 'id' | 'title' | 'urgencyClass' | 'lastCheckedISO'>,
    nowMs: number,
  ): FreshnessRow {
    const urgency: UrgencyClass = t.urgencyClass || 'regular';
    const cfg = URGENCY[urgency];
    if (!t.lastCheckedISO) {
      return { id: t.id, title: t.title, urgency, status: 'unknown', ageMin: Infinity };
    }
    const last = new Date(t.lastCheckedISO).getTime();
    if (isNaN(last)) {
      return { id: t.id, title: t.title, urgency, lastCheckedISO: t.lastCheckedISO, status: 'aging', ageMin: Infinity };
    }
    const ageMin = (nowMs - last) / 60000;
    const status: FreshnessRow['status'] =
      ageMin < cfg.staleAfterMin / 2 ? 'fresh' : ageMin < cfg.staleAfterMin ? 'aging' : 'stale';
    return { id: t.id, title: t.title, urgency, lastCheckedISO: t.lastCheckedISO, status, ageMin };
  }

  export function buildFreshnessRows(
    topics: Record<string, Pick<Topic, 'id' | 'title' | 'urgencyClass' | 'lastCheckedISO'>>,
    nowMs: number,
  ): FreshnessRow[] {
    return Object.values(topics)
      .map((t) => topicToFreshnessRow(t, nowMs))
      .sort((a, b) => (CLASS_ORDER[a.urgency] - CLASS_ORDER[b.urgency]) || (b.ageMin - a.ageMin));
  }

  // ============================================================
  // Partei-Cross-Link: statische partyId ('spd','cdu','gruene') -> Live-Akteur-ID
  // des Backends ('partei-spd', 'partei-cdu-csu', ...). Gibt undefined zurück,
  // wenn kein Live-Akteur passt — der Aufrufer blendet den Link dann aus.
  // ============================================================

  const PARTY_ALIASES: Record<string, string[]> = {
    spd: ['spd'],
    cdu: ['cdu', 'csu'],
    csu: ['csu', 'cdu'],
    gruene: ['grün', 'grune', 'bündnis', 'bundnis'],
    fdp: ['fdp'],
    linke: ['linke'],
    afd: ['afd'],
  };

  export function resolvePartyActorId(
    partyId: string,
    liveActors: { id: string; name: string }[],
  ): string | undefined {
    const pid = partyId.toLowerCase();
    const idMatch = liveActors.find(
      (a) => a.id === `partei-${pid}` || a.id.startsWith(`partei-${pid}`),
    );
    if (idMatch) return idMatch.id;
    const aliases = PARTY_ALIASES[pid] || [pid];
    const nameMatch = liveActors.find((a) => {
      const n = a.name.toLowerCase();
      return aliases.some((al) => n.includes(al));
    });
    return nameMatch?.id;
  }
  ```

- [ ] **Step 4: Run the test and confirm it PASSES.**
  Command:
  ```
  npm test
  ```
  Expected: all 9 `crossLinks` tests pass (`# pass 9`, `# fail 0`), exit code 0. Green state.

- [ ] **Step 5: Commit the pure module + its test.**
  ```
  git add src/data/crossLinks.ts src/data/crossLinks.test.ts
  git commit -m "A6: add tested crossLinks module (freshness-row + partyId->actor-id mapping)"
  ```

- [ ] **Step 6: Wire `app/frische.tsx` to the live topics store with an honest empty state, then verify.**
  Apply these five edits (all `old` strings are verbatim from the current file).
  Edit 6a — replace the import block (current lines 8-10):
  ```
  OLD:
  import { topics } from '@/data/topics';
  import { URGENCY, UrgencyClass, ageHuman, ageMinutes, getFreshnessStatus, nextScheduledCheck } from '@/data/freshness';
  import { MethodologyInfo } from '@/components/MethodologyInfo';

  NEW:
  import { URGENCY, UrgencyClass, ageHuman, nextScheduledCheck } from '@/data/freshness';
  import { MethodologyInfo } from '@/components/MethodologyInfo';
  import { useLiveDataStore } from '@/store/liveDataStore';
  import { buildFreshnessRows, FreshnessRow } from '@/data/crossLinks';
  import { EmptyState } from '@/components/EmptyState';
  ```
  Edit 6b — delete the now-redundant local interface (current lines 12-19), i.e. remove exactly:
  ```
  interface Row {
    id: string;
    title: string;
    urgency: UrgencyClass;
    lastCheckedISO?: string;
    status: 'fresh' | 'aging' | 'stale' | 'unknown';
    ageMin: number;
  }
  ```
  Edit 6c — replace the `rows` memo (current lines 25-39):
  ```
  OLD:
    const rows = useMemo((): Row[] => {
      const arr: Row[] = Object.values(topics).map((t) => {
        const urgency: UrgencyClass = t.urgencyClass || 'regular';
        const cfg = URGENCY[urgency];
        let status: Row['status'] = 'unknown';
        let age = Infinity;
        if (t.lastCheckedISO) {
          status = getFreshnessStatus(t.lastCheckedISO, cfg.staleAfterMin);
          age = ageMinutes(t.lastCheckedISO);
        }
        return { id: t.id, title: t.title, urgency, lastCheckedISO: t.lastCheckedISO, status, ageMin: age };
      });
      const order: Record<UrgencyClass, number> = { realtime: 0, breaking: 1, active: 2, regular: 3, background: 4 };
      return arr.sort((a, b) => (order[a.urgency] - order[b.urgency]) || (b.ageMin - a.ageMin));
    }, []);

  NEW:
    const liveTopics = useLiveDataStore((s) => s.topics);
    const rows = useMemo(() => buildFreshnessRows(liveTopics, Date.now()), [liveTopics]);
  ```
  Edit 6d — update the two helper signatures (current lines 56 and 63):
  ```
  OLD:  const statusColor = (s: Row['status']) => {
  NEW:  const statusColor = (s: FreshnessRow['status']) => {
  ```
  ```
  OLD:  const statusLabel = (s: Row['status']) => {
  NEW:  const statusLabel = (s: FreshnessRow['status']) => {
  ```
  Edit 6e — insert an empty-state early-return immediately before the main `return (` (current line 70):
  ```
  OLD:
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <ScreenHeader title="Daten-Frische" subtitle="Wie aktuell ist welches Thema — und wann ist der nächste Check fällig" />

  NEW:
    if (rows.length === 0) {
      return (
        <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <ScreenHeader title="Daten-Frische" subtitle="Wie aktuell ist welches Thema — und wann ist der nächste Check fällig" />
            <EmptyState
              illustration="offline"
              title="Noch keine Frische-Daten"
              body="Sobald das Backend Themen liefert, siehst du hier für jedes Thema die Aktualitätsklasse und wann der nächste Check fällig ist."
            />
          </ScrollView>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <ScreenHeader title="Daten-Frische" subtitle="Wie aktuell ist welches Thema — und wann ist der nächste Check fällig" />
  ```
  Manual verification (no automated test — RN view). Reach the screen by tapping the small live pill in the overview header (`LiveIndicator`, which routes to `/frische`), or open `http://localhost:8081/frische` directly.
  - Demo mode — start with no backend env: `npx expo start --web`. Open `/frische`. EXPECT: the header plus a single `EmptyState` block ("Noch keine Frische-Daten", offline illustration). You must NOT see a stats box reading `0 / 0 / 0` or any empty "NACH KLASSE GRUPPIERT" groups.
  - Live mode — start the backend, then (PowerShell) `$env:EXPO_PUBLIC_API_BASE_URL="http://localhost:3030"; npx expo start --web`  (bash: `EXPO_PUBLIC_API_BASE_URL=http://localhost:3030 npx expo start --web`). Open `/frische`. EXPECT: a stats box with non-zero counts, and at least one urgency group (Echtzeit/Akut/Aktiv/Regulär/Hintergrund) listing real backend topic titles, each row reading "geprüft vor … · <status> · nächster Check …". Tapping a row navigates to `/topic/<id>`.
  Commit:
  ```
  git add app/frische.tsx
  git commit -m "A6: wire Frische screen to live topics store with honest empty state"
  ```

- [ ] **Step 7: Fix the dead Fraktion link and dead position/vote arrows in `app/politician/[id].tsx`, then verify.**
  Apply these six edits (all `old` strings are verbatim from the current file).
  Edit 7a — swap the two emptied-map imports (current lines 8-10) for the live sources:
  ```
  OLD:
  import { politicians } from '@/data/politicians';
  import { topics } from '@/data/topics';
  import { actors } from '@/data/actors';

  NEW:
  import { politicians } from '@/data/politicians';
  import { useLiveActors } from '@/hooks/useLiveActors';
  import { useLiveDataStore } from '@/store/liveDataStore';
  import { resolvePartyActorId } from '@/data/crossLinks';
  ```
  Edit 7b — add the two live hooks right after `const router = useRouter();` (current lines 27-29):
  ```
  OLD:
    const router = useRouter();

    const p = politicians[id || ''];

  NEW:
    const router = useRouter();
    const { actors: liveActors } = useLiveActors();
    const liveTopicsMap = useLiveDataStore((s) => s.topics);

    const p = politicians[id || ''];
  ```
  Edit 7c — compute the resolved party actor id just before the main `return (` (current lines 90-97, after `voteColor`, where `p` is guaranteed defined):
  ```
  OLD:
    const voteColor = (o: string) => {
      if (o === 'ja') return colors.teal600;
      if (o === 'nein') return colors.coral600;
      if (o === 'enthaltung') return colors.amber600;
      return colors.textTertiary;
    };

    return (

  NEW:
    const voteColor = (o: string) => {
      if (o === 'ja') return colors.teal600;
      if (o === 'nein') return colors.coral600;
      if (o === 'enthaltung') return colors.amber600;
      return colors.textTertiary;
    };

    const partyActorId = p.partyId ? resolvePartyActorId(p.partyId, liveActors) : undefined;

    return (
  ```
  Edit 7d — hide the Fraktion link when it cannot be resolved, and point it at the live actor id (current lines 115-119):
  ```
  OLD:
              {p.partyId ? (
                <Pressable onPress={() => router.push(`/actor/${p.partyId}`)} hitSlop={6}>
                  <Text style={[styles.partyLink, { color: colors.textInfo }]}>Fraktion: {p.partyLabel} ›</Text>
                </Pressable>
              ) : null}

  NEW:
              {p.partyId && partyActorId ? (
                <Pressable onPress={() => router.push(`/actor/${partyActorId}`)} hitSlop={6}>
                  <Text style={[styles.partyLink, { color: colors.textInfo }]}>Fraktion: {p.partyLabel} ›</Text>
                </Pressable>
              ) : null}
  ```
  Edit 7e — resolve position links against the live store and drop the "›" when unresolved (current lines 146-167):
  ```
  OLD:
              {p.positions.map((pos, i) => (
                <Pressable
                  key={i}
                  onPress={() => topics[pos.topicId] && router.push(`/topic/${pos.topicId}`)}
                  style={({ pressed }) => [
                    styles.posCard,
                    {
                      backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
                      borderColor: colors.borderTertiary,
                    },
                  ]}
                >
                  <View style={styles.posHead}>
                    <Text style={[styles.posTopic, { color: colors.textPrimary }]}>{pos.topicTitle} ›</Text>
                    <PositionBadge stance={pos.stance} />
                  </View>
                  <Text style={[styles.posText, { color: colors.textSecondary }]}>{pos.position}</Text>
                  {pos.evolution ? (
                    <Text style={[styles.posEvol, { color: colors.textTertiary }]}>Entwicklung: {pos.evolution}</Text>
                  ) : null}
                </Pressable>
              ))}

  NEW:
              {p.positions.map((pos, i) => {
                const linked = !!liveTopicsMap[pos.topicId];
                return (
                  <Pressable
                    key={i}
                    onPress={() => linked && router.push(`/topic/${pos.topicId}`)}
                    disabled={!linked}
                    style={({ pressed }) => [
                      styles.posCard,
                      {
                        backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
                        borderColor: colors.borderTertiary,
                      },
                    ]}
                  >
                    <View style={styles.posHead}>
                      <Text style={[styles.posTopic, { color: colors.textPrimary }]}>{pos.topicTitle}{linked ? ' ›' : ''}</Text>
                      <PositionBadge stance={pos.stance} />
                    </View>
                    <Text style={[styles.posText, { color: colors.textSecondary }]}>{pos.position}</Text>
                    {pos.evolution ? (
                      <Text style={[styles.posEvol, { color: colors.textTertiary }]}>Entwicklung: {pos.evolution}</Text>
                    ) : null}
                  </Pressable>
                );
              })}
  ```
  Edit 7f — resolve the vote-row guard against the live store (current lines 190-191):
  ```
  OLD:
                    onPress={() => v.topicId && topics[v.topicId] && router.push(`/topic/${v.topicId}`)}
                    disabled={!v.topicId || !topics[v.topicId || '']}

  NEW:
                    onPress={() => v.topicId && liveTopicsMap[v.topicId] && router.push(`/topic/${v.topicId}`)}
                    disabled={!v.topicId || !liveTopicsMap[v.topicId || '']}
  ```
  Manual verification (RN view). Open a static (demo) politician directly: `http://localhost:8081/politician/lena-vogt`.
  - Demo mode (`npx expo start --web`, no env): EXPECT no "Fraktion: SPD ›" line under the name (no live actor exists, so the link is hidden), and every "POSITIONEN ZU AKTUELLEN VORHABEN" card shows its title WITHOUT a trailing "›" and does not react to taps. There must be no visible "›" that leads nowhere.
  - Live mode (backend running, `EXPO_PUBLIC_API_BASE_URL` set): open the same URL. EXPECT "Fraktion: SPD ›" now appears (once actors finish loading); tapping it navigates to the live actor profile at `/actor/partei-spd`.
  Commit:
  ```
  git add "app/politician/[id].tsx"
  git commit -m "A6: resolve politician Fraktion/topic links against live store, hide dead ones"
  ```

- [ ] **Step 8: Remove the unreachable static-actor branch + orphaned imports in `app/actor/[id].tsx`, then verify.**
  Because `actors` is now an empty map, `const a = actors[id]` is always `undefined`, so the entire `if (!a) { … full static render … }` body (current lines 103-227) is dead, along with the imports it needed. Replace the whole file with the content below (the `styles` block is kept verbatim from the current file — leaving a few now-unused style keys is harmless and avoids touching still-shared keys).
  ```tsx
  import React, { useMemo } from 'react';
  import { View, Text, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
  import { SafeAreaView } from 'react-native-safe-area-context';
  import { useLocalSearchParams, useRouter } from 'expo-router';
  import { useTheme } from '@/theme/useTheme';
  import { Icon } from '@/components/Icon';
  import { Avatar } from '@/components/Avatar';
  import { useLiveActors } from '@/hooks/useLiveActors';

  export default function ActorProfileScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { colors } = useTheme();
    const router = useRouter();

    const { actors: liveList, loading: liveLoading } = useLiveActors();
    const liveActor = useMemo(() => liveList.find((x) => x.id === id), [liveList, id]);

    if (liveActor) {
      // Live-Akteur aus Backend rendern (Parteien, Ministerien, Institutionen)
      return (
        <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
              <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
                <Icon name="back" color={colors.textSecondary} size={18} />
                <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
              </Pressable>
            </View>
            <View style={styles.hero}>
              <Avatar initials={liveActor.initials} tint={liveActor.tint as any} size={64} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>{liveActor.name}</Text>
                <Text style={[styles.role, { color: colors.textTertiary }]}>{liveActor.role}</Text>
              </View>
            </View>

            <Text style={[styles.desc, { color: colors.textSecondary, marginTop: 16 }]}>
              {liveActor.description}
            </Text>

            {liveActor.stats?.length > 0 ? (
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
                {liveActor.stats.map((s, i) => (
                  <View key={i} style={{ paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderTertiary, minWidth: 100 }}>
                    <Text style={{ fontSize: 16, fontWeight: '500', color: colors.textPrimary }}>{s.v}</Text>
                    <Text style={{ fontSize: 10.5, letterSpacing: 0.3, color: colors.textTertiary, marginTop: 2 }}>{s.l}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {liveActor.source?.url ? (
              <Pressable
                onPress={() => Linking.openURL(liveActor.source.url!).catch(() => {})}
                style={{ marginTop: 22, padding: 12, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderTertiary }}
              >
                <Text style={{ fontSize: 11, letterSpacing: 0.4, color: colors.textTertiary, marginBottom: 4 }}>QUELLE</Text>
                <Text style={{ fontSize: 13, color: colors.textInfo }}>{liveActor.source.name}</Text>
                <Text style={{ fontSize: 11, color: colors.textTertiary, marginTop: 2 }}>{liveActor.source.url}</Text>
              </Pressable>
            ) : null}

            <Text style={{ fontSize: 11, lineHeight: 16, fontStyle: 'italic', color: colors.textTertiary, marginTop: 22 }}>
              Profil aggregiert aus offiziellen Tier-1-Quellen — Mandate über abgeordnetenwatch.de, Aktivität über Pressemitteilungen.
            </Text>
          </ScrollView>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
              <Icon name="back" color={colors.textSecondary} size={18} />
              <Text style={[styles.backText, { color: colors.textSecondary }]}>Zurück</Text>
            </Pressable>
          </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{id}</Text>
          <Text style={[styles.role, { color: colors.textTertiary }]}>
            {liveLoading ? 'Profil wird geladen …' : 'Profil noch nicht aggregiert'}
          </Text>
          <Text style={[styles.desc, { color: colors.textSecondary, marginTop: 16 }]}>
            Für diesen Akteur liegen noch keine strukturierten Daten vor. Sobald Quellen erfasst sind,
            erscheint hier ein vollständiges Profil mit aktiven Themen, Stellungnahmen und Aktivitätsverlauf.
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const styles = StyleSheet.create({
    safe: { flex: 1 },
    scroll: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 32 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
    backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    backText: { fontSize: 14 },
    followBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 18,
      borderWidth: StyleSheet.hairlineWidth,
    },
    followText: { fontSize: 12, fontWeight: '500' },
    hero: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 8 },
    title: { fontSize: 24, fontWeight: '500', letterSpacing: -0.5, lineHeight: 28, marginBottom: 3 },
    role: { fontSize: 12, letterSpacing: 0.2 },
    desc: { fontSize: 14, lineHeight: 21, marginTop: 18 },
    statsRow: { flexDirection: 'row', gap: 8, marginTop: 18 },
    stat: { flex: 1, padding: 12, borderRadius: 10 },
    statV: { fontSize: 18, fontWeight: '500', letterSpacing: -0.4, lineHeight: 22 },
    statL: { fontSize: 11, marginTop: 4 },
    sectionTag: { fontSize: 11, fontWeight: '500', marginTop: 26, marginBottom: 10, letterSpacing: 0.4 },
    topicRow: { paddingVertical: 12, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: 6 },
    topicTitle: { fontSize: 13, fontWeight: '500', marginBottom: 4 },
    topicStatus: { fontSize: 12, lineHeight: 17 },
    stmtRow: { paddingVertical: 12 },
    stmtMeta: { fontSize: 11, marginBottom: 6, letterSpacing: 0.4 },
    stmtQuote: { fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 14, lineHeight: 20 },
  });
  ```
  Manual verification (RN view).
  - Live mode (backend running, env set): from the overview, switch to the "Akteure" tab and tap a party card (e.g. SPD) → routes to `/actor/partei-spd`. EXPECT the live profile: name, role ("Bundestagsfraktion · N Mandate"), description, stat tiles, and a "QUELLE" link. Confirm there is NO "Folgen" button, NO "AKTIVITÄT · LETZTE 7 TAGE" chart, and NO "POSITION IM ZEITVERLAUF" chart (those lived only in the removed static branch). The screen renders without a red error box.
  - Open a non-existent actor: `http://localhost:8081/actor/does-not-exist`. EXPECT the fallback text "Profil noch nicht aggregiert" (after a brief "Profil wird geladen …"), no crash.
  Commit:
  ```
  git add "app/actor/[id].tsx"
  git commit -m "A6: delete unreachable static-actor branch and orphaned imports in actor screen"
  ```

- [ ] **Step 9: Resolve the "verbundene Vorhaben" links in `app/diskurs/[id].tsx` against the live store and hide the section when empty, then verify.**
  Apply these three edits (all `old` strings verbatim). Note: `politicians` (still a populated map) stays and is untouched — only `topics` (emptied) is replaced.
  Edit 9a — swap the emptied `topics` import for the live store (current lines 12-14):
  ```
  OLD:
  import { topics } from '@/data/topics';
  import { politicians } from '@/data/politicians';
  import { useLiveDiskurs } from '@/hooks/useLiveDiskurse';

  NEW:
  import { politicians } from '@/data/politicians';
  import { useLiveDiskurs } from '@/hooks/useLiveDiskurse';
  import { useLiveDataStore } from '@/store/liveDataStore';
  ```
  Edit 9b — add the live-topics hook right after `const router = useRouter();` (current lines 24-28):
  ```
  OLD:
    const { id } = useLocalSearchParams<{ id: string }>();
    const { colors } = useTheme();
    const router = useRouter();

    const d = diskurse[id || ''];

  NEW:
    const { id } = useLocalSearchParams<{ id: string }>();
    const { colors } = useTheme();
    const router = useRouter();
    const liveTopicsMap = useLiveDataStore((s) => s.topics);

    const d = diskurse[id || ''];
  ```
  Edit 9c — replace the "VERBUNDENE FORMALE VORHABEN" block (current lines 378-407) so the section header only renders when at least one topic resolves:
  ```
  OLD:
          {d.verbundeneTopics && d.verbundeneTopics.length > 0 ? (
            <>
              <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>VERBUNDENE FORMALE VORHABEN</Text>
              <View style={styles.topicLinks}>
                {d.verbundeneTopics.map((tid) => {
                  const t = topics[tid];
                  if (!t) return null;
                  return (
                    <Pressable
                      key={tid}
                      onPress={() => router.push(`/topic/${tid}`)}
                      style={({ pressed }) => [
                        styles.topicLinkCard,
                        {
                          backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
                          borderColor: colors.borderTertiary,
                        },
                      ]}
                    >
                      <Text style={[styles.topicLinkJuris, { color: colors.textTertiary }]}>{t.juris}</Text>
                      <Text style={[styles.topicLinkTitle, { color: colors.textPrimary }]}>{t.title} ›</Text>
                      <Text style={[styles.topicLinkStatus, { color: colors.textSecondary }]} numberOfLines={2}>
                        {t.statusSentence.split('.')[0]}.
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : null}

  NEW:
          {(() => {
            const linkedIds = (d.verbundeneTopics || []).filter((tid) => liveTopicsMap[tid]);
            if (linkedIds.length === 0) return null;
            return (
              <>
                <Text style={[styles.sectionTag, { color: colors.textTertiary }]}>VERBUNDENE FORMALE VORHABEN</Text>
                <View style={styles.topicLinks}>
                  {linkedIds.map((tid) => {
                    const t = liveTopicsMap[tid];
                    return (
                      <Pressable
                        key={tid}
                        onPress={() => router.push(`/topic/${tid}`)}
                        style={({ pressed }) => [
                          styles.topicLinkCard,
                          {
                            backgroundColor: pressed ? colors.bgSecondary : colors.bgPrimary,
                            borderColor: colors.borderTertiary,
                          },
                        ]}
                      >
                        <Text style={[styles.topicLinkJuris, { color: colors.textTertiary }]}>{t.juris}</Text>
                        <Text style={[styles.topicLinkTitle, { color: colors.textPrimary }]}>{t.title} ›</Text>
                        <Text style={[styles.topicLinkStatus, { color: colors.textSecondary }]} numberOfLines={2}>
                          {t.statusSentence.split('.')[0]}.
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            );
          })()}
  ```
  Manual verification (RN view). Open a static (demo) diskurs that declares `verbundeneTopics`: `http://localhost:8081/diskurs/leistungsgesellschaft` (its `verbundeneTopics` is `['buergergeld']`).
  - Demo mode (`npx expo start --web`, no env): scroll through the diskurs. EXPECT that the "VERBUNDENE FORMALE VORHABEN" heading is completely absent (previously it rendered a heading with zero cards under it). The "SCHLÜSSELFIGUREN" list is unaffected — person rows still show a "›" only for names that resolve via the static `politicians` map.
  - No crash / red box while scrolling the whole screen.
  Commit:
  ```
  git add "app/diskurs/[id].tsx"
  git commit -m "A6: resolve diskurs verbundeneTopics via live store, hide empty section"
  ```

- [ ] **Step 10: Delete the dead `heuteAktiv` memo and the orphaned `HeuteAktivPin` import in `app/(tabs)/index.tsx`, then verify.**
  `heuteAktiv` (current lines 65-68) reads `Object.values(topics)` from the emptied static map, is never rendered anywhere in the file, and `HeuteAktivPin` (current line 21) is imported but never used. Remove both.
  Edit 10a — remove the import line (current line 21), i.e. delete exactly:
  ```
  import { HeuteAktivPin } from '@/components/HeuteAktivPin';
  ```
  Edit 10b — remove the dead memo (current lines 65-68), i.e. delete exactly:
  ```
    const heuteAktiv = useMemo(
      () => Object.values(topics).filter((t: Topic) => t.activity === 'active').slice(0, 5).map((t) => t.id),
      []
    );
  ```
  (Leave the `topics` import and the `Topic` type import in place — both are still used by `getTopic` and the `counts` memo further down.)
  Manual verification (RN view). Start the app in either mode: `npx expo start --web`. EXPECT the overview screen loads cleanly with no red error box and no console reference error; the "Themen"/"Akteure" toggle still switches views. This is a dead-code removal, so there must be NO visible change to the overview.
  Commit:
  ```
  git add "app/(tabs)/index.tsx"
  git commit -m "A6: remove dead heuteAktiv memo and orphaned HeuteAktivPin import from overview"
  ```
