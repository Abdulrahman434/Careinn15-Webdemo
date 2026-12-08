# Login attract panel — design

Date: 2026-12-08 · Status: approved by Abdulrahman, 2026-12-08

Live doc (comments): https://claude.ai/artifact/7XhdaPdyg87kuD7ZXLqtZQ

## Why

Burjeel reports low patient utilisation of the CareInn bedside screen and asked for a video or slideshow on the login page showing how to sign in with an MRN and what CareInn can do.

The underlying problem is narrower than "patients don't know the features". On a Burjeel room the screen sits on a swing arm, parked out of reach, and — because there is no screensaver configured — it shows the login page continuously. A patient who never learns they may pull the screen toward themselves never gets as far as the features. So the login page is, in practice, the hospital's poster in every room, and it is currently a still image that teaches nothing.

The ask is therefore: make that page move, make it legible from the bed, teach the physical action first, then the MRN, then the features.

## Goals

- The empty 58% side of the login page becomes a self-running panel: no tap needed to start it.
- It opens with a looping illustration of a patient taking the arm, drawing the screen in, and tapping it.
- One scene teaches MRN sign-in, with motion pointing at the real field on the left.
- Service scenes follow, covering whatever that hospital actually offers.
- Headline type legible from a bed 2–3 m away: ~90–120px at 1920 wide, against the ~50px the gate uses today.
- Real motion — slide, scale, parallax — not a cross-fade. Always moving.
- Every service scene can be switched on or off per hospital. Switching one off changes nothing about the rest: no gap, no renumbering, no broken transition, no dangling reference.
- The sign-in form stays where it is and stays usable throughout; the panel never covers it.
- The panel stops the moment the patient touches the MRN field, and does not resume while they are typing.
- A patient can rewatch: looping plus dots and prev/next before login, and from the `?` on the greeting card after login.
- Works in EN / AR / UR, in RTL, and across all seven hospital configs.

## Non-goals

- Replacing the existing 11-step `AppTour`. The tour stays as-is, post-login; the panel is the pre-login sibling that feeds it.
- A filmed video. The design leaves room for a real Burjeel clip to drop in later as one card, but does not depend on one.
- Changing the sign-in flow, the MRN matching logic, or guest entry in any way.
- Rescuing the five existing `public/assets/welcome-slides/*.webp` marketing slides. They are Dallah-branded, have EN+AR baked into the pixels, and none of them teaches sign-in.

## Anti-goals (would make this a failure even if it works)

- Reading as an advertisement that nags a patient who is trying to sign in.
- Any motion that delays, covers, or distracts from the MRN field at the moment it is being used.
- Burjeel patients looking at another hospital's branding or screenshots.
- Dropped frames or a memory kill on the kiosk — a stuttering attract loop is worse than a still image.
- English-only text, or text baked into images so it cannot be translated.

## Constraints

Discovered in the code, and binding on the implementation:

- **No theme at the gate.** `AuthenticatedApp` returns `<PasswordGate />` before `<ThemeProvider>` (`src/app/App.tsx:2882`), so `useTheme()` is unavailable. The gate carries its own local palette for this reason. Per-hospital assets must be selected from `localStorage.getItem("active-hospital-id")`, exactly as `hospitalWallpaper()` already does (`PasswordGate.tsx:50`). This is a documented exception to Guidelines §3, not a licence to hardcode elsewhere.
- **Burjeel renders `CareInnGate`, not `HospitalGate`.** `HOSPITAL_WALLPAPERS` maps only `dsfh` (`PasswordGate.tsx:47`). The panel therefore belongs in `CareInnGate`'s 58% photo side. Whether Burjeel also gets its own wallpaper entry is a separate decision, below.
- **i18n works at the gate.** `useGateLocale()` wraps `translateWithLocale`, so new keys go in `i18n.ts` with all three locales per Guidelines §4. The gate's own language toggle offers EN/AR only; UR still renders if the device is set to it.
- `i18n.ts` and `App.tsx` are shared files (Guidelines §2). Edits are small and expected here, and are flagged so they are approved with this document.
- **No per-hospital service-availability config exists today.** `HospitalCoreConfig` carries branding only; `ServicesGrid` renders `visibleServices = serviceItems` unfiltered; `sectionVisibility` in `NurseDataStore` is per-patient CareMe sections set by a nurse, not hospital service availability. Scene enablement is therefore a small new mechanism, and because the gate has no provider it must be readable from a plain module plus `localStorage`, not from React context.
- Same build must run in a dev browser and in the Android kiosk.
- Verify with `careinn-shoot` at 1920×1080 and portrait, EN + AR.
- **No test framework exists in this repo** (no test or lint script; `tsc --noEmit` only). Verification is type-check plus `careinn-shoot` visual capture. Adding a test runner would mean a new dependency, which Guidelines §8 forbids without asking.

## Approaches

**A — Extend the existing image slideshow.** Export more 1920×1080 slides, fix the `.png`/`.webp` path mismatch at `CareInn Welcome Slideshow.html:224`, and wire up the overlay. Quickest path. Rejected: text is baked into the pixels, so there is no Arabic or Urdu switching and no per-hospital rebrand; every wording change is a re-export; the only motion available is a cross-fade. It fails both "energetic" and Guidelines §4.

**B — A video loop.** Film or render a patient pulling the screen over and using it. The most convincing version of the illustration. Rejected for now: one render per language *and* per hospital, a heavy file on a memory-constrained kiosk, no way to point at the live MRN field, and the footage does not exist. Kept as a future drop-in for a single card.

