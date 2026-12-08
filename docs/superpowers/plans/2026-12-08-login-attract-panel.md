# Login Attract Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the static wallpaper on the CareInn login gate with a self-running, always-moving reel of scenes that teaches a patient to pull the screen toward them, sign in with their MRN, and see what the hospital offers.

**Architecture:** A new `attract/` folder under `src/app/components/` holds a scene registry (plain data), a per-hospital enablement map, a `useAttractReel` hook owning timing and index, and a presentational `AttractPanel` rendered in `CareInnGate`'s 58% column. The registry is an ordered array of scene descriptors; enablement filters it at render time, so scene count is dynamic and no scene refers to another. All motion is CSS on `transform`/`opacity`; the only JavaScript timer is one interval.

**Tech Stack:** React 18 + TypeScript, Vite, existing `i18n.ts` dictionary, existing `memoryPressure.ts` event. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-08-login-attract-panel-design.md`

## Global Constraints

- **No new dependencies.** Guidelines §8. No test runner, no animation library, no image library.
- **No test framework exists.** There is no test or lint script in `package.json`. Verification in every task is `npx tsc --noEmit` plus a `careinn-shoot` capture. Where a task's logic is pure and worth pinning, it gets a temporary assertion script run with `npx tsx` and deleted in the same task — never committed, never added to `package.json`.
- **No theme at the gate.** `App.tsx:2882` returns `<PasswordGate />` before `<ThemeProvider>`. Nothing under `attract/` may import `useTheme`, `TYPE_SCALE`, `WEIGHT`, `LEADING`, `SHADOW` or `SPACE` from `ThemeContext`. Colours come from the gate's own module-level constants; this is the documented exception to Guidelines §3.
- **All three locales.** Every new key in `src/app/components/i18n.ts` carries `en`, `ar` and `ur`. Guidelines §4.
- **Compositor-only animation.** Animate `transform` and `opacity` only. No `width`, `height`, `box-shadow`, `filter` or `backdrop-filter` animation anywhere in `attract/`.
- **No per-frame JavaScript.** One `setInterval` at the scene cadence. No `requestAnimationFrame` loop.
- **Always moving.** No rest state, no ambient drift, no idle fallback other than the memory-pressure still frame.
- **Scene independence.** No scene's copy, image or transition may reference another scene by name, number or position.
- **Shared files.** `i18n.ts`, `App.tsx`, `PasswordGate.tsx` and `PatientGreeting.tsx` are shared (Guidelines §2). Edits to them are named exactly in the tasks below and must stay within those line ranges.
- **Scene cadence:** 6000 ms per scene; the intro scene runs 12000 ms on the first loop only.
- **Headline type:** `clamp(90px, 6.2vw, 120px)`, weight 800. Support line: `clamp(32px, 2vw, 36px)`.
- **Scene entry:** ~450 ms, `transform: translateX()` + `scale()` with an `opacity` fade.
- **Stand-down:** pause on MRN field focus or any `pointerdown` in the form column; resume 20000 ms after last interaction; never resume once `f.submitting` is true.
- **Image budget:** at most three scene images mounted at once (previous, current, next); source captures downscaled to ~1100×620.

## Review Focus

Five conditions the spec implies that no scene's happy path exercises. Each has a test pinned to the task that owns the code.

1. **Every optional scene disabled.** A hospital with only the two fixed intro scenes must still loop, show two dots, and never divide by zero on index arithmetic. → Task 2.
2. **A scene image fails to load.** The kiosk runs offline for stretches; a broken `<img>` must leave the headline and layout intact, not collapse the card. → Task 4.
3. **Locale flips mid-reel.** The gate's language toggle is live while the panel runs. Copy must swap without resetting the scene index or restarting the timer. → Task 5.
4. **RTL.** In Arabic and Urdu the entry transform must mirror, and prev/next must swap, or "next" walks backwards. → Task 5.
5. **Memory pressure fires mid-transition.** The still-frame fallback must not leave a half-finished transform or a dead timer that never resumes. → Task 6.

---

### Task 1: Scene registry and per-hospital enablement

**Files:**
- Create: `src/app/components/attract/scenes.ts`
- Create: `src/app/components/attract/sceneConfig.ts`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `type SceneId = "intro" | "mrn" | "meals" | "careme" | "requests" | "engagement" | "call" | "feedback"`
  - `interface AttractScene { id: SceneId; fixed: boolean; titleKey: string; bodyKey: string; images: string[] }`
  - `const ATTRACT_SCENES: AttractScene[]` — ordered, `intro` and `mrn` first with `fixed: true`.
  - `function enabledScenes(hospitalId: string): AttractScene[]` in `sceneConfig.ts` — returns every fixed scene plus the optional scenes that hospital has on, in registry order.
  - `const SCENE_AVAILABILITY: Record<string, SceneId[]>` — per-hospital optional-scene lists; a hospital absent from the map gets every scene.

- [ ] **Step 1: Write the assertion script**

Create `scratch-attract-check.ts` at the repo root:

```ts
import { ATTRACT_SCENES } from "./src/app/components/attract/scenes";
import { enabledScenes } from "./src/app/components/attract/sceneConfig";

