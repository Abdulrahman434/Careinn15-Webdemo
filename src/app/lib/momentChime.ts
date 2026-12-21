/**
 * The soft chime of a scheduled moment (dashboard: "Play a soft chime once when it starts").
 * It plays only in the minute the moment starts: not again while it shows, not after a
 * restart, and not for a moment added halfway through. Silent in quiet hours and during a call.
 */
import { getMomentsFeed, type MomentsFeed } from "./momentsFeed";
import { evalCondition, forThisScreen, momentVars, onMinute } from "./momentRules";
import { sip } from "../utils/androidBridge";

const mins = (v: string | undefined) => { const [h, m] = (v || "0:0").split(":").map(Number); return h * 60 + (m || 0); };
const CALL_OVER = ["Idle", "End", "Released", "Error"];

/** The moments with a chime that start in this minute, by the same rules the cards use to show. */
export function chimesNow(feed: MomentsFeed | null, now: Date): string[] {
  if (!feed) return [];
  const minute = now.getHours() * 60 + now.getMinutes();
  const q = feed.settings;
  if (q && q.quiet_hours_on !== false) {
    const from = mins(q.quiet_hours_start), to = mins(q.quiet_hours_end);
    if (from <= to ? minute >= from && minute < to : minute >= from || minute < to) return [];
  }
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return feed.moments.filter((m) => {
    if (!m.ring || !m.active || !m.platforms.includes("bedside") || !forThisScreen(m, feed.settings?.device_groups)) return false;
    const type = feed.cardTypes.find((x) => x.id === m.card_type_id);
    if (!type || !type.platforms_allowed.includes("bedside") || (type.source !== "recurrence" && type.source !== "manual-schedule")) return false;
    const tm = type.definition.timing;
    const days = m.days_of_week ?? tm?.days_of_week ?? [];
    if (days.length && !days.includes(now.getDay())) return false;
    if ((m.start_date && today < m.start_date) || (m.end_date && today > m.end_date)) return false;
    if (m.condition?.trim() && !evalCondition(m.condition, momentVars())) return false;
    const start = mins(m.time ?? tm?.time) - (m.show_before_min ?? tm?.show_before_min ?? 0);
    return ((start % 1440) + 1440) % 1440 === minute;
  }).map((m) => m.id);
}

/** Two quiet bell notes that fade away, about two seconds. */
export async function playChime(): Promise<void> {
  try {
    const ctx = new AudioContext();
    if (ctx.state === "suspended") await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 500))]);
    // Sound not allowed yet (nobody has touched the screen): drop it rather than ring late.
    if (ctx.state !== "running") { void ctx.close(); return; }
    const note = (freq: number, at: number) => {
      const t = ctx.currentTime + at;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 1.7);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.75);
    };
    note(659.25, 0.05);
    note(523.25, 0.4);
    setTimeout(() => void ctx.close(), 2600);
  } catch { /* no sound on this screen */ }
}

let started = false;
/** Start at app start: checks every few seconds, rings at most once a minute however many moments start. */
export function startMomentChime(): void {
  if (started) return;
  started = true;
  let rang = -1;
  const check = () => {
    const now = new Date();
    const stamp = Math.floor(now.getTime() / 60_000);
    if (stamp === rang || !chimesNow(getMomentsFeed(), now).length) return;
    rang = stamp;
    if (CALL_OVER.includes(sip.getCallState())) void playChime();
  };
  onMinute(check);
  setInterval(check, 5_000);
}
