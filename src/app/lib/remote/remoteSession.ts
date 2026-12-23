/**
 * One phone-remote session at a time, owned by the terminal.
 *
 * Lifecycle: off → starting → waiting (QR on screen) → connected. When the
 * connection drops, on either side, the same phone has 30 seconds to come
 * back by itself; after that the code has to be scanned again. The session
 * also ends after 2 minutes without a scan, 10 minutes without input, or
 * 2 hours in total, and the app ends it on sign-out or a new admission (see
 * RemoteControl).
 *
 * Two ways to run it, same pairing and phone page either way:
 *  - native: the Android kiosk app (NFCDemo 1.2.30+, accessibility service
 *    on) holds the connection and drives a real finger, so the phone
 *    reaches other apps and websites and keeps going while they are in
 *    front. This page only shows the QR and the chip, and answers the
 *    app's questions about itself through window.__careinnRemote.
 *  - page: everywhere else, this page connects to the relay and replays
 *    the phone's input on itself. The connection is public/phone-link.js,
 *    the same file the phone's page loads (and the CareInn TV uses).
 */
import { newSecret } from "./remoteCrypto";
import {
  adoptFocusedField, blockedAt, longPress, moveBy, noteActivity, onFieldLeft,
  pressEnter, resetRemoteInput, scrollBy, setText, tap,
  type TapOutcome,
} from "./remoteInput";
import { nativeRemote } from "./nativeRemote";

export const DEFAULT_RELAY_URL = "wss://careinn-remote.abalfaqih.workers.dev";
const RELAY_URL: string = (import.meta.env.VITE_REMOTE_RELAY_URL as string | undefined) || DEFAULT_RELAY_URL;

const PAIR_TIMEOUT_MS = 2 * 60 * 1000;
/** To come back after losing the connection (page mode: phone-link.js has the same). */
const BACK_MS = 30 * 1000;

export type RemotePhase = "off" | "starting" | "waiting" | "connected";
export type RemoteEndReason = "cancelled" | "code-expired" | "expired" | "idle" | "ended" | "unreachable" | "lost" | "signed-out";

export interface RemoteState {
  phase: RemotePhase;
  /** URL the QR code encodes. */
  pairUrl?: string;
  pairExpiresAt?: number;
  /** A phone has paired during this session (so "waiting" means it dropped). */
  phoneSeen: boolean;
  /** Until when that phone can come back by itself. */
  backUntil?: number;
  /** The Android app runs the session (and draws the pointer). */
  native?: boolean;
  /** Why the last session ended, until the next one starts. */
  endReason?: RemoteEndReason;
}

type PhoneMessage =
  | { t: "m"; x: number; y: number }
  | { t: "tap" }
  | { t: "long" }
  | { t: "scroll"; x?: number; y: number }
  | { t: "text"; v: string }
  | { t: "enter" };

let state: RemoteState = { phase: "off", phoneSeen: false };
const listeners = new Set<(s: RemoteState) => void>();

/** public/phone-link.js */
interface LinkState {
  phase: "off" | "starting" | "waiting" | "connected" | "lost";
  url: string;
  /** Seconds the phone still has to come back. */
  left: number;
  reason: string;
}
interface Link {
  start(): void;
  stop(reason: string): void;
  send(message: unknown): void;
}
interface LinkModule {
  host(options: {
    page: string; base: string; relay?: string;
    query(): string; change(s: LinkState): void; joined(again: boolean): void; message(m: PhoneMessage): void;
  }): Link;
}

let link: Link | null = null;
let linkModule: Promise<LinkModule> | null = null;
let nativeBack: ReturnType<typeof setTimeout> | undefined;

function update(next: Partial<RemoteState>) {
  state = { ...state, ...next };
  listeners.forEach((fn) => fn(state));
}

export function getRemoteState(): RemoteState {
  return state;
}

