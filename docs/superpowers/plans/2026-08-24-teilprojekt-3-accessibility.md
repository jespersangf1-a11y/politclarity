# Teilprojekt 3 — Accessibility-Pass — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A systematic-but-targeted accessibility pass — reduce-motion support, AA contrast for `textTertiary`, shared a11y controls (`SelectableChip`/`FollowButton`), an a11y-props sweep, non-visual-meaning fixes, and targeted Dynamic-Type guards.

**Architecture:** Expo Router + React Native. A pure `contrastRatio` util is the unit-testable core; a `useReducedMotion` hook (RN `AccessibilityInfo`) gates the 4 pulse loops; two new `src/components/ui/` primitives centralize chip/follow a11y (reusing T2 tokens/haptics); the rest is `accessibility*` props + `maxFontSizeMultiplier` on existing components. RN a11y behavior is verified by `tsc` + review + a screen-reader/device checklist.

**Tech Stack:** React 19, RN 0.81, Expo SDK 54. No new deps (RN built-ins: `AccessibilityInfo`, `accessibility*` props, `maxFontSizeMultiplier`). Tests via `tsx --test` on the RN-free `contrastRatio` util.

**Spec:** `docs/superpowers/specs/2026-08-24-teilprojekt-3-accessibility-design.md`

## Global Constraints

- **No device render here** — RN a11y (VoiceOver/TalkBack), contrast, Dynamic Type are verified by the device checklist (Task 9). Automated verification = the `contrastRatio` unit test + `tsc` + lint.
- **Reduce-motion behavior:** when enabled, SKIP `loop.start()` and set a STATIC full opacity (no pulse, no fade) — not merely slower.
- **`textTertiary` targets:** light `#6d6c67`, dark `#94938a` — driven by the contrast test (≥ 4.5:1 on `bgPrimary` AND `bgCanvas` in both palettes). Tune only if the ratio function disagrees.
- **`SelectableChip` semantics:** `accessibilityRole="button"` + `accessibilityState={{ selected }}` (NOT `radio`).
- **New primitives** (`src/components/ui/SelectableChip.tsx`, `FollowButton.tsx`) draw sizes/radii from tokens (`@/theme/useTheme`) — NO raw numeric `fontSize`/`borderRadius` (the `src/components/ui/**` ESLint rule is `error`-level from T2).
- **Behavior unchanged:** `SelectableChip`/`FollowButton` replace hand-rolled controls; selection/toggle/persistence must stay identical.
- **`haptics`** (`@/utils/haptics`) exposes `light`/`medium`/`select`/`success`.
- **Runner:** root `npm test` runs `tsx --test "src/**/*.test.ts"`. Each task ends with `npx tsc --noEmit` (repo root) 0 errors, relevant tests green, `npm run lint` no NEW warnings on touched files, and a commit. Do NOT push.
- **Branch `teilprojekt-3-accessibility`, stacked on T2.** Reconcile every change against the ACTUAL current file (T2 moved detail-screen actions into `ScreenHeader.rightActions`; `FilterChips` and the theme radio group already expose `accessibilityState` — leave them).

---

### Task 0: `contrastRatio` util + `textTertiary` AA fix (P2)

**Files:**
- Create: `src/theme/contrast.ts`
- Create: `src/theme/contrast.test.ts`
- Modify: `src/theme/colors.ts` (`textTertiary` in both palettes)

**Interfaces:**
- Produces: `contrastRatio(fg: string, bg: string): number` (WCAG ratio for two `#rrggbb` hex colors).

- [ ] **Step 1: Write the failing test.** Create `src/theme/contrast.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrastRatio } from './contrast';
import { lightColors, darkColors } from './colors';

test('contrastRatio matches known references', () => {
  assert.equal(Math.round(contrastRatio('#000000', '#ffffff')), 21);
  assert.equal(Math.round(contrastRatio('#ffffff', '#ffffff')), 1);
});

test('textTertiary meets AA (4.5:1) on primary + canvas in both themes', () => {
  for (const c of [lightColors, darkColors]) {
    assert.ok(contrastRatio(c.textTertiary, c.bgPrimary) >= 4.5, `primary ${c.textTertiary}`);
    assert.ok(contrastRatio(c.textTertiary, c.bgCanvas) >= 4.5, `canvas ${c.textTertiary}`);
  }
});
```

