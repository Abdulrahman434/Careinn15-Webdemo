/* ═══════════════════════════════════════════════════════════════════════════
 * ATTRACT REEL — the still-frame latch
 *
 * The Android host fires `memory-pressure` shortly before the OS would kill the
 * process. When it does, the reel stops for good: a kiosk that is short of
 * memory should not quietly start animating again.
 *
 * This lives OUTSIDE the component on purpose. The panel unmounts and remounts
 * whenever the soft keyboard opens and closes, and a flag held in its own state
 * would reset every time — worse, its listener would be detached for as long as
 * the keyboard was up, so a pressure event fired in that window would be missed
 * entirely. A module-level latch and one listener installed at import survive
 * every remount and are never deaf.
 *
 * The latch is one-way. Nothing clears it but a page reload.
 * ═══════════════════════════════════════════════════════════════════════════ */

let still = false;
const listeners = new Set<() => void>();

export function isStill(): boolean {
  return still;
}

/** Notified once, when the latch closes. Returns an unsubscribe. */
export function subscribeStill(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function latch(): void {
  if (still) return;
  still = true;
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      /* one bad subscriber must not stop the rest from stopping */
    }
  });
}

/* Installed once, when this module is first imported — which happens as soon as
   anything renders the panel, and never again. */
if (typeof window !== "undefined") {
  window.addEventListener("memory-pressure", latch);
}

/** Test seam: drives the latch without a real host event. */
export function __latchForTest(): void {
  latch();
}
