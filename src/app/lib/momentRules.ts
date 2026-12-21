/**
 * Moments rules on the terminal: the "Conditions" a card sets in the dashboard, and fixed-time triggers.
 *
 * A condition looks like  {dischargeInDays} = 1 & ({room} != 12 | {patientName} != "")
 *   values   {param} or a literal (number, word or "quoted text")
 *   compare  = != > < >= <=
 *   join     & (and)  | (or)  ( ) to group
 * A value this screen doesn't know is treated as empty. An empty condition always passes;
 * one that can't be read fails, so a broken rule never shows a card by mistake.
 */

import { deviceSerial } from "./tabletLink";
import { getDeviceInfo, isAndroidApp } from "../utils/androidBridge";

type Vars = Record<string, string | number | undefined>;

/** This screen's current values for conditions (set by the Moments screen, read by the chime). */
let currentVars: Vars = {};
export const setMomentVars = (v: Vars) => { currentVars = v; };
export const momentVars = (): Vars => currentVars;

export function evalCondition(expr: string | undefined, vars: Vars): boolean {
  const src = (expr ?? "").trim();
  if (!src) return true;
  const toks = src.match(/\{[^}]*\}|"[^"]*"|>=|<=|!=|[=<>&|()]|[^\s=<>!&|()"{}]+/g) ?? [];
  let i = 0;
  const value = (): string | number => {
    const t = toks[i++];
    if (t === undefined) throw new Error("end");
    if (t.startsWith("{")) { const v = vars[t.slice(1, -1).trim()]; return v ?? ""; }
    if (t.startsWith('"')) return t.slice(1, -1);
    return t;
  };
  const same = (a: string | number, b: string | number) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  const num = (v: string | number) => (v === "" ? NaN : Number(v));
  const compare = (): boolean => {
    if (toks[i] === "(") { i++; const r = orExpr(); if (toks[i++] !== ")") throw new Error(")"); return r; }
    const a = value();
    const op = toks[i++];
    const b = value();
    switch (op) {
      case "=": return same(a, b);
      case "!=": return !same(a, b);
      case ">": return num(a) > num(b);
      case "<": return num(a) < num(b);
      case ">=": return num(a) >= num(b);
      case "<=": return num(a) <= num(b);
      default: throw new Error("op");
    }
  };
  const andExpr = (): boolean => { let r = compare(); while (toks[i] === "&") { i++; const n = compare(); r = r && n; } return r; };
  const orExpr = (): boolean => { let r = andExpr(); while (toks[i] === "|") { i++; const n = andExpr(); r = r || n; } return r; };
  try {
    const r = orExpr();
    return i === toks.length ? r : false;
  } catch {
    return false;
  }
}

/**
 * Whether a moment is for this screen. No device groups set = every screen. Otherwise the screen's
 * group, as registered in the dashboard (Groupings / CareInn15, published as device_groups by serial),
 * must be one of them; a tablet in no group shows only the every-screen moments.
 * The web version (a browser, not a tablet) is the default: unless it is registered in a group,
 * it shows every moment registered for the site, group-limited ones included.
 * Older moments limited to wards stay hidden, as a screen does not know its ward.
 */
export function forThisScreen(m: { wards?: string[]; groups?: string[] }, deviceGroups: Record<string, { id: string; name: string }> | undefined): boolean {
  if (m.wards?.length) return false;
  if (!m.groups?.length) return true;
  const mine = deviceGroups?.[deviceSerial()];
  if (mine) return m.groups.includes(mine.id);
  return !isAndroidApp() && !getDeviceInfo()?.serial;
}

/** Calls back as each clock minute begins, so a moment's card and its chime start together. Returns stop. */
export function onMinute(cb: () => void): () => void {
  let id: ReturnType<typeof setTimeout>;
  const next = () => { id = setTimeout(() => { cb(); next(); }, 60_000 - (Date.now() % 60_000) + 50); };
  next();
  return () => clearTimeout(id);
}

const GAP_MS = 90_000;
const arrivals = new Map<string, { since: number; seen: number }>();
let watchedAt = 0;

/**
 * Notes which cards have just come due, for the home card and the screen saver alike.
 * Cards already due when the app starts (or after nobody was showing cards) are not new.
 */
export function noteArrivals(ids: string[], now: number): void {
  const watching = now - watchedAt < GAP_MS;
  watchedAt = now;
  for (const id of ids) {
    const a = arrivals.get(id);
    if (a && now - a.seen < GAP_MS) a.seen = now;
    else arrivals.set(id, { since: watching ? now : 0, seen: now });
  }
}

/** When a card came due; 0 once it has had its first turn, or if it isn't new. */
export const arrivedAt = (id: string): number => arrivals.get(id)?.since ?? 0;
export const endFirstTurn = (id: string): void => { const a = arrivals.get(id); if (a) a.since = 0; };

export interface TimeTrigger {
  start?: "event" | "time";
  at?: string;
  end?: string;
  repeat?: "daily" | "weekly" | "date" | "once";
  days?: number[];
  date?: string;
  date_end?: string;
}

const hm = (s: string | undefined) => { const [h, m] = (s || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Whether a fixed-time trigger is showing now. "once" shows on the first day it is due, then never again on this screen. */
export function timeTriggerOn(tr: TimeTrigger, now: Date, key: string): boolean {
  const today = ymd(now);
  if (tr.repeat === "weekly" && !(tr.days ?? []).includes(now.getDay())) return false;
  if (tr.repeat === "date" && (!tr.date || today < tr.date || today > (tr.date_end || tr.date))) return false;
  const from = hm(tr.at || "10:00");
  const to = hm(tr.end || "10:10");
  const minute = now.getHours() * 60 + now.getMinutes();
  const inside = from <= to ? minute >= from && minute < to : minute >= from || minute < to;
  if (!inside) return false;
  if (tr.repeat === "once") {
    const storeKey = `careinn-moment-once:${key}`;
    try {
      const first = localStorage.getItem(storeKey);
      if (first && first !== today) return false;
      if (!first) localStorage.setItem(storeKey, today);
    } catch { /* no storage: show it */ }
  }
  return true;
}