- [ ] **Step 2: Run, expect FAIL** (`npx tsx --test src/theme/contrast.test.ts`) — `contrast` module missing.

- [ ] **Step 3: Implement `contrast.ts`.**

```ts
// WCAG 2.x relative-luminance contrast ratio for two #rrggbb hex colors.
function channel(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
export function contrastRatio(fg: string, bg: string): number {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}
```

- [ ] **Step 4: Fix `textTertiary`.** In `src/theme/colors.ts` set `lightColors.textTertiary` to `'#6d6c67'` and `darkColors.textTertiary` to `'#94938a'`.

- [ ] **Step 5: Run, expect PASS** (`npx tsx --test src/theme/contrast.test.ts`). If a `>= 4.5` assert fails, nudge the failing theme's `textTertiary` darker (light) / lighter (dark) until it passes; keep it as close to the original tone as the ratio allows. Then `npx tsc --noEmit` → 0 errors.

- [ ] **Step 6: Commit.**
```
git add src/theme/contrast.ts src/theme/contrast.test.ts src/theme/colors.ts
git commit -m "fix(a11y): AA-contrast textTertiary + contrastRatio util (tested)"
```

- [ ] **Device check (document):** small metadata + the 4 inactive tab labels are readable in light mode; not too heavy/dark.

---

### Task 1: `useReducedMotion` hook + gate the 4 pulse loops (P1)

**Files:**
- Create: `src/hooks/useReducedMotion.ts`
- Modify: `src/components/LiveIndicator.tsx`, `src/components/LiveBanner.tsx`, `src/components/Skeleton.tsx`, `src/components/FreshnessIndicator.tsx`

**Interfaces:**
- Produces: `useReducedMotion(): boolean`.

- [ ] **Step 1: Implement the hook.** Create `src/hooks/useReducedMotion.ts`:

```ts
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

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
```

- [ ] **Step 2: Gate each loop.** In each of the 4 components, call `const reduced = useReducedMotion();` and guard the loop: only `Animated.loop(...).start()` when `!reduced`; when `reduced`, set the animated `Animated.Value` to its full/static opacity (e.g. `opacity.setValue(1)`) so the dot/shimmer is visible but static. For `Skeleton`, when `reduced`, render the static tint (skip the shimmer translate/opacity animation). Read each file first and adapt to its exact `Animated` setup — do not guess the value names.

- [ ] **Step 3: Verify.** `npx tsc --noEmit` → 0 errors; `npm run lint` on the 5 files → no new warnings. (The hook uses RN APIs → not unit-testable via tsx; correctness is review + device.)

- [ ] **Step 4: Commit.**
```
git add src/hooks/useReducedMotion.ts src/components/LiveIndicator.tsx src/components/LiveBanner.tsx src/components/Skeleton.tsx src/components/FreshnessIndicator.tsx
git commit -m "feat(a11y): useReducedMotion hook; freeze the 4 pulse loops when enabled"
```

- [ ] **Device check:** with Reduce Motion ON, none of the 4 pulse (live dot, live banner dot, skeleton shimmer, urgency pulse) — dots stay visible, static.

---

### Task 2: `SelectableChip` primitive (P3)

**Files:**
- Create: `src/components/ui/SelectableChip.tsx`

**Interfaces:**
- Consumes: tokens, `useTheme`, `haptics`.
- Produces: `SelectableChip` props `{ label: string; selected: boolean; onPress: () => void }`.

- [ ] **Step 1: Implement.**

```tsx
import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';
import { haptics } from '@/utils/haptics';

interface Props { label: string; selected: boolean; onPress: () => void; }

export function SelectableChip({ label, selected, onPress }: Props) {
  const { colors } = useTheme();
  const handle = () => { haptics.select(); onPress(); };
  return (
    <Pressable
      onPress={handle}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      hitSlop={6}
      style={[
        styles.base,
        { backgroundColor: selected ? colors.textPrimary : colors.bgSecondary, borderColor: colors.borderTertiary },
      ]}
    >
      <Text style={[styles.label, { color: selected ? colors.bgPrimary : colors.textSecondary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.pill, borderWidth: StyleSheet.hairlineWidth, paddingVertical: spacing.xs, paddingHorizontal: spacing.md },
  label: { ...typography.smallMedium },
});
```