export function subscribeRemote(fn: (s: RemoteState) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// ── Page mode ──

function loadLink(): Promise<LinkModule> {
  linkModule ??= new Promise<LinkModule>((resolve, reject) => {
    const el = document.createElement("script");
    el.src = "/phone-link.js";
    el.onload = () => resolve((window as unknown as { CAREINN_LINK: LinkModule }).CAREINN_LINK);
    el.onerror = () => { linkModule = null; el.remove(); reject(new Error("phone-link.js did not load")); };
    document.head.append(el);
  });
  return linkModule;
}

function send(message: unknown) {
  link?.send(message);
}

function report(outcome: TapOutcome) {
  if (outcome.kind === "blocked") send({ t: "blocked" });
  else if (outcome.kind === "field") send({ t: "focus", v: outcome.value, type: outcome.type, max: outcome.max });
}

function handle(m: PhoneMessage) {
  switch (m.t) {
    case "m": if (Number.isFinite(m.x) && Number.isFinite(m.y)) moveBy(m.x, m.y); break;
    case "tap": report(tap()); break;
    case "long": void longPress().then(report); break;
    case "scroll": if (Number.isFinite(m.y)) report(scrollBy(Number.isFinite(m.x) ? Number(m.x) : 0, m.y)); break;
    case "text": setText(String(m.v ?? "").slice(0, 500)); break;
    case "enter": pressEnter(); break;
  }
}

/** Why the shared link ended, in this file's words. */
const LINK_ENDS: Record<string, RemoteEndReason> = {
  gone: "lost", other: "lost", unavailable: "unreachable",
};

function startPage(module: LinkModule, opts: { locale: string; color: string }) {
  const mine = module.host({
    page: "remote.html",
    base: window.location.origin,
    relay: RELAY_URL === DEFAULT_RELAY_URL ? undefined : RELAY_URL,
    // v=2: the phone's page uses the shared link too. Without it (the Android app's own session) it speaks as before.
    query: () => `&v=2&l=${opts.locale}&c=${opts.color.replace("#", "")}`,
    change: (l) => {
      if (link !== mine) return;
      if (l.phase === "off") finish(LINK_ENDS[l.reason] ?? (l.reason as RemoteEndReason));
      else if (l.phase === "waiting") update({ phase: "waiting", pairUrl: l.url, pairExpiresAt: Date.now() + PAIR_TIMEOUT_MS });
      else if (l.phase === "connected") update({ phase: "connected", phoneSeen: true, backUntil: undefined });
      else if (l.phase === "lost" && !state.backUntil) update({ phase: "waiting", backUntil: Date.now() + l.left * 1000 });
    },
    joined: () => {},
    message: handle,
  });
  link = mine;
  onFieldLeft(() => send({ t: "blur" }));
  mine.start();
}

// ── Native mode ──

type NativeEvent = { phase: RemotePhase; reason?: RemoteEndReason; phoneSeen?: boolean };

function onNativeEvent(e: Event) {
  if (!state.native) return;
  const d = (e as CustomEvent<NativeEvent>).detail;
  if (!d) return;
  if (d.phase === "off") {
    finish(d.reason ?? "lost");
  } else if (d.phase === "waiting") {
    if (state.phoneSeen) awaitNativePhone();
    else update({ phase: "waiting", pairExpiresAt: Date.now() + PAIR_TIMEOUT_MS });
  } else if (d.phase === "connected") {
    clearTimeout(nativeBack);
    update({ phase: "connected", phoneSeen: true, backUntil: undefined });
  }
}

/** The app keeps its session open for the phone; the 30 seconds are kept here. */
function awaitNativePhone() {
  if (state.backUntil) return;
  update({ phase: "waiting", backUntil: Date.now() + BACK_MS });
  clearTimeout(nativeBack);
  nativeBack = setTimeout(() => stopRemote("lost"), BACK_MS);
}

/** What the Android app asks of this page while it runs the session. */
const pageHelpers = {
  /** Whether the point (CSS px) is in a part of the page out of the remote's reach. */
  blockedAt: (x: number, y: number) => blockedAt(x, y),
  /** After a tap here: the field it focused, for the phone to type into, or null. */
  adoptField: () => {
    const o = adoptFocusedField();
    return o.kind === "field" ? { v: o.value, type: o.type, max: o.max } : null;
  },
  setText: (v: string) => setText(String(v ?? "").slice(0, 500)),
  pressEnter: () => pressEnter(),
  activity: () => noteActivity(),
};

function attachNative() {
  (window as unknown as { __careinnRemote?: typeof pageHelpers }).__careinnRemote = pageHelpers;
  window.addEventListener("careinn-remote-native", onNativeEvent);
  onFieldLeft(() => { try { nativeRemote()?.fieldLeft(); } catch { /* app gone */ } });
}

/**
 * Picks up a session the app kept running while this page was away — a
 * tile like YouTube opens its site in the same WebView, and coming back
 * reloads this page.
 */
export function rejoinNativeSession(): void {
  if (state.phase !== "off") return;
  let phase = "off";
  try { phase = nativeRemote()?.currentPhase?.() ?? "off"; } catch { phase = "off"; }
  if (phase !== "waiting" && phase !== "connected") return;
  attachNative();
  update({ phase: "connected", native: true, phoneSeen: true, backUntil: undefined, endReason: undefined });
  if (phase === "waiting") awaitNativePhone();
}

function startNative(opts: { locale: string; color: string }): boolean {
  const n = nativeRemote();
  if (!n || typeof n.startSession !== "function") return false;
  const secret = newSecret();
  let ok = false;
  try { ok = n.startSession(secret, RELAY_URL); } catch { ok = false; }
  if (!ok) return false;
  const fragment = new URLSearchParams({ s: secret, l: opts.locale, c: opts.color.replace("#", "") });
  if (RELAY_URL !== DEFAULT_RELAY_URL) fragment.set("relay", RELAY_URL);
  attachNative();
  update({ native: true, pairUrl: `${window.location.origin}/remote.html#${fragment.toString()}` });
  return true;
}

// ── Either ──

export async function startRemote(opts: { locale: string; color: string }): Promise<void> {
  if (state.phase !== "off") return;
  update({ phase: "starting", phoneSeen: false, backUntil: undefined, native: false, endReason: undefined, pairUrl: undefined });
  try {
    if (startNative(opts)) return;
    const module = await loadLink();
    if (getRemoteState().phase !== "starting" || link) return; // cancelled meanwhile
    startPage(module, opts);
  } catch {
    stopRemote("unreachable");
  }
}

function finish(reason: RemoteEndReason) {
  if (state.phase === "off") return;
  const mine = link;
  link = null;
  clearTimeout(nativeBack);
  onFieldLeft(null);
  resetRemoteInput();
  window.removeEventListener("careinn-remote-native", onNativeEvent);
  mine?.stop(reason);
  update({ phase: "off", phoneSeen: false, backUntil: undefined, native: false, pairUrl: undefined, pairExpiresAt: undefined, endReason: reason });
}

export function stopRemote(reason: RemoteEndReason = "cancelled"): void {
  if (state.phase === "off") return;
  if (state.native) {
    try { nativeRemote()?.stopSession(reason); } catch { /* app gone */ }
  }
  finish(reason);
}
