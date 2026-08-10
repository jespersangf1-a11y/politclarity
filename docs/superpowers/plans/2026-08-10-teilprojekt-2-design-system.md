# Teilprojekt 2 — Design-System-Konsolidierung — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring the defined-but-unused design tokens into the code, add a small shared-primitive layer, fix the concrete dark-mode/theme bugs, migrate the most visible inconsistencies, and lint-gate against regression — without a blanket font-size rewrite.

**Architecture:** Expo Router + React Native. Tokens live in `src/theme/useTheme.ts` and colors in `src/theme/colors.ts`. A new `src/components/ui/` holds token-based primitives (`Button`, `Card`, `Badge`, `StatusBanner`, `BottomSheet`) plus a pure, RN-free `tone.ts` mapper (the unit-testable core). `ScreenHeader` is extended in place. Migration tasks route existing surfaces onto the tokens/primitives. ESLint (flat config) warns on raw numeric `fontSize`/`borderRadius`.

**Tech Stack:** React 19, React Native 0.81, Expo SDK 54, expo-router 6. New (dev only): `eslint` v9 (flat config), `typescript-eslint`, `eslint-plugin-unused-imports`. Tests via `tsx --test` on RN-free modules; visual result needs a device pass.

## Global Constraints

- **No blanket rewrite:** do NOT mass-convert the ~738 `fontSize` / ~274 `borderRadius` call sites. Only files touched by P2/P3/P4 get cleaned. Off-scale values elsewhere stay as-is for now.
- **Token location:** design tokens (`typography`/`spacing`/`radii`) stay exported from `src/theme/useTheme.ts`; colors from `src/theme/colors.ts`.
- **Primitives** (`src/components/ui/*`) draw every size/radius from tokens/theme — a primitive must contain NO raw numeric `fontSize`/`borderRadius`.
- **`ErrorBoundary` fix = functional child using `useTheme()`** (the class renders a small functional `ErrorFallback`).
- **ESLint rule severity = `warn` globally** (the ~738 legacy hits must not fail CI); migrated/new files must produce ZERO of these warnings.
- **RN-free test discipline:** unit tests import ONLY RN/Expo-free modules (`src/components/ui/tone.ts`, token objects) via relative paths, run with `tsx --test`. React-Native rendering is verified by the manual device checklist in each task, never by an RN-render test (no RN test infra).
- **Backward compatibility:** `ScreenHeader`'s existing callers (title/subtitle/onBack) must keep working unchanged; new props are optional.
- **Client test runner** (root `package.json`) already runs `tsx --test "src/**/*.test.ts"` (from Teilprojekt 1). Each task ends with `npx tsc --noEmit` (repo root) at 0 errors, relevant tests green, and a commit. Do NOT push.
- **This branch is `teilprojekt-2-design-system`, stacked on `teilprojekt-1-stabile-basis`.** Reconcile every migration against the ACTUAL current file (T1 already changed some: overview renders skeletons, `frische` uses `EmptyState`, the static-actor branch is gone).

---

### Task 0: ESLint harness + raw-token rule (warn) + lint script

**Files:**
- Create: `eslint.config.js` (flat config)
- Create: `src/theme/__fixtures__/lint-raw-token.tsx` (a fixture the rule must flag)
- Modify: `package.json` (add `lint` script + devDeps)
- Modify: `.gitignore` if needed (none expected)

**Interfaces:**
- Produces: `npm run lint` (runs `eslint .`), a flat config exporting the rule that warns on raw numeric `fontSize`/`borderRadius` literals, and `eslint-plugin-unused-imports` enabled as `warn`.

- [ ] **Step 1: Add devDeps + script.** In root `package.json` add to `devDependencies`: `"eslint": "^9.13.0"`, `"typescript-eslint": "^8.10.0"`, `"eslint-plugin-unused-imports": "^4.1.4"`. Add to `scripts`: `"lint": "eslint ."`.

- [ ] **Step 2: Install.** `npm install`. Expected: no errors (use `--legacy-peer-deps` only if an unrelated pre-existing peer conflict blocks it, as in T1).

- [ ] **Step 3: Write the flat config.** Create `eslint.config.js`:

