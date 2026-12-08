/* ═══════════════════════════════════════════════════════════════════════════
 * ATTRACT REEL — one scene
 *
 * Presentational. It is told which scene to draw and whether it is the one on
 * screen; it owns no timing and reads no global state.
 *
 * The copy block comes FIRST in the DOM and is a sibling of the media, never a
 * parent or a child of it. That is deliberate: the kiosk runs offline for
 * stretches, and when a capture fails to load the headline has to stay exactly
 * where it was. A failed image hides its own block and nothing else.
 *
 * Renders ABOVE ThemeProvider. No theme imports.
 * ═══════════════════════════════════════════════════════════════════════════ */

import { useState } from "react";
import type { AttractScene } from "./scenes";
import { IntroIllustration } from "./IntroIllustration";

export interface SceneCardProps {
  scene: AttractScene;
  state: "current" | "prev" | "next";
  dir: "ltr" | "rtl";
  t: (k: string, ...a: (string | number)[]) => string;
}

export function SceneCard({ scene, state, dir, t }: SceneCardProps) {
  /* One flag for the whole media block. A scene shows a stack of at most two
     captures of the same screen, so a half-drawn stack would read as a bug —
     better to drop the picture and keep the words. */
  const [mediaFailed, setMediaFailed] = useState(false);

  const drawsOwnArt = scene.images.length === 0;
  const showMedia = drawsOwnArt || !mediaFailed;

  return (
    <div
      className={`attract-scene attract-scene--${state}`}
      aria-hidden={state === "current" ? undefined : true}
    >
      {/* ── Copy: first, and never inside the media subtree ── */}
      <div className="attract-scene__copy">
        <h2 className="attract-scene__title">{t(scene.titleKey)}</h2>
        <p className="attract-scene__body">{t(scene.bodyKey)}</p>
      </div>

      {/* ── Media ── */}
      <div className="attract-scene__media" hidden={!showMedia}>
        {drawsOwnArt ? (
          <IntroIllustration kind={scene.id === "intro" ? "arm" : "mrn"} />
        ) : (
          scene.images.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              draggable={false}
              decoding="async"
              loading={state === "current" ? "eager" : "lazy"}
              onError={() => setMediaFailed(true)}
              className={
                "attract-shot " +
                (scene.images.length === 1
                  ? "attract-shot--solo"
                  : i === 0
                    ? "attract-shot--back"
                    : "attract-shot--front")
              }
            />
          ))
        )}
      </div>

      {/* `dir` is applied by the panel; named here so the prop is honoured even
          when a scene is rendered on its own. */}
      <span hidden data-dir={dir} />
    </div>
  );
}
