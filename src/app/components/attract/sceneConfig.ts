/* ═══════════════════════════════════════════════════════════════════════════
 * ATTRACT REEL — which scenes a hospital shows
 *
 * There is no per-hospital service-availability config anywhere in this app:
 * `HospitalCoreConfig` carries branding only, and `ServicesGrid` renders every
 * tile unfiltered. So this is a new, deliberately small mechanism — a plain
 * map, readable without React context, because the gate renders above every
 * provider.
 *
 * DEFAULT IS ON. A hospital with no entry here shows every scene. Add an entry
 * only to take scenes away, and list the optional scenes that hospital DOES
 * offer. The two fixed intro scenes are never listed and never removable.
 *
 * Adding a hospital:
 *   "burjeel": ["meals", "careme", "call", "feedback"],
 *
 * Switching one off changes nothing else: `enabledScenes` always walks
 * ATTRACT_SCENES in registry order, so the remaining scenes keep their
 * sequence, the dots follow the result, and no scene's copy or image refers to
 * any other.
 * ═══════════════════════════════════════════════════════════════════════════ */

import { ATTRACT_SCENES, type AttractScene, type SceneId } from "./scenes";

/** Hospital id (as stored under `active-hospital-id`) → optional scenes it offers. */
export const SCENE_AVAILABILITY: Record<string, SceneId[]> = {
  /* Empty today: every hospital offers every scene. Entries go here as
     hospitals turn services off. */
};

/**
 * The scenes this hospital shows, in registry order: every fixed scene, plus
 * the optional ones it has switched on. A hospital absent from the map gets
 * all of them.
 */
export function enabledScenes(hospitalId: string): AttractScene[] {
  const allowed = SCENE_AVAILABILITY[hospitalId];
  if (!allowed) return ATTRACT_SCENES.slice();

  const on = new Set<SceneId>(allowed);
  return ATTRACT_SCENES.filter((s) => s.fixed || on.has(s.id));
}
