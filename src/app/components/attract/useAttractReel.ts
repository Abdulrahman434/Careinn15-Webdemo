/* ═══════════════════════════════════════════════════════════════════════════
 * ATTRACT REEL — timing and index
 *
 * Owns which scene is showing and when it changes. Everything visual lives in
 * the components; everything about *when* lives here, so the panel can stay
 * presentational and the gate can own the stand-down policy.
 *
 * ONE TIMER. The cadence is a single `setInterval` at the scene dwell — no
 * requestAnimationFrame loop, no per-frame JavaScript. CSS runs every frame;
 * JavaScript runs once every six seconds. The interval is torn down and rebuilt
 * only when the *period* changes (once, when the double-length intro ends), when
 * the scene count changes, or when a manual step or a resume asks for a fresh
 * dwell — never on an ordinary index change, which would let the timer drift.
 *
 * This module is imported by the gate, which renders ABOVE ThemeProvider.
 * Nothing here may import from ThemeContext.
 * ═══════════════════════════════════════════════════════════════════════════ */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { enabledScenes } from "./sceneConfig";
import type { AttractScene } from "./scenes";

/** Ordinary dwell, per the spec's ~6 s cadence. */
export const SCENE_MS = 6000;
/** The arm-pulling scene runs double length, on the first loop only. */
export const INTRO_MS = 12000;

export interface ReelState {
  scenes: AttractScene[];
  index: number;
  firstLoop: boolean;
  paused: boolean;
}

export interface ReelControls {
  next: () => void;
  prev: () => void;
  goTo: (i: number) => void;
  pause: () => void;
  resume: () => void;
}

/**
 * Walk the reel by `delta`, wrapping at either end.
 *
 * Returns 0 when there is nothing to show, so an empty or single-scene reel can
 * never divide by zero or land out of range. A `current` left stale by a reel
 * that shrank is brought back into range by the same modulo.
 */
export function stepIndex(current: number, delta: number, count: number): number {
  if (!Number.isFinite(count) || count <= 0) return 0;
  const raw = (current + delta) % count;
  return raw < 0 ? raw + count : raw;
}

export function useAttractReel(
  hospitalId: string,
  enabled: boolean
): ReelState & ReelControls {
  const scenes = useMemo(() => enabledScenes(hospitalId), [hospitalId]);
  const count = scenes.length;

  const [index, setIndex] = useState(0);
  const [firstLoop, setFirstLoop] = useState(true);
  const [paused, setPaused] = useState(false);
  /* Bumped whenever a manual step or a resume should restart the dwell. Kept
     out of `index` so an automatic tick does not rebuild the interval. */
  const [epoch, setEpoch] = useState(0);

  /* The tick reads these rather than closing over state, so one interval can
     live across many index changes without going stale. */
  const indexRef = useRef(index);
  const countRef = useRef(count);
  indexRef.current = index;
  countRef.current = count;

  /* A hospital whose reel shrank must not be left pointing past the end. */
  useEffect(() => {
    if (index >= count) {
      const clamped = stepIndex(index, 0, count);
      indexRef.current = clamped;
      setIndex(clamped);
    }
  }, [count, index]);

  const step = useCallback((delta: number) => {
    const to = stepIndex(indexRef.current, delta, countRef.current);
    indexRef.current = to;
    setIndex(to);
    /* The double-length intro is a first-loop courtesy. Once the reel has come
       back round, every scene gets the ordinary dwell. */
    if (to === 0) setFirstLoop(false);
  }, []);

  const next = useCallback(() => {
    step(1);
    setEpoch((e) => e + 1);
  }, [step]);

  const prev = useCallback(() => {
    step(-1);
    setEpoch((e) => e + 1);
  }, [step]);

  const goTo = useCallback((i: number) => {
    const to = stepIndex(i, 0, countRef.current);
    indexRef.current = to;
    setIndex(to);
    if (to === 0) setFirstLoop(false);
    setEpoch((e) => e + 1);
  }, []);

  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => {
    setPaused(false);
    setEpoch((e) => e + 1);
  }, []);

  /* null means no timer at all: disabled, paused, or nothing to advance to. */
  const period =
    !enabled || paused || count <= 1
      ? null
      : firstLoop && index === 0
        ? INTRO_MS
        : SCENE_MS;

  useEffect(() => {
    if (period === null) return;
    const id = setInterval(() => step(1), period);
    return () => clearInterval(id);
    /* `index` is deliberately absent: it reaches the tick through indexRef, so
       an ordinary advance does not rebuild the timer. `period` changes exactly
       once (when the long intro ends) and `epoch` only on a deliberate step. */
  }, [period, count, epoch, step]);

  return { scenes, index, firstLoop, paused, next, prev, goTo, pause, resume };
}