**C — A React attract panel inside the gate. — chosen.** A new component filling `CareInnGate`'s 58% side, composed from the seven real captures already in `public/assets/screens/` plus a CSS/SVG animation of the arm-and-hand sequence. Branding and assets keyed off `active-hospital-id`; all copy through `t()`. Because it lives in the same DOM as the form, it can aim an animated cue at the MRN field and stand down when that field is touched. Costs the most and means drawing the illustration rather than shooting it, but it is the only option that survives a second hospital or a third language.

Chosen by Sara on 2026-12-08.

## Design

### Placement

`CareInnGate` keeps its split: form on 42%, panel on 58%. The panel replaces the static `careinnWallpaper` image. In `narrow` (portrait/phone) the gate already drops the photo side entirely — the panel drops with it, unchanged in behaviour. In `compact` (soft keyboard open) the panel is not rendered, so it can never crowd the field.

### The reel

Two fixed introduction scenes, then whatever service scenes the hospital has switched on. The scene count is dynamic, not fixed. No scene refers to another by wording, number or image, so any optional scene can be switched off without touching continuity, transitions, navigation dots, numbering or flow. ~6 s each, looping, with dots and prev/next beneath.

| Scene | On | Covers | Source |
| --- | --- | --- | --- |
| Take the screen | Fixed | A hand reaches the swing arm, draws the screen toward the bed, taps it. Runs double length on the first loop. | New CSS/SVG illustration |
| Sign in with your MRN | Fixed | "Your MRN is on your wristband." A motion cue runs toward the real field on the left. | New |
| Meals | Optional | Meal ordering | `07-meal.webp` |
| CareMe | Optional | Care team, care plan, test and imaging results, discharge progress — the patient-specific medical picture, not the care team alone | `02-careme-1.webp`, `03-careme-2.webp` |
| Service Requests | Optional | Housekeeping, items, room care | New capture needed from `ServicesGrid` |
| Engagement | Optional | Patient education and entertainment together, under that name | `01-dashboard.webp`, `04-education.webp` |
| Call for help | Optional | Reaching a nurse | `06-call.webp` |
| Feedback | Optional | Rating the stay | `05-feedback.webp` |

### Type

Headline ~90–120px at 1920 wide, weight 800, tight leading. One short line of support beneath at ~32–36px. No body copy — nothing on this panel is meant to be read at length.

### Motion

Cards enter by `transform: translateX()` + `scale()` with an `opacity` fade, ~450 ms, eased. The screenshot inside each card drifts slowly on `transform` for parallax. Compositor-only properties throughout: no `width`/`height`/`box-shadow`/`filter`/`backdrop-filter` animation. One `setInterval` at the card cadence; CSS runs every frame.

### Stand-down

A `focus` on the MRN field, or any `pointerdown` inside the form column, pauses the reel and clears the pointing cue. It resumes 20 s after the last interaction, and not at all once `f.submitting` is true.

### Rewatching

- **Before login:** it loops, so a patient who missed a card gets it again; dots and prev/next make that deliberate.
- **After login:** the `?` on the greeting card currently calls `onOpenTour` (`App.tsx:1963`, and the three layout variants at 2064/2119/2182). It becomes a two-item choice — "Watch the welcome reel" and "Take the tour" — so the reel is reachable for the whole stay.

### Performance budget

The gate renders *instead of* the app, so while the panel plays, `BedsideScreen`, `ThemeProvider`, `OrderProvider` and every lazy screen are unmounted. The panel has the device to itself, and costs nothing once the patient signs in, because the gate unmounts.

- Animate `transform`/`opacity` only — compositor-driven, no layout or paint.
- No per-frame JavaScript.
- Source captures are ~1700×950, ≈6.5 MB each decoded; all seven live would be ≈45 MB. Downscale to display size (~1100×620, ≈2.7 MB) and keep at most three mounted — current, previous, next. Target ≈8 MB steady-state.
- Subscribe to the existing `memory-pressure` event (`src/app/lib/memoryPressure.ts`) and fall back to a single still frame when it fires.
- Acceptance: 60 fps on the target kiosk with no rise in `memoryPressure` reclaim count over a 30-minute idle run.

## Motion: always moving

Decided by Abdulrahman on 2026-12-08: continuous animation, with no ambient drift and no resting state. The power, heat and burn-in trade-off is accepted, and no rest state should be added later without asking him.

The pause-and-resume behaviour above stands for now, as proposed, so it can be judged in use rather than on paper.

## Also in scope

Delete the dead slideshow overlay at `PasswordGate.tsx:961–1008`. Nothing calls `setShowSlideshow(true)`, and it points at a file whose image paths are broken. Approach C replaces its purpose. Flagged per Guidelines §2 rather than removed silently.

## Left to the builder

- Exact easing curves and the per-card dwell within the ~6 s cadence.
- The illustration's drawing style, within the existing gate palette.
- Whether the parallax drift is per-card or panel-wide.
- Copy wording for the six cards, in all three locales.
- Whether cards 3–6 are one screenshot each or a small stack.

## Calls I made (flag any you disagree with)

- The arm-pulling card leads, ahead of the MRN card. The physical action gates everything else.
- Scene enablement ships as a plain per-hospital map in a new module, defaulting to all scenes on, rather than a configurator UI. Smallest thing that meets the requirement; the Hospital Configurator can write overrides later.
- The reel is built fresh rather than restoring the broken slideshow, because the baked-in text cannot meet Guidelines §4.
- Rewatching reuses the existing `?` entry rather than adding a new launcher tile, per Guidelines §8.
- Burjeel keeps the CareInn wallpaper for now; adding a Burjeel entry to `HOSPITAL_WALLPAPERS` is left out of this change.