- [ ] **Step 2: Verify** (`tsc` 0; `npm run lint src/components/ui/SelectableChip.tsx` → 0 — the ui rule is `error`). **Step 3: Commit.**
```
git add src/components/ui/SelectableChip.tsx
git commit -m "feat(ui/a11y): SelectableChip (role=button + selected state + haptic)"
```

---

### Task 3: `FollowButton` primitive (P3)

**Files:**
- Create: `src/components/ui/FollowButton.tsx`

**Interfaces:**
- Consumes: tokens, `useTheme`, `haptics`, `Icon` (`@/components/Icon`).
- Produces: `FollowButton` props `{ following: boolean; onPress: () => void; entity: 'thema' | 'akteur' }`.

- [ ] **Step 1: Implement.** (Verify the `Icon` name for check/plus against `src/components/Icon.tsx`; use existing icon names — `check` and `plus` per the audit; adapt if different.)

```tsx
import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';
import { haptics } from '@/utils/haptics';
import { Icon } from '@/components/Icon';

interface Props { following: boolean; onPress: () => void; entity: 'thema' | 'akteur'; }

export function FollowButton({ following, onPress, entity }: Props) {
  const { colors } = useTheme();
  const handle = () => { haptics.medium(); onPress(); };
  const label = following ? `${entity === 'thema' ? 'Thema' : 'Akteur'} nicht mehr folgen` : `${entity === 'thema' ? 'Thema' : 'Akteur'} folgen`;
  return (
    <Pressable
      onPress={handle}
      accessibilityRole="button"
      accessibilityState={{ selected: following }}
      accessibilityLabel={label}
      style={[styles.base, { backgroundColor: following ? colors.bgSecondary : colors.textPrimary, borderColor: colors.borderTertiary }]}
    >
      <Icon name={following ? 'check' : 'plus'} size={15} color={following ? colors.textPrimary : colors.bgPrimary} />
      <Text style={[styles.label, { color: following ? colors.textPrimary : colors.bgPrimary }]}>{following ? 'Folge ich' : 'Folgen'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, borderRadius: radii.md, borderWidth: StyleSheet.hairlineWidth, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  label: { ...typography.smallMedium },
});
```

- [ ] **Step 2: Verify** (`tsc` 0; lint 0 on the file). **Step 3: Commit.**
```
git add src/components/ui/FollowButton.tsx
git commit -m "feat(ui/a11y): FollowButton (role=button + selected state + label + haptic)"
```

---

### Task 4: Wire `SelectableChip` into its 3 consumers (P3)

**Files:**
- Modify: `app/settings/notifications.tsx` (weekday + hour chips), `src/components/topic/CorrectionButton.tsx` (reason chips), `src/components/FocusSheet.tsx` (Themen/Quellen chips)

**Interfaces:** Consumes `SelectableChip` (Task 2).

- [ ] **Step 1: Replace the hand-rolled chips.** In each file, replace the local `Pressable`-based chip (color-only selected state) with `<SelectableChip label={…} selected={…} onPress={…} />`, keeping the exact selection state + toggle handler each already uses (weekday/hour index, reason value, focus thema/quelle toggle). Remove the now-dead local chip styles. Do NOT change the persistence/store logic — only the rendered control.

- [ ] **Step 2: Verify.** `npx tsc --noEmit` → 0; `npm run lint` on the 3 files → no new warnings; grep confirms the chips now render `SelectableChip`. Manually confirm selection state still toggles (read the code path).

- [ ] **Step 3: Commit.**
```
git add app/settings/notifications.tsx src/components/topic/CorrectionButton.tsx src/components/FocusSheet.tsx
git commit -m "refactor(a11y): use SelectableChip for notification/correction/focus chips"
```

- [ ] **Device check:** each chip announces label + selected/not-selected; selecting fires a haptic and updates state.

---

### Task 5: Wire `FollowButton` into topic + actor (P3)

**Files:**
- Modify: `app/topic/[id].tsx`, `app/actor/[id].tsx`

**Interfaces:** Consumes `FollowButton` (Task 3).

