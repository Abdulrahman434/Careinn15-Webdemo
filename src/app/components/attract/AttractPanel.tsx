/* ═══════════════════════════════════════════════════════════════════════════
 * ATTRACT REEL — the panel
 *
 * Fills the login gate's photograph column, and is reused full-screen inside
 * the app when a patient asks to watch it again.
 *
 * Presentational by design: timing and index live in useAttractReel, and the
 * stand-down policy lives with whoever renders this (the gate owns it, because
 * only the gate knows when the MRN field is being used). The panel is told
 * `paused` and obeys.
 *
 * DYNAMIC SCENE COUNT. Everything here counts the scenes it was given: the dots,
 * the numbering, the mounted window. Switching a service off for a hospital
 * removes one entry from one array and nothing else changes — no gap, no
 * renumbering, no dangling reference.
 *
 * IMAGE BUDGET. At most three scenes are mounted at a time (previous, current,
 * next), so the decoded-image cost is flat however long the reel is.
 *
 * Renders ABOVE ThemeProvider at the gate. No theme imports.
 * ═══════════════════════════════════════════════════════════════════════════ */

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAttractReel, stepIndex } from "./useAttractReel";
import { isStill, subscribeStill } from "./stillMode";
import { SceneCard } from "./SceneCard";

export interface AttractPanelProps {
  /** As stored under `active-hospital-id`. Decides which scenes are on. */
  hospitalId: string;
  /** The gate's stand-down: true while the patient is using the form. */
  paused: boolean;
  t: (k: string, ...a: (string | number)[]) => string;
  locale: string;
  dir: "ltr" | "rtl";
  /** Optional still image behind the gradient, so the column is never bare. */
  groundSrc?: string;
}

export function AttractPanel({
  hospitalId,
  paused,
  t,
  locale,
  dir,
  groundSrc,
}: AttractPanelProps) {
  /* When the host warns it is near a kill, the reel stops for good: one scene,
     no neighbours decoded, no timer, no animation. The latch is module-level
     (see stillMode.ts) because this panel unmounts every time the soft keyboard
     opens, and a flag held here would reset with it — and its listener would be
     detached for as long as the keyboard was up. Seeded from the latch on mount
     so pressure that arrived in that window is not missed. */
  const [still, setStill] = useState(isStill);
  useEffect(() => subscribeStill(() => setStill(true)), []);

  const reel = useAttractReel(hospitalId, !still);
  const { scenes, index, pause, resume } = reel;
  const count = scenes.length;

  /* The gate owns the policy; the panel just follows it. */
  useEffect(() => {
    if (paused || still) pause();
    else resume();
  }, [paused, still, pause, resume]);

  /* Only the scene on screen and its two neighbours are mounted. On a reel of
     two they collapse to two entries; on a reel of one, to one. */
  const current = stepIndex(index, 0, count);
  const slots: { at: number; state: "prev" | "current" | "next" }[] =
    still || count <= 1
      ? [{ at: current, state: "current" }]
      : [
          { at: stepIndex(index, -1, count), state: "prev" },
          { at: current, state: "current" },
          { at: stepIndex(index, 1, count), state: "next" },
        ];

  return (
    <div
      className={still ? "attract-panel attract-panel--still" : "attract-panel"}
      dir={dir}
      lang={locale}
      /* NOT aria-hidden: the nav buttons are real, focusable controls, and
         hiding the container would leave them reachable but unlabelled. The
         scenes that are off screen hide themselves (see SceneCard), so only the
         headline actually showing is announced. */
      role="group"
      aria-label={t("attract.rewatch.title")}
    >
      {groundSrc && (
        <img className="attract-panel__ground" src={groundSrc} alt="" draggable={false} />
      )}

      <div className="attract-panel__stage">
        {slots.map(({ at, state }) => (
          /* Keyed by slot, not by scene: on a two-scene reel the one off-screen
             card fills both the leaving and the waiting slot, and React needs
             to keep those as two elements or the outgoing and incoming cards
             share a side and every advance reads as a step backwards. They
             share one `src`, so the picture is decoded once. */
          <SceneCard
            key={`${scenes[at].id}-${state}`}
            scene={scenes[at]}
            state={state}
            dir={dir}
            t={t}
          />
        ))}
      </div>

      {/* DOM order is always previous-then-next. `dir` reverses the row on the
          inline axis, so the button in the direction the reel travels is the
          one that advances it, in both scripts, without swapping handlers. */}
      <div className="attract-nav" hidden={still}>
        <button
          type="button"
          className="attract-navbtn"
          onClick={reel.prev}
          aria-label={t("attract.nav.prev")}
          title={t("attract.nav.prev")}
        >
          <ChevronLeft size={26} strokeWidth={2.5} />
        </button>

        <div className="attract-dots">
          {scenes.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className="attract-dot"
              aria-current={i === index ? "true" : undefined}
              aria-label={t("attract.nav.goTo", i + 1)}
              title={t("attract.nav.goTo", i + 1)}
              onClick={() => reel.goTo(i)}
            />
          ))}
        </div>

        <button
          type="button"
          className="attract-navbtn"
          onClick={reel.next}
          aria-label={t("attract.nav.next")}
          title={t("attract.nav.next")}
        >
          <ChevronRight size={26} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