```js
const tseslint = require('typescript-eslint');
const unusedImports = require('eslint-plugin-unused-imports');

module.exports = tseslint.config(
  {
    ignores: ['node_modules/**', 'backend/**', 'dist/**', '.expo/**', 'docs/**', 'scripts/**'],
  },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'unused-imports': unusedImports },
    rules: {
      // Design-system gate: no raw numeric fontSize/borderRadius — use theme tokens.
      'no-restricted-syntax': ['warn', {
        selector: "Property[key.name=/^(fontSize|borderRadius)$/] > Literal[raw=/^[0-9.]/]",
        message: 'Use theme tokens (typography.* / radii.*) from src/theme/useTheme instead of a raw fontSize/borderRadius value.',
      }],
      'unused-imports/no-unused-imports': 'warn',
      // keep the gate readable; do not fail CI on the huge legacy surface
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
);
```

- [ ] **Step 4: Write the fixture the rule must flag.** Create `src/theme/__fixtures__/lint-raw-token.tsx`:

```tsx
import { StyleSheet } from 'react-native';
// This file exists ONLY to prove the lint rule fires. It intentionally uses raw values.
export const bad = StyleSheet.create({
  a: { fontSize: 14, borderRadius: 10 },
});
```

- [ ] **Step 5: Run lint and confirm the rule fires on the fixture (and is a warning, not an error).** Run: `npm run lint`. Expected: output includes two `warning` lines for `src/theme/__fixtures__/lint-raw-token.tsx` referencing the token message (one for `fontSize`, one for `borderRadius`); exit code 0 (warnings don't fail). If the selector doesn't match, adjust the esquery selector until exactly these two warn — a Token member expression (e.g. `fontSize: typography.body.fontSize`) must NOT warn (it's a `MemberExpression`, not a `Literal`).

- [ ] **Step 6: Confirm a token reference does NOT warn.** Temporarily add to the fixture, above `bad`: `import { typography } from '../useTheme';` and `export const ok = { fontSize: typography.body.fontSize };`. Re-run `npm run lint`. The `ok` line must produce NO raw-token warning (it is a `MemberExpression`, not a `Literal`), while `bad` still warns twice. Then delete the `ok` line and its `typography` import, leaving only the `bad` fixture.

- [ ] **Step 7: Commit.**
```
git add eslint.config.js package.json package-lock.json src/theme/__fixtures__/lint-raw-token.tsx
git commit -m "chore(lint): eslint flat config + raw fontSize/borderRadius warn rule + unused-imports"
```

---

### Task 1: Complete the design tokens

**Files:**
- Modify: `src/theme/useTheme.ts` (extend `typography`/`radii`/`spacing`)
- Test: `src/theme/tokens.test.ts` (create)

**Interfaces:**
- Consumes: nothing.
- Produces (exact token keys later tasks use): `typography.screenTitle`, `typography.screenHeaderTitle`, `typography.eyebrow` (added); existing `typography.{display,hero,title,heading,body,bodyMedium,small,smallMedium,tiny,tinyMedium,serif,serifLarge,serifSmall}` retained; `radii.{sm,md,lg,xl,pill,card}`; `spacing.{xs,sm,md,lg,xl,xxl}`.

- [ ] **Step 1: Write the failing token-shape test.** Create `src/theme/tokens.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { typography, radii, spacing } from './useTheme';

test('screenTitle / screenHeaderTitle / eyebrow tokens exist with sane sizes', () => {
  assert.equal(typography.screenTitle.fontSize, 26);
  assert.equal(typography.screenHeaderTitle.fontSize, 17);
  assert.equal(typography.eyebrow.fontSize, 11);
});

test('radii has a card step and spacing is unchanged', () => {
  assert.equal(radii.card, 12);
  assert.equal(spacing.md, 12);
});
```

- [ ] **Step 2: Run it, expect FAIL.** `npx tsx --test src/theme/tokens.test.ts`. Expected: FAIL — `typography.screenTitle` is undefined.

- [ ] **Step 3: Extend the tokens.** In `src/theme/useTheme.ts`, add to the `typography` object (keep existing keys): `screenTitle: { fontSize: 26, fontWeight: '500' as const, letterSpacing: -0.55, lineHeight: 30 }`, `screenHeaderTitle: { fontSize: 17, fontWeight: '500' as const, letterSpacing: -0.3, lineHeight: 22 }`, `eyebrow: { fontSize: 11, fontWeight: '500' as const, letterSpacing: 0.4, lineHeight: 15 }`. Add to `radii`: `card: 12`. Leave `spacing` as-is.

- [ ] **Step 4: Run it, expect PASS.** `npx tsx --test src/theme/tokens.test.ts` → PASS. Then `npx tsc --noEmit` → 0 errors.

- [ ] **Step 5: Commit.**
```
git add src/theme/useTheme.ts src/theme/tokens.test.ts
git commit -m "feat(theme): add screenTitle/screenHeaderTitle/eyebrow typography + radii.card"
```

---

### Task 2: Semantic surface + live color tokens

**Files:**
- Modify: `src/theme/colors.ts` (extend `ColorScheme` + both palettes)
- Test: `src/theme/colors.test.ts` (create)

**Interfaces:**
- Produces: `ColorScheme` gains `bgWarn`, `bgError`, `bgSuccess`, `live` (all `string`), present in BOTH `lightColors` and `darkColors`.

- [ ] **Step 1: Failing test.** Create `src/theme/colors.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lightColors, darkColors } from './colors';

test('semantic surface + live tokens exist in both themes', () => {
  for (const c of [lightColors, darkColors]) {
    for (const k of ['bgWarn', 'bgError', 'bgSuccess', 'live'] as const) {
      assert.equal(typeof (c as any)[k], 'string');
      assert.ok((c as any)[k].length > 0);
    }
  }
});
```

- [ ] **Step 2: Run, expect FAIL** (`npx tsx --test src/theme/colors.test.ts`) — keys missing.

- [ ] **Step 3: Implement.** In `src/theme/colors.ts`: add to the `ColorScheme` interface `bgWarn: string; bgError: string; bgSuccess: string; live: string;`. In `lightColors` add `bgWarn: '#faeeda', bgError: '#faece7', bgSuccess: '#e1f5ee', live: '#c62828',` (surfaces mirror amber50/coral50/teal50; `live` is a strong red). In `darkColors` add `bgWarn: '#3d2c10', bgError: '#3a1f15', bgSuccess: '#143028', live: '#ef6d6d',`.

- [ ] **Step 4: Run, expect PASS**, then `npx tsc --noEmit` → 0 errors.

- [ ] **Step 5: Commit.**
```
git add src/theme/colors.ts src/theme/colors.test.ts
git commit -m "feat(theme): add bgWarn/bgError/bgSuccess/live semantic color tokens (light+dark)"
```

---

### Task 3: Pure tone mappers (`src/components/ui/tone.ts`)

**Files:**
- Create: `src/components/ui/tone.ts`
- Test: `src/components/ui/tone.test.ts`

**Interfaces:**
- Consumes: `ColorScheme` (from `src/theme/colors`), the new tokens from Task 2.
- Produces:
  - `type BannerTone = 'info' | 'warn' | 'error' | 'success'`
  - `bannerToneSurface(tone: BannerTone, c: ColorScheme): { bg: string; fg: string; border: string }`
  - `type BadgeTone = 'neutral' | 'info' | 'warn' | 'error' | 'success' | 'live'`
  - `badgeToneStyle(tone: BadgeTone, c: ColorScheme): { bg: string; fg: string }`

- [ ] **Step 1: Failing test.** Create `src/components/ui/tone.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bannerToneSurface, badgeToneStyle } from './tone';
import { lightColors } from '../../theme/colors';

test('bannerToneSurface: warn/error use amber/coral surfaces, NOT the blue info surface', () => {
  const warn = bannerToneSurface('warn', lightColors);
  const err = bannerToneSurface('error', lightColors);
  assert.equal(warn.bg, lightColors.bgWarn);
  assert.equal(warn.fg, lightColors.amber600);
  assert.equal(err.bg, lightColors.bgError);
  assert.notEqual(err.bg, lightColors.bgInfo); // the whole point
});

test('bannerToneSurface: info still blue, success teal', () => {
  assert.equal(bannerToneSurface('info', lightColors).bg, lightColors.bgInfo);
  assert.equal(bannerToneSurface('success', lightColors).bg, lightColors.bgSuccess);
});

test('badgeToneStyle: live uses the live token', () => {
  assert.equal(badgeToneStyle('live', lightColors).bg, lightColors.live);
});
```

- [ ] **Step 2: Run, expect FAIL** (`npx tsx --test src/components/ui/tone.test.ts`).

- [ ] **Step 3: Implement `tone.ts`.**

```ts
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
```

- [ ] **Step 4: Run, expect PASS**, then `npx tsc --noEmit` → 0 errors.

- [ ] **Step 5: Commit.**
```
git add src/components/ui/tone.ts src/components/ui/tone.test.ts
git commit -m "feat(ui): pure tone mappers for StatusBanner/Badge (unit-tested)"
```

---

### Task 4: `Button` primitive

**Files:**
- Create: `src/components/ui/Button.tsx`

**Interfaces:**
- Consumes: `typography`/`radii`/`spacing` (Task 1), `useTheme`, `haptics` (`src/utils/haptics`).
- Produces: `Button` with props `{ label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'ghost'; disabled?: boolean; haptic?: 'light' | 'medium' | 'select' | 'none'; accessibilityLabel?: string }`. Default `variant='primary'`, `haptic='light'`.

- [ ] **Step 1: Implement (no raw fontSize/borderRadius — tokens only).**

```tsx
import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';
import { haptics } from '@/utils/haptics';

type Variant = 'primary' | 'secondary' | 'ghost';
type Haptic = 'light' | 'medium' | 'select' | 'none';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  haptic?: Haptic;
  accessibilityLabel?: string;
}

export function Button({ label, onPress, variant = 'primary', disabled, haptic = 'light', accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const bg =
    variant === 'primary' ? colors.textPrimary :
    variant === 'secondary' ? colors.bgSecondary : 'transparent';
  const fg =
    variant === 'primary' ? colors.bgPrimary :
    variant === 'ghost' ? colors.textSecondary : colors.textPrimary;
  const handle = () => {
    if (haptic !== 'none') haptics[haptic]?.();
    onPress();
  };
  return (
    <Pressable
      onPress={handle}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        variant === 'ghost' && styles.ghost,
      ]}
    >
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.lg, paddingVertical: spacing.md, paddingHorizontal: spacing.xl, alignItems: 'center', justifyContent: 'center' },
  ghost: { paddingHorizontal: spacing.sm },
  label: { ...typography.bodyMedium },
});
```

Note: `haptics` must expose `light`/`medium`/`select` methods — verify against `src/utils/haptics.ts` and map names accordingly if they differ (reconcile, don't guess).

- [ ] **Step 2: Verify build + lint.** `npx tsc --noEmit` → 0 errors; `npm run lint src/components/ui/Button.tsx` → NO raw-token warnings for this file.

- [ ] **Step 3: Commit.**
```
git add src/components/ui/Button.tsx
git commit -m "feat(ui): Button primitive (variants + haptic, token-based)"
```

- [ ] **Manual device check (document, human runs):** primary/secondary/ghost render; pressed state dims; haptic fires; disabled is non-interactive and dimmed.

---

### Task 5: `Card` + `Badge` primitives

**Files:**
- Create: `src/components/ui/Card.tsx`, `src/components/ui/Badge.tsx`

**Interfaces:**
- Consumes: tokens, `useTheme`, `badgeToneStyle`/`BadgeTone` (Task 3).
- Produces: `Card` props `{ children: ReactNode; padded?: boolean; style?: StyleProp<ViewStyle> }`; `Badge` props `{ label: string; tone?: BadgeTone }` (default `neutral`).

- [ ] **Step 1: Implement `Card.tsx`.**

```tsx
import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { radii, spacing } from '@/theme/useTheme';

interface Props { children: React.ReactNode; padded?: boolean; style?: StyleProp<ViewStyle>; }

export function Card({ children, padded = true, style }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.base, { backgroundColor: colors.bgSecondary, borderColor: colors.borderTertiary }, padded && styles.padded, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.card, borderWidth: StyleSheet.hairlineWidth },
  padded: { padding: spacing.lg },
});
```

- [ ] **Step 2: Implement `Badge.tsx`.**

```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';
import { badgeToneStyle, BadgeTone } from './tone';

interface Props { label: string; tone?: BadgeTone; }

export function Badge({ label, tone = 'neutral' }: Props) {
  const { colors } = useTheme();
  const { bg, fg } = badgeToneStyle(tone, colors);
  return (
    <View style={[styles.base, { backgroundColor: bg }]}>
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.sm, paddingVertical: spacing.xs / 2, paddingHorizontal: spacing.sm, alignSelf: 'flex-start' },
  label: { ...typography.tinyMedium },
});
```

- [ ] **Step 3: Verify.** `npx tsc --noEmit` → 0 errors; `npm run lint` on both files → no raw-token warnings.

- [ ] **Step 4: Commit.**
```
git add src/components/ui/Card.tsx src/components/ui/Badge.tsx
git commit -m "feat(ui): Card + Badge primitives (token-based, tone-mapped)"
```

---

### Task 6: `StatusBanner` primitive

**Files:**
- Create: `src/components/ui/StatusBanner.tsx`

**Interfaces:**
- Consumes: `bannerToneSurface`/`BannerTone` (Task 3), tokens, `useTheme`.
- Produces: `StatusBanner` props `{ tone: BannerTone; title: string; body?: string }`.

- [ ] **Step 1: Implement.**

```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';
import { bannerToneSurface, BannerTone } from './tone';

interface Props { tone: BannerTone; title: string; body?: string; }

export function StatusBanner({ tone, title, body }: Props) {
  const { colors } = useTheme();
  const { bg, fg, border } = bannerToneSurface(tone, colors);
  return (
    <View
      accessibilityRole="alert"
      style={[styles.base, { backgroundColor: bg, borderColor: border }]}
    >
      <Text style={[styles.title, { color: fg }]}>{title}</Text>
      {body ? <Text style={[styles.body, { color: colors.textSecondary }]}>{body}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radii.md, borderWidth: StyleSheet.hairlineWidth, paddingVertical: spacing.md, paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  title: { ...typography.smallMedium },
  body: { ...typography.small, marginTop: spacing.xs / 2 },
});
```

- [ ] **Step 2: Verify** (`tsc` 0, lint clean on the file). **Step 3: Commit.**
```
git add src/components/ui/StatusBanner.tsx
git commit -m "feat(ui): StatusBanner primitive (correct per-tone surface, a11y alert)"
```

- [ ] **Manual device check:** all four tones show the CORRECT surface (warn=amber, error=coral, success=teal, info=blue), in light AND dark.

---

### Task 7: `BottomSheet` primitive

**Files:**
- Create: `src/components/ui/BottomSheet.tsx`

**Interfaces:**
- Consumes: tokens, `useTheme`, `react-native` `Modal`, `react-native-safe-area-context` `useSafeAreaInsets`.
- Produces: `BottomSheet` props `{ visible: boolean; onClose: () => void; children: ReactNode; title?: string }`. Owns scrim, drag handle, radius, safe-area padding, `accessibilityViewIsModal`, and an accessible dismiss.

- [ ] **Step 1: Implement.**

```tsx
import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/useTheme';
import { typography, radii, spacing } from '@/theme/useTheme';

interface Props { visible: boolean; onClose: () => void; children: React.ReactNode; title?: string; }

export function BottomSheet({ visible, onClose, children, title }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityRole="button" accessibilityLabel="Schließen" />
      <View
        accessibilityViewIsModal
        style={[styles.sheet, { backgroundColor: colors.bgPrimary, paddingBottom: insets.bottom + spacing.lg }]}
      >
        <View style={[styles.handle, { backgroundColor: colors.borderSecondary }]} />
        {title ? <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text> : null}
        {children}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, paddingTop: spacing.sm, paddingHorizontal: spacing.xl },
  handle: { width: 40, height: 4, borderRadius: radii.pill, alignSelf: 'center', marginBottom: spacing.md },
  title: { ...typography.title, marginBottom: spacing.md },
});
```

- [ ] **Step 2: Verify** (`tsc` 0, lint clean). **Step 3: Commit.**
```
git add src/components/ui/BottomSheet.tsx
git commit -m "feat(ui): BottomSheet primitive (scrim/handle/safe-area/a11y-modal)"
```

- [ ] **Manual device check:** open/close, scrim dismiss, handle, safe-area on a notched device, VoiceOver focus trapped to the sheet.

---

### Task 8: Extend `ScreenHeader` (right actions + back label)

**Files:**
- Modify: `src/components/ScreenHeader.tsx`

**Interfaces:**
- Consumes: `typography` (Task 1, `screenHeaderTitle`).
- Produces: `ScreenHeader` props gain optional `rightActions?: React.ReactNode` and `backLabel?: string`; existing `{title, subtitle, onBack}` unchanged.

- [ ] **Step 1: Modify.** Add `rightActions?: React.ReactNode; backLabel?: string;` to `Props`. When `backLabel` is set, render it as a `<Text>` next to the back icon (row). Replace the fixed-width `spacer` (`styles.spacer`) with: `rightActions ? <View style={styles.actions}>{rightActions}</View> : <View style={styles.spacer} />`. Change `styles.title` `fontSize: 17` line to spread the token: `title: { ...typography.screenHeaderTitle }` (import `typography`). Add `actions: { flexDirection: 'row', alignItems: 'center', gap: 10 }`. Keep the back `Icon` + `accessibilityLabel="Zurück"`.

- [ ] **Step 2: Verify backward compat + build.** `npx tsc --noEmit` → 0 errors (existing callers pass only title/subtitle/onBack — still valid). `npm run lint src/components/ScreenHeader.tsx` → no raw-token warning (title now uses the token).

- [ ] **Step 3: Commit.**
```
git add src/components/ScreenHeader.tsx
git commit -m "feat(ui): ScreenHeader supports rightActions + backLabel, uses screenHeaderTitle token"
```

---

### Task 9: `ErrorBoundary` theme-aware (dark-mode fix)

**Files:**
- Modify: `src/components/ErrorBoundary.tsx`

**Interfaces:**
- Consumes: `useTheme`, `Button` (Task 4).

- [ ] **Step 1: Extract a functional fallback + drop the `lightColors` import.** Replace the file so the class renders a functional `ErrorFallback` that calls `useTheme()`:

```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { typography, spacing } from '@/theme/useTheme';
import { Button } from './ui/Button';

function ErrorFallback({ onReset, message }: { onReset: () => void; message?: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: colors.bgPrimary }]}>
      <View style={styles.inner}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Etwas ist schiefgelaufen</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Ein unerwarteter Fehler ist aufgetreten. Versuche es erneut.
        </Text>
        {message ? <Text style={[styles.dev, { color: colors.textTertiary }]}>{message}</Text> : null}
        <Button label="Erneut versuchen" onPress={onReset} accessibilityLabel="Erneut versuchen" />
      </View>
    </View>
  );
}

interface State { hasError: boolean; error?: Error; }
interface Props { children: React.ReactNode; }

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(error: Error): State { return { hasError: true, error }; }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    if (__DEV__) { console.error('App-Fehler:', error, info); }
  }
  reset = () => this.setState({ hasError: false, error: undefined });
  render() {
    if (this.state.hasError) {
      return <ErrorFallback onReset={this.reset} message={__DEV__ ? this.state.error?.message : undefined} />;
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  inner: { maxWidth: 420 },
  title: { ...typography.title, marginBottom: spacing.md },
  body: { ...typography.body, marginBottom: spacing.lg },
  dev: { ...typography.small, marginBottom: spacing.lg, fontFamily: 'Courier' },
});
```

- [ ] **Step 2: Verify.** `npx tsc --noEmit` → 0 errors; grep the file for `lightColors` → NO match; `npm run lint` on it → no raw-token warnings.

- [ ] **Step 3: Commit.**
```
git add src/components/ErrorBoundary.tsx
git commit -m "fix(ui): ErrorBoundary fallback is theme-aware (no white flash in dark mode)"
```

- [ ] **Manual device check:** trigger a render error in dark mode → dark fallback, not white; button works.

---

### Task 10: Remaining P3 fixes (dividers, live token, settings border)

**Files:**
- Modify: `app/topic/[id].tsx` (~divider around the confidence/read-aloud row), `src/components/topic/DataGapsSection.tsx` (bottom border), `src/components/LiveBanner.tsx` (raw `#d22`), `src/components/FreshnessIndicator.tsx` (raw `#d22`), `app/(tabs)/profil.tsx` (settings-group container + dead `heuteBtn*` styles)

**Interfaces:** Consumes `colors.live` (Task 2), `colors.borderTertiary`.

- [ ] **Step 1: Dividers.** In `app/topic/[id].tsx` and `src/components/topic/DataGapsSection.tsx`, replace every `rgba(0,0,0,0.06)` used as a border color with `colors.borderTertiary`. Grep the whole `app/` + `src/` for `rgba(0,0,0,0.06)` and `rgba(0,0,0,0.0` to catch siblings; route each fixed border through `colors.borderTertiary` (or the nearest theme border). Do NOT touch `rgba(0,0,0,0.4)` scrims that are intentional overlays.

- [ ] **Step 2: Live token.** In `src/components/LiveBanner.tsx` and `src/components/FreshnessIndicator.tsx`, replace the hardcoded `#d22` live-dot color with `colors.live`.

- [ ] **Step 3: Settings container.** In `app/(tabs)/profil.tsx`, give `styles.list` a real container: `list: { borderRadius: radii.card, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' }` and keep passing `borderColor: colors.borderTertiary` at the call sites (now effective). Remove the dead `heuteBtn`, `heuteBtnText`, `heuteBtnSub` style keys (grep-confirm unused first).

- [ ] **Step 4: Verify.** `npx tsc --noEmit` → 0 errors; grep confirms no `#d22` and no `rgba(0,0,0,0.06)` borders remain in the touched files.

- [ ] **Step 5: Commit.**
```
git add app/topic/[id].tsx src/components/topic/DataGapsSection.tsx src/components/LiveBanner.tsx src/components/FreshnessIndicator.tsx app/(tabs)/profil.tsx
git commit -m "fix(theme): dark-mode dividers, live color token, real settings-group container"
```

- [ ] **Manual device check (dark mode):** confidence-row divider visible; live dot correct; settings groups have a visible outlined container.

---

### Task 11: P4 — unify `screenTitle` across tab/detail heroes

**Files:**
- Modify: `app/(tabs)/index.tsx`, `app/(tabs)/diskurs.tsx`, `app/(tabs)/profil.tsx`, `app/topic/[id].tsx`, `app/actor/[id].tsx`, `app/diskurs/[id].tsx`

**Interfaces:** Consumes `typography.screenTitle` (Task 1).

- [ ] **Step 1: Apply the token.** In each file, find the top-of-screen hero title `StyleSheet` entry (currently `fontSize` 26/28/22/24 with its own letterSpacing/lineHeight) and replace its size/letterSpacing/lineHeight with a spread of `typography.screenTitle` (import `typography` from `@/theme/useTheme`). Keep color/margins. Do this ONLY for the single main screen title per file (not every text). Reconcile against the CURRENT file (T1 may have moved things).

- [ ] **Step 2: Verify.** `npx tsc --noEmit` → 0 errors; `npm run lint` on the 6 files → the migrated title lines no longer warn.

- [ ] **Step 3: Commit.**
```
git add app/(tabs)/index.tsx app/(tabs)/diskurs.tsx app/(tabs)/profil.tsx app/topic/[id].tsx app/actor/[id].tsx app/diskurs/[id].tsx
git commit -m "refactor(ui): unify tab/detail hero titles on the screenTitle token"
```

- [ ] **Manual device check:** all tab + detail titles are the same size/weight.

---

### Task 12: P4 — unify loading (Skeleton) + EmptyState for detail not-found

**Files:**
- Modify: `app/(tabs)/diskurs.tsx`, `app/diskurs/[id].tsx`, `app/topic/[id].tsx`, `app/actor/[id].tsx` (reconcile against current — some already use EmptyState/Skeleton from T1)

**Interfaces:** Consumes `Skeleton`/`TileSkeleton` (`src/components/Skeleton`), `EmptyState` (`src/components/EmptyState`).

- [ ] **Step 1: Replace ad-hoc spinners with Skeleton.** In `app/(tabs)/diskurs.tsx` and `app/diskurs/[id].tsx`, replace the `ActivityIndicator` loading blocks with a `Skeleton`/`TileSkeleton` layout matching the content (a few skeleton cards for the list, a skeleton detail block for the detail). Import from `@/components/Skeleton`.

- [ ] **Step 2: Route detail not-found/empty through `EmptyState`.** In `app/topic/[id].tsx`, `app/actor/[id].tsx`, `app/diskurs/[id].tsx`, replace any bare `<Text>…nicht gefunden</Text>` fallback with `<EmptyState illustration="search" title="…" body="…" />` inside a `SafeAreaView` with a working back affordance (the extended `ScreenHeader` from Task 8 is available). Reconcile: if T1 already routed one of these through EmptyState, leave it.

- [ ] **Step 3: Verify.** `npx tsc --noEmit` → 0 errors; grep the touched files for `ActivityIndicator` → none remain; `npm run lint` clean on migrated lines.

- [ ] **Step 4: Commit.**
```
git add app/(tabs)/diskurs.tsx app/diskurs/[id].tsx app/topic/[id].tsx app/actor/[id].tsx
git commit -m "refactor(ui): unify loading on Skeleton and detail not-found on EmptyState"
```

- [ ] **Manual device check:** Diskurs tab/detail show skeletons while loading; a not-found topic/actor/diskurs shows an EmptyState with a working back button.

---

### Task 13: P4 — migrate banners → `StatusBanner`

**Files:**
- Modify: `src/components/BackendStatusBanner.tsx`, `src/components/FreshnessIndicator.tsx` (StaleWarning), `app/diskurs/[id].tsx` (warnBox)

**Interfaces:** Consumes `StatusBanner` (Task 6).

- [ ] **Step 1: Replace hand-rolled banners.** In each site, replace the hand-rolled `View`+`Text` banner (currently blue `bgInfo` surface with a coral/amber accent) with `<StatusBanner tone={…} title={…} body={…} />`, choosing the tone by meaning: offline/error → `error`, demo/stale → `warn`, success → `success`, neutral info → `info`. Remove the now-dead local banner styles. `BackendStatusBanner` keeps its own show/hide logic but renders `StatusBanner` internally.

- [ ] **Step 2: Verify.** `npx tsc --noEmit` → 0 errors; grep the touched files for `bgInfo` used with a coral/amber accent → none remain; `npm run lint` clean.

- [ ] **Step 3: Commit.**
```
git add src/components/BackendStatusBanner.tsx src/components/FreshnessIndicator.tsx app/diskurs/[id].tsx
git commit -m "refactor(ui): route status banners through StatusBanner (correct per-tone surface)"
```

- [ ] **Manual device check:** offline/demo/stale banners show the correct (non-blue) surface in light+dark.

---

### Task 14: P4 — migrate sheets → `BottomSheet` + detail headers → `ScreenHeader`

**Files:**
- Modify: `src/components/FocusSheet.tsx`, `src/components/MethodologyInfo.tsx`, `src/components/topic/CorrectionButton.tsx`, `src/components/topic/SourceTreeSheet.tsx`, `src/components/FreshnessIndicator.tsx` (UrgencyBadge sheet); `app/topic/[id].tsx`, `app/actor/[id].tsx`, `app/diskurs/[id].tsx` (detail headers)

**Interfaces:** Consumes `BottomSheet` (Task 7), extended `ScreenHeader` (Task 8).

- [ ] **Step 1: Sheets.** In each sheet component, replace the hand-rolled `Modal`+scrim+handle wrapper with `<BottomSheet visible={…} onClose={…} title={…}>{…inner content…}</BottomSheet>`, keeping the inner content. Remove the local scrim/handle/wrapper styles.

- [ ] **Step 2: Detail headers.** In `app/topic/[id].tsx`, `app/actor/[id].tsx`, `app/diskurs/[id].tsx`, replace the hand-rolled `‹ Zurück` + right-action header block with `<ScreenHeader title="" onBack={…} rightActions={<…share/actions…/>} />` (or pass a `backLabel` if the labeled back is wanted). Move the share/action Pressables into `rightActions`. Remove the duplicated header markup.

- [ ] **Step 3: Verify.** `npx tsc --noEmit` → 0 errors; `npm run lint` clean on migrated lines; grep confirms the hand-rolled `Modal` scrims are gone from the migrated sheets.

- [ ] **Step 4: Commit.**
```
git add src/components/FocusSheet.tsx src/components/MethodologyInfo.tsx src/components/topic/CorrectionButton.tsx src/components/topic/SourceTreeSheet.tsx src/components/FreshnessIndicator.tsx app/topic/[id].tsx app/actor/[id].tsx app/diskurs/[id].tsx
git commit -m "refactor(ui): sheets on BottomSheet, detail headers on ScreenHeader"
```

- [ ] **Manual device check:** every sheet opens/closes/dismisses with consistent scrim+handle+safe-area; detail back buttons + right actions are consistent across topic/actor/diskurs.

---

### Task 15: Final sweep — lint report + DoD verification

**Files:** none (verification + a short report)

- [ ] **Step 1: Full build + tests.** `npx tsc --noEmit` (repo root) → 0 errors; `npm test` → all pass (existing + new tokens/colors/tone tests).

- [ ] **Step 2: Lint gate proof.** `npm run lint` runs; confirm (a) the raw-token rule fires as `warn` on legacy files (non-zero warnings, exit 0), and (b) ZERO raw-token warnings in the files migrated by Tasks 4–14 (grep the lint output for `src/components/ui/`, the migrated screens). Remove the `src/theme/__fixtures__/lint-raw-token.tsx` fixture now that the rule is proven, OR keep it — decide and note.

- [ ] **Step 3: Token-adoption proof.** `grep -rE "typography\.|radii\.|spacing\." src app | wc -l` → greater than 0 (was 0 at the start).

- [ ] **Step 4: Write the manual device checklist** to `docs/superpowers/plans/2026-08-10-teilprojekt-2-device-checklist.md` consolidating every "Manual device check" from Tasks 4–14, for a human/agent with a running app.

- [ ] **Step 5: Commit.**
```
git add docs/superpowers/plans/2026-08-10-teilprojekt-2-device-checklist.md
git commit -m "docs: Teilprojekt 2 device-verification checklist + DoD proof"
```
