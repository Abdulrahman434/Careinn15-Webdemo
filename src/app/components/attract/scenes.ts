/* ═══════════════════════════════════════════════════════════════════════════
 * ATTRACT REEL — the scene registry
 *
 * An ordered list of what the login panel shows, as plain data. The two intro
 * scenes are `fixed`: they teach the patient to pull the screen over and to
 * sign in, and every hospital gets them. The rest are optional and switched on
 * per hospital in `sceneConfig.ts`.
 *
 * Order lives here and only here. `enabledScenes()` filters this array; it
 * never reorders it, so switching a scene off cannot disturb the ones around
 * it. No scene refers to another by name, number or position — that is what
 * lets any optional one be removed without touching continuity.
 *
 * This module is imported by the gate, which renders ABOVE ThemeProvider.
 * Nothing here may import from ThemeContext.
 * ═══════════════════════════════════════════════════════════════════════════ */

export type SceneId =
  | "intro"
  | "mrn"
  | "meals"
  | "careme"
  | "requests"
  | "engagement"
  | "call"
  | "feedback";

export interface AttractScene {
  /** Stable identity; also the i18n namespace and the dot's key. */
  id: SceneId;
  /** Fixed scenes are the introduction. They cannot be switched off. */
  fixed: boolean;
  /** `attract.<id>.title` — the headline, read from across the room. */
  titleKey: string;
  /** `attract.<id>.body` — one short supporting line. */
  bodyKey: string;
  /**
   * Captures to show, served from `public/`. Empty means the scene draws its
   * own inline SVG instead (the two intro scenes do).
   */
  images: string[];
}

const scene = (id: SceneId, fixed: boolean, images: string[]): AttractScene => ({
  id,
  fixed,
  titleKey: `attract.${id}.title`,
  bodyKey: `attract.${id}.body`,
  images,
});

export const ATTRACT_SCENES: AttractScene[] = [
  /* ─── The introduction: always on, always first ─── */
  scene("intro", true, []),
  scene("mrn", true, []),

  /* ─── Services: each one optional, in the order the spec's table lists ─── */
  scene("meals", false, ["/assets/screens/07-meal.webp"]),
  scene("careme", false, [
    "/assets/screens/02-careme-1.webp",
    "/assets/screens/03-careme-2.webp",
  ]),
  scene("requests", false, ["/assets/screens/08-requests.webp"]),
  scene("engagement", false, [
    "/assets/screens/01-dashboard.webp",
    "/assets/screens/04-education.webp",
  ]),
  scene("call", false, ["/assets/screens/06-call.webp"]),
  scene("feedback", false, ["/assets/screens/05-feedback.webp"]),
];

/** The optional scene ids, in registry order. */
export const OPTIONAL_SCENE_IDS: SceneId[] = ATTRACT_SCENES.filter(
  (s) => !s.fixed
).map((s) => s.id);