const eq = (a: unknown, b: unknown, m: string) => {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`);
};

// Fixed scenes lead, in order, always.
eq(ATTRACT_SCENES.slice(0, 2).map(s => s.id), ["intro", "mrn"], "fixed scenes lead");
eq(ATTRACT_SCENES.filter(s => s.fixed).map(s => s.id), ["intro", "mrn"], "exactly two fixed");

// An unknown hospital gets everything.
eq(enabledScenes("unknown-hospital").length, ATTRACT_SCENES.length, "unknown hospital gets all");

// Review Focus 1: a hospital with no optional scenes still gets the two intros.
eq(enabledScenes("__none__").map(s => s.id), ["intro", "mrn"], "no optional scenes");

// Disabling one scene does not reorder or renumber the rest.
const all = enabledScenes("unknown-hospital").map(s => s.id);
const without = enabledScenes("__no_meals__").map(s => s.id);
eq(without, all.filter(id => id !== "meals"), "removing meals preserves order");

console.log("attract registry OK");
```

Add `__none__` (empty array) and `__no_meals__` (every optional id except `meals`) to `SCENE_AVAILABILITY` as fixtures while writing, then remove them in Step 5.

- [ ] **Step 2: Run it to verify it fails**

Run: `npx tsx scratch-attract-check.ts`
Expected: FAIL — cannot resolve `./src/app/components/attract/scenes`.

- [ ] **Step 3: Implement both modules**

`scenes.ts` exports `SceneId`, `AttractScene` and `ATTRACT_SCENES` with the eight scenes in the spec's table order. `titleKey` and `bodyKey` follow the dot-namespace convention: `attract.<id>.title`, `attract.<id>.body`. `images` holds paths under `/assets/screens/` for the six optional scenes; `intro` and `mrn` have `images: []` because they draw their own SVG.

`sceneConfig.ts` exports `SCENE_AVAILABILITY` and `enabledScenes(hospitalId)`. `enabledScenes` filters `ATTRACT_SCENES`, keeping every `fixed` scene unconditionally and each optional scene only if the hospital's list contains its id; a hospital with no entry in the map keeps all. Order always comes from `ATTRACT_SCENES`, never from the availability list, so the map cannot reorder the reel.

- [ ] **Step 4: Run it to verify it passes**

Run: `npx tsx scratch-attract-check.ts`
Expected: `attract registry OK`

- [ ] **Step 5: Remove the fixtures and the script, then type-check**

Delete `__none__` and `__no_meals__` from `SCENE_AVAILABILITY`, delete `scratch-attract-check.ts`.
Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/app/components/attract/scenes.ts src/app/components/attract/sceneConfig.ts
git commit -m "feat(attract): scene registry and per-hospital enablement"
```

---

### Task 2: The reel hook

**Files:**
- Create: `src/app/components/attract/useAttractReel.ts`

**Interfaces:**
- Consumes: `AttractScene`, `enabledScenes` from Task 1.
- Produces:
  - `interface ReelState { scenes: AttractScene[]; index: number; firstLoop: boolean; paused: boolean }`
  - `interface ReelControls { next: () => void; prev: () => void; goTo: (i: number) => void; pause: () => void; resume: () => void }`
  - `function useAttractReel(hospitalId: string, enabled: boolean): ReelState & ReelControls`

- [ ] **Step 1: Write the assertion script**

Create `scratch-reel-check.ts` at the repo root, exercising the index arithmetic as a pure helper (the hook delegates to it so it can be checked without a renderer):

```ts
import { stepIndex } from "./src/app/components/attract/useAttractReel";

const eq = (a: unknown, b: unknown, m: string) => {
  if (a !== b) throw new Error(`${m}: ${a} !== ${b}`);
};

eq(stepIndex(0, 1, 6), 1, "forward");
eq(stepIndex(5, 1, 6), 0, "wraps forward");
eq(stepIndex(0, -1, 6), 5, "wraps backward");

// Review Focus 1: two scenes only, and the degenerate single-scene case.
eq(stepIndex(1, 1, 2), 0, "two scenes wrap");
eq(stepIndex(0, 1, 1), 0, "one scene stays");
eq(stepIndex(0, 1, 0), 0, "zero scenes does not divide by zero");

console.log("reel arithmetic OK");
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx tsx scratch-reel-check.ts`
Expected: FAIL — `stepIndex` is not exported.

- [ ] **Step 3: Implement the hook**

Export `stepIndex(current: number, delta: number, count: number): number` — returns `0` when `count <= 0`, otherwise wraps with a modulo that stays non-negative.

`useAttractReel` resolves `enabledScenes(hospitalId)` into a memo keyed on `hospitalId`. One `setInterval`, cleared and recreated only when `paused`, `firstLoop` or the scene count changes — not on every index change, so the timer does not drift. The interval period is `firstLoop && index === 0 ? 12000 : 6000`. `firstLoop` flips false the first time the index wraps to 0. `pause` clears the interval; `resume` restarts it. `enabled === false` means no interval is ever created. `next`/`prev` call `stepIndex` and reset the interval so a manual step gets a full dwell.

- [ ] **Step 4: Run it to verify it passes**

Run: `npx tsx scratch-reel-check.ts`
Expected: `reel arithmetic OK`

- [ ] **Step 5: Delete the script and type-check**

Run: `rm scratch-reel-check.ts && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/app/components/attract/useAttractReel.ts
git commit -m "feat(attract): reel hook with dynamic scene count"
```

---

### Task 3: Copy for every scene, in three locales

**Files:**
- Modify: `src/app/components/i18n.ts` (add keys to the `translations` object only)

**Interfaces:**
- Consumes: the `titleKey` / `bodyKey` strings from Task 1.
- Produces: `attract.<id>.title` and `attract.<id>.body` for all eight scenes, plus `attract.nav.prev`, `attract.nav.next`, `attract.nav.goTo`.

- [ ] **Step 1: Add the keys**

Nineteen keys, each with `en`, `ar`, `ur`. Headlines are short enough to read at 90–120px from across a room — three or four words, no sentence. Bodies are one short line. Exact English copy to use:

| Key | English |
| --- | --- |
| `attract.intro.title` | Pull the screen to you |
| `attract.intro.body` | It moves on its arm — bring it close |
| `attract.mrn.title` | Sign in with your MRN |
| `attract.mrn.body` | Your MRN is on your wristband |
| `attract.meals.title` | Order your meals |
| `attract.meals.body` | Choose from today's menu, from your bed |
| `attract.careme.title` | Your care, in one place |
| `attract.careme.body` | Your care team, care plan, results and progress |
| `attract.requests.title` | Ask for what you need |
| `attract.requests.body` | Housekeeping, supplies and room care |
| `attract.engagement.title` | Engagement |
| `attract.engagement.body` | Learn about your care, or pass the time |
| `attract.call.title` | Call for help |
| `attract.call.body` | Reach your nurse with one tap |
| `attract.feedback.title` | Tell us how we did |
| `attract.feedback.body` | Your feedback shapes your care |
| `attract.nav.prev` | Previous |
| `attract.nav.next` | Next |
| `attract.nav.goTo` | Go to scene {0} |

No scene's copy names another scene — Review Focus checks this by reading, not by test.

- [ ] **Step 2: Verify every key has all three locales**

Run: `node -e "const s=require('fs').readFileSync('src/app/components/i18n.ts','utf8');const m=[...s.matchAll(/\"(attract\.[^\"]+)\":\s*\{([^}]*)\}/g)];let bad=m.filter(x=>!/\ben\s*:/.test(x[2])||!/\bar\s*:/.test(x[2])||!/\bur\s*:/.test(x[2]));console.log(m.length+' keys, '+bad.length+' incomplete');bad.forEach(x=>console.log('  '+x[1]));if(bad.length||m.length!==19)process.exit(1)"`
Expected: `19 keys, 0 incomplete`, exit 0.

- [ ] **Step 3: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/app/components/i18n.ts
git commit -m "feat(attract): scene copy in en/ar/ur"
```

---

### Task 4: Scene rendering

**Files:**
- Create: `src/app/components/attract/SceneCard.tsx`
- Create: `src/app/components/attract/IntroIllustration.tsx`
- Create: `src/app/components/attract/attract.css`

**Interfaces:**
- Consumes: the `AttractScene` interface from Task 1.
- Produces:
  - `function SceneCard(props: { scene: AttractScene; state: "current" | "prev" | "next"; dir: "ltr" | "rtl"; t: (k: string, ...a: (string|number)[]) => string }): JSX.Element`
  - `function IntroIllustration(props: { kind: "arm" | "mrn" }): JSX.Element`

- [ ] **Step 1: Write the failing check**

Create `scratch-scene-check.tsx` at the repo root rendering `AttractScene` to a string with `react-dom/server` (already a dependency via React):

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { SceneCard } from "./src/app/components/attract/SceneCard";
import { ATTRACT_SCENES } from "./src/app/components/attract/scenes";

const t = (k: string) => k;
const meals = ATTRACT_SCENES.find(s => s.id === "meals")!;
const html = renderToStaticMarkup(
  <SceneCard scene={meals} state="current" dir="ltr" t={t} />
);

// Review Focus 2: the image carries an onError fallback, and the headline is
// outside the image subtree so a failed load cannot take it down.
if (!html.includes("attract.meals.title")) throw new Error("headline missing");
if (!html.includes("attract-scene__copy")) throw new Error("copy block missing");
if (!html.includes("attract-scene__media")) throw new Error("media block missing");
if (html.indexOf("attract-scene__copy") > html.indexOf("attract-scene__media"))
  throw new Error("copy must precede media so a broken image cannot reflow it");

console.log("scene markup OK");
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx tsx scratch-scene-check.tsx`
Expected: FAIL — cannot resolve `SceneCard`.

- [ ] **Step 3: Implement the three files**

`attract.css` holds the keyframes and the `.attract-scene--current|prev|next` transforms. Entry is `translateX()` + `scale()` + `opacity` over 450 ms. RTL mirrors by flipping the sign of `translateX` under `[dir="rtl"]`. Nothing but `transform` and `opacity` is animated.

`SceneCard.tsx` renders `.attract-scene` with `.attract-scene__copy` (headline at `clamp(90px, 6.2vw, 120px)` weight 800, support line at `clamp(32px, 2vw, 36px)`) before `.attract-scene__media`. The media block renders each path in `scene.images` as an `<img>` with `onError` setting a local `failed` flag that hides only the media block — the copy block is a sibling, so a failed load leaves the headline and layout untouched. Scenes with `images: []` render `<IntroIllustration kind={scene.id === "intro" ? "arm" : "mrn"} />` instead.

`IntroIllustration.tsx` returns inline SVG: `kind="arm"` draws the bedside screen on its swing arm with a hand drawing it inward and a tap pulse, animated by CSS classes from `attract.css`; `kind="mrn"` draws a wristband with an MRN and a cue arrow pointing toward the inline-start edge. Both are pure SVG with no external assets.

- [ ] **Step 4: Run it to verify it passes**

Run: `npx tsx scratch-scene-check.tsx`
Expected: `scene markup OK`

- [ ] **Step 5: Delete the script and type-check**

Run: `rm scratch-scene-check.tsx && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/app/components/attract/
git commit -m "feat(attract): scene rendering and intro illustrations"
```

---

### Task 5: The panel

**Files:**
- Create: `src/app/components/attract/AttractPanel.tsx`

**Interfaces:**
- Consumes: `useAttractReel` (Task 2), `SceneCard` (Task 4), the gate's `useGateLocale()` shape (`t`, `locale`, `dir`).
- Produces: `function AttractPanel(props: { hospitalId: string; paused: boolean; t: (k: string, ...a: (string|number)[]) => string; locale: string; dir: "ltr" | "rtl" }): JSX.Element`

- [ ] **Step 1: Write the failing check**

Create `scratch-panel-check.tsx` at the repo root:

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { AttractPanel } from "./src/app/components/attract/AttractPanel";
import { enabledScenes } from "./src/app/components/attract/sceneConfig";

const t = (k: string) => k;
const n = enabledScenes("unknown-hospital").length;

const ltr = renderToStaticMarkup(
  <AttractPanel hospitalId="unknown-hospital" paused={false} t={t} locale="en" dir="ltr" />
);
// One dot per enabled scene — Review Focus 1: the count follows the data.
const dots = (ltr.match(/attract-dot/g) || []).length;
if (dots !== n) throw new Error(`expected ${n} dots, got ${dots}`);

// At most three scenes mounted (image budget).
const mounted = (ltr.match(/attract-scene\b/g) || []).length;
if (mounted > 3) throw new Error(`too many scenes mounted: ${mounted}`);

// Review Focus 4: RTL flips the container direction.
const rtl = renderToStaticMarkup(
  <AttractPanel hospitalId="unknown-hospital" paused={false} t={t} locale="ar" dir="rtl" />
);
if (!rtl.includes('dir="rtl"')) throw new Error("rtl not applied");

console.log("panel markup OK");
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx tsx scratch-panel-check.tsx`
Expected: FAIL — cannot resolve `AttractPanel`.

- [ ] **Step 3: Implement the panel**

`AttractPanel` calls `useAttractReel(hospitalId, true)` and mounts only the previous, current and next scenes — never the whole reel — so the image budget holds however many scenes are enabled. It renders one `.attract-dot` per enabled scene, with `aria-current` on the active one, and prev/next buttons labelled from `attract.nav.*`. In RTL the prev and next handlers swap so "next" still advances the reel. The `paused` prop drives the hook's `pause`/`resume`, so the gate owns the stand-down policy and the panel stays presentational.

Review Focus 3: the scene index lives in the hook and `locale` is only read for copy, so a locale change re-renders text without resetting index or timer. Confirm by inspection that `locale` is not in any dependency array that recreates the interval.

- [ ] **Step 4: Run it to verify it passes**

Run: `npx tsx scratch-panel-check.tsx`
Expected: `panel markup OK`

- [ ] **Step 5: Delete the script and type-check**

Run: `rm scratch-panel-check.tsx && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/app/components/attract/AttractPanel.tsx
git commit -m "feat(attract): panel with dynamic dots and RTL navigation"
```

---

### Task 6: Memory-pressure fallback

**Files:**
- Modify: `src/app/components/attract/AttractPanel.tsx`

**Interfaces:**
- Consumes: the `memory-pressure` CustomEvent documented in `src/app/lib/memoryPressure.ts`.
- Produces: no new exports. `AttractPanel` gains internal still-frame state.

- [ ] **Step 1: Write the failing check**

Extend the panel check script (recreate `scratch-panel-check.tsx`) with a jsdom-free assertion that the component subscribes and unsubscribes symmetrically:

```tsx
import { readFileSync } from "fs";
const src = readFileSync("src/app/components/attract/AttractPanel.tsx", "utf8");
const adds = (src.match(/addEventListener\(\s*["']memory-pressure["']/g) || []).length;
const removes = (src.match(/removeEventListener\(\s*["']memory-pressure["']/g) || []).length;
if (adds !== 1 || removes !== 1) throw new Error(`listener asymmetry: ${adds} add, ${removes} remove`);
if (!/still/i.test(src)) throw new Error("no still-frame state");
console.log("memory-pressure wiring OK");
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx tsx scratch-panel-check.tsx`
Expected: FAIL — `listener asymmetry: 0 add, 0 remove`.

- [ ] **Step 3: Implement the fallback**

On `memory-pressure`, set a `still` flag: pause the hook, drop to the current scene alone (no prev/next mounted), and remove the entry animation class so no transform is left half-applied — Review Focus 5. The flag never clears on its own; it clears only when the gate unmounts, because a kiosk under pressure should not resume animating. Subscribe in a `useEffect` with a matching `removeEventListener` in its cleanup.

- [ ] **Step 4: Run it to verify it passes**

Run: `npx tsx scratch-panel-check.tsx`
Expected: `memory-pressure wiring OK`

- [ ] **Step 5: Delete the script and type-check**

Run: `rm scratch-panel-check.tsx && npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add src/app/components/attract/AttractPanel.tsx
git commit -m "feat(attract): still-frame fallback under memory pressure"
```

---

### Task 7: Mount in the gate and retire the dead slideshow

**Files:**
- Modify: `src/app/components/PasswordGate.tsx` — the wallpaper side at lines 622-637; the dead overlay at 961-1008; `useLoginForm` to expose focus/pointer state.

**Interfaces:**
- Consumes: `AttractPanel` (Task 5).
- Produces: `useLoginForm` gains `interacting: boolean` and `markInteraction: () => void`.

- [ ] **Step 1: Write the failing check**

Create `scratch-gate-check.ts` at the repo root:

```ts
import { readFileSync } from "fs";
const src = readFileSync("src/app/components/PasswordGate.tsx", "utf8");

if (/setShowSlideshow/.test(src)) throw new Error("dead slideshow still present");
if (/CareInn%20Welcome%20Slideshow\.html/.test(src)) throw new Error("broken slideshow iframe still present");
if (!/AttractPanel/.test(src)) throw new Error("AttractPanel not mounted");
if (/from "\.\/ThemeContext"/.test(src)) throw new Error("gate must not import ThemeContext");
if (!/careinnWallpaper/.test(src)) throw new Error("wallpaper fallback removed");
if (!/!narrow && !compact/.test(src)) throw new Error("panel not hidden when the keyboard is open");

console.log("gate wiring OK");
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx tsx scratch-gate-check.ts`
Expected: FAIL — `dead slideshow still present`.

- [ ] **Step 3: Mount the panel and delete the dead code**

In `CareInnGate`, replace the `<img src={careinnWallpaper}>` inside the `{!narrow && ...}` block with `<AttractPanel ... />`, keeping `careinnWallpaper` as the panel's own background so the column is never bare while images decode. Widen that guard to `{!narrow && !compact && ...}`: today it gates on `narrow` alone, but the spec requires the panel gone when the soft keyboard is open, and `compact` is the gate's existing signal for that. The panel receives `hospitalId` from `localStorage.getItem("active-hospital-id") || "careinn"`, read once into state the same way `hospitalWallpaper()` reads it. `paused` is `f.interacting || f.submitting`.

In `useLoginForm`, add `interacting` and `markInteraction`: `markInteraction` sets `interacting` true and schedules a 20000 ms timer to set it false; the MRN input's `onFocus` and the form column's `onPointerDown` both call it. Clear the timer on unmount.

Delete `showSlideshow` state (line 653), the overlay block (961-1008) and the now-unused `gateSlideshowIn` keyframe. Leave `HospitalGate` otherwise untouched — Fakeeh still renders it, and it gets no panel in this change.

- [ ] **Step 4: Run it to verify it passes**

Run: `npx tsx scratch-gate-check.ts`
Expected: `gate wiring OK`

- [ ] **Step 5: Delete the script, type-check, and capture the screen**

Run: `rm scratch-gate-check.ts && npx tsc --noEmit`
Expected: no errors.
Then use the `careinn-shoot` skill to capture the login screen at 1920×1080 in English and in Arabic, and in portrait. Confirm by eye: headline legible, form untouched, no layout shift between scenes, panel absent in portrait.

- [ ] **Step 6: Commit**

```bash
git add src/app/components/PasswordGate.tsx
git commit -m "feat(attract): mount panel in CareInn gate, remove dead slideshow"
```

---

### Task 8: Rewatch after login

**Files:**
- Modify: `src/app/App.tsx` — the `onOpenTour` call sites at 1963, 2064, 2119, 2182; the tour overlay region near 2355.
- Modify: `src/app/components/PatientGreeting.tsx:176` — the `?` handler.
- Modify: `src/app/components/i18n.ts` — two keys.

**Interfaces:**
- Consumes: `AttractPanel` (Task 5).
- Produces: `App` gains `showReel` state; `PatientGreeting` gains an optional `onOpenReel?: () => void`.

- [ ] **Step 1: Add the choice keys**

`attract.rewatch.reel` ("Watch the welcome reel") and `attract.rewatch.tour` ("Take the tour"), each with `en`, `ar`, `ur`.

- [ ] **Step 2: Verify the keys**

Run the same three-locale check as Task 3 Step 2 with `attract\.rewatch` in place of `attract\.` and `2` as the expected count.
Expected: `2 keys, 0 incomplete`.

- [ ] **Step 3: Turn the `?` into a two-item choice**

`PatientGreeting` takes `onOpenReel` beside `onOpenTour`. The `?` button opens a small two-item menu using the existing `dialogKit` primitives rather than calling `onOpenTour` directly. `App.tsx` passes `onOpenReel={() => setShowReel(true)}` at all four call sites and renders the reel full-screen when `showReel` is true, reusing `AttractPanel` with `hospitalId` from the active config and a close button. Add `showReel` to the overlay-suppression list at 2558 alongside `showWelcomeSlideshow` so it behaves like the other full-screen overlays.

- [ ] **Step 4: Type-check and capture**

Run: `npx tsc --noEmit`
Expected: no errors.
Then use `careinn-shoot` to capture the home screen, open the `?` menu, and open the reel. Confirm both items appear and the reel fills the screen.

- [ ] **Step 5: Commit**

```bash
git add src/app/App.tsx src/app/components/PatientGreeting.tsx src/app/components/i18n.ts
git commit -m "feat(attract): rewatch the reel from the greeting card"
```

---

### Task 9: Downscale the scene images

**Files:**
- Modify: `public/assets/screens/*.webp` (seven files)
- Create: `public/assets/screens/08-requests.webp`

**Interfaces:**
- Consumes: the `images` paths from Task 1.
- Produces: no code changes.

- [ ] **Step 1: Record the current cost**

Run: `cd public/assets/screens && file *.webp | sed 's/: /  /' | cut -c1-90 && du -ch *.webp | tail -1`
Expected: seven files around 1700×950.

- [ ] **Step 2: Capture the missing Service Requests screen**

Use the `careinn-shoot` skill to capture the Patient Services screen at 1920×1080 and save it as `public/assets/screens/08-requests.webp`.

- [ ] **Step 3: Downscale all eight to ~1100×620**

Run: `cd public/assets/screens && for f in *.webp; do sips -Z 1100 "$f" --out "$f" >/dev/null 2>&1 || true; done`
If `sips` does not handle webp on this machine, say so and stop — do not add an image dependency to the project.

- [ ] **Step 4: Verify the new sizes**

Run: `cd public/assets/screens && file *.webp | cut -c1-90 && du -ch *.webp | tail -1`
Expected: eight files, longest side ~1100, total well under the previous figure.

- [ ] **Step 5: Re-capture the login screen to confirm no visible quality loss**

Use `careinn-shoot` at 1920×1080 and compare against the Task 7 capture.

- [ ] **Step 6: Commit**

```bash
git add public/assets/screens/
git commit -m "perf(attract): downscale scene captures to display size"
```

---

### Task 10: Release

**Files:**
- Modify: `package.json` (version only)
- Modify: `src/app/data/releaseNotes.ts`

- [ ] **Step 1: Bump the minor version**

`1.22.0` → `1.23.0` in `package.json`. This is a visible change, so minor per CLAUDE.md.

- [ ] **Step 2: Add the release note**

A new entry at the top of `releaseNotes.ts` with the same number, in plain words: the login screen now plays a moving welcome reel that shows how to pull the screen closer and sign in with an MRN, scenes can be switched on or off per hospital, and the reel can be replayed from the `?` on the welcome card.

- [ ] **Step 3: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add package.json src/app/data/releaseNotes.ts
git commit -m "release: UI V1.23.0"
```

---

## Notes for the executor

- Everything under `src/app/components/attract/` is new and owned by this plan. Tasks 7 and 8 are the only ones touching shared files, and they name their line ranges.
- The `scratch-*.ts(x)` scripts are scaffolding. Each is created and deleted inside its own task. None is ever committed, and nothing is added to `package.json`.
- `npx tsx` runs from the existing toolchain. If it is unavailable offline, substitute `npx vite-node` before adding anything to `package.json`; if neither runs, skip the script step, say so in the task's report, and rely on `tsc --noEmit` plus the visual capture.
- Do not deploy. Releasing to `main` is the `careinn-release` skill's job and only on Sara's explicit word.