- [ ] **Step 1: Replace the follow toggles.** In `app/topic/[id].tsx` replace the hand-rolled Folgen/Folge-ich Pressable with `<FollowButton following={…} onPress={…} entity="thema" />` (reconcile: after T2 the header actions live in `ScreenHeader.rightActions` — put `FollowButton` where the follow control currently is, header or body, preserving the existing `useFollowStore` toggle). In `app/actor/[id].tsx` do the same with `entity="akteur"` (this also adds the previously-missing haptic on the actor follow). Remove the dead local follow styles.

- [ ] **Step 2: Verify.** `npx tsc --noEmit` → 0; `npm run lint` on both files → no new warnings; confirm the follow state still reads/writes the same store.

- [ ] **Step 3: Commit.**
```
git add app/topic/[id].tsx app/actor/[id].tsx
git commit -m "refactor(a11y): FollowButton on topic + actor (role/state/label/haptic, consistent)"
```

- [ ] **Device check:** follow toggle announces as a button with selected state + the right label; haptic fires on both topic and actor.

---

### Task 6: Props sweep — switches, inputs, list-rows, setting-rows (P3)

**Files:**
- Modify: `app/settings/notifications.tsx` (Switches), `app/suche.tsx` (search input + result rows), `src/components/topic/CorrectionButton.tsx` (textarea), `app/topic/[id].tsx` / `app/actor/[id].tsx` / `app/(tabs)/diskurs.tsx` (list-row/card Pressables), `app/(tabs)/profil.tsx` (`SettingRow`)

- [ ] **Step 1: Switches.** In `app/settings/notifications.tsx`, give each `<Switch>` an `accessibilityLabel` equal to its row title (so it announces a name, not a bare "switch, on/off").

- [ ] **Step 2: Inputs.** `app/suche.tsx` search `TextInput`: add `accessibilityLabel="Suche nach Themen und Akteuren"` + `accessibilityRole="search"`. `CorrectionButton` textarea: add `accessibilityLabel="Details zur Korrektur"`.

- [ ] **Step 3: List rows / cards.** Add `accessibilityRole="button"` (and a concise `accessibilityLabel` where the visible text is fragmentary) to the tappable rows/cards: `suche.tsx` ResultRow; `topic/[id].tsx` actor-position rows, source rows, related-topic cards; `actor/[id].tsx` active-topic rows; `diskurs.tsx` cluster/analysis cards. Where a trailing `›` glyph sits inside the announced `Text`, move it into a decorative `Icon`/separate `Text` so it isn't read as "greater-than".

- [ ] **Step 4: Setting rows.** In `app/(tabs)/profil.tsx` `SettingRow`, change `accessibilityLabel={title}` to `accessibilityLabel={`${title}${value ? ', ' + value : ''}`}` so the current value is announced.

- [ ] **Step 5: Verify.** `npx tsc --noEmit` → 0; `npm run lint` on touched files → no new warnings; grep the touched rows for `accessibilityRole="button"`.

- [ ] **Step 6: Commit.**
```
git add app/settings/notifications.tsx app/suche.tsx src/components/topic/CorrectionButton.tsx app/topic/[id].tsx app/actor/[id].tsx app/(tabs)/diskurs.tsx app/(tabs)/profil.tsx
git commit -m "a11y: label switches/inputs, mark rows as buttons, announce setting values"
```

- [ ] **Device check:** switches announce their setting; search field named; rows announced as buttons without "greater-than"; setting rows announce value.

---

### Task 7: Non-visual meaning (P4)

**Files:**
- Modify: `src/components/topic/SectionGroup.tsx`, `src/components/FreshnessIndicator.tsx` (SourceFreshness), `src/components/Icon.tsx`, `src/components/TrendArrow.tsx`

- [ ] **Step 1: SectionGroup label.** In `src/components/topic/SectionGroup.tsx`, the toggle's `accessibilityLabel` currently mixes state backwards (says "eingeklappt" when open). Change `accessibilityLabel` to just the section `title`; keep `accessibilityState={{ expanded: open }}` (already present) to carry the state. Optionally add `accessibilityHint="Zum Aus-/Einklappen doppeltippen"`.

