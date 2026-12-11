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

type Vars = Record<string, string | number | undefined>;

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