- [ ] **Step 2: SourceFreshness status word.** In `src/components/FreshnessIndicator.tsx` `SourceFreshness`, the fresh/aging/stale status is conveyed only by the dot color. Append the status word to the text (e.g. `` `${base} · ${statusWord}` `` where `statusWord ∈ {frisch, alternd, veraltet}` matching the dot), OR add an `accessibilityLabel` to the colored dot describing the status. (SectionFreshness already includes the word — mirror it.)

- [ ] **Step 3: Decorative SVGs.** In `src/components/Icon.tsx` and `src/components/TrendArrow.tsx`, default the SVG to `importantForAccessibility="no-hide-descendants"` and `accessible={false}` so decorative icons don't add stray focus stops. Ensure this does NOT suppress icons whose parent `Pressable` supplies the label (it won't — the parent owns the a11y). If `Icon` is ever the sole meaning carrier, callers already pass a label on the parent.

- [ ] **Step 4: Verify.** `npx tsc --noEmit` → 0; `npm run lint` → no new warnings.

- [ ] **Step 5: Commit.**
```
git add src/components/topic/SectionGroup.tsx src/components/FreshnessIndicator.tsx src/components/Icon.tsx src/components/TrendArrow.tsx
git commit -m "a11y: fix SectionGroup label, add freshness status word, hide decorative SVGs"
```

- [ ] **Device check:** SectionGroup announces title + correct expanded state; source freshness status is spoken; icons don't add noise stops.

---

### Task 8: Targeted Dynamic-Type guards (P5)

**Files:**
- Modify: `src/components/Avatar.tsx`, `app/(tabs)/_layout.tsx` (tab bar), `src/components/ui/Badge.tsx`

- [ ] **Step 1: Avatar initials.** In `src/components/Avatar.tsx`, add `maxFontSizeMultiplier={1.3}` (or `allowFontScaling={false}` if the audit's fixed circle would still clip) to the initials `<Text>` so large system font can't overflow the fixed circle.

- [ ] **Step 2: Tab bar labels.** In `app/(tabs)/_layout.tsx`, set `tabBarLabelStyle`/`options` so the 10px tab labels don't clip at large Dynamic Type — add `maxFontSizeMultiplier` via `tabBarLabelStyle` if supported, or cap scaling on the label. Reconcile against the actual Tabs config.

- [ ] **Step 3: Badge.** In `src/components/ui/Badge.tsx`, add `maxFontSizeMultiplier={1.3}` to the badge `<Text>` (fixed-frame pill).

- [ ] **Step 4: Verify.** `npx tsc --noEmit` → 0; `npm run lint` → no new warnings.

- [ ] **Step 5: Commit.**
```
git add src/components/Avatar.tsx app/(tabs)/_layout.tsx src/components/ui/Badge.tsx
git commit -m "a11y: cap font scaling on fixed-frame avatar/badge/tab-bar to prevent clipping"
```

- [ ] **Device check:** at the largest system font, avatar initials and tab labels don't clip; body text still scales.

---

### Task 9: Final sweep + a11y device checklist

**Files:**
- Create: `docs/superpowers/plans/2026-08-24-teilprojekt-3-a11y-checklist.md`

- [ ] **Step 1: Full build + tests.** `npx tsc --noEmit` (root) → 0; `npm test` → all pass (incl. `contrast.test.ts`).

- [ ] **Step 2: Lint.** `npm run lint` → exit 0; confirm the new `ui/` primitives (`SelectableChip`/`FollowButton`) produce ZERO warnings (the `error`-level rule) and no touched file added new raw-token warnings.

- [ ] **Step 3: Write the checklist** consolidating every "Device check" above into `docs/superpowers/plans/2026-08-24-teilprojekt-3-a11y-checklist.md`: a VoiceOver/TalkBack walkthrough (chips/toggles/switches/inputs/rows announce name + state), a Reduce-Motion pass (no pulsing), a largest-Dynamic-Type pass (no clipping), and a light-mode contrast pass (metadata + tab labels readable). Note the honest scope (targeted, not a full Dynamic-Type audit).

- [ ] **Step 4: Commit.**
```
git add docs/superpowers/plans/2026-08-24-teilprojekt-3-a11y-checklist.md
git commit -m "docs: Teilprojekt 3 accessibility device checklist + DoD proof"
```
