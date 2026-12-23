/**
 * Tablet link: this tablet's connection to its site (dashboard → admin → Sites → Tablet key).
 *
 * - Handshake: the site key, entered once in Settings → server, tells the server which site this tablet belongs to.
 * - Live status (every 30 s and on every change): online, active or standby, patient admitted, first patient login.
 * - Usage: exact open/close times of CareInn screens, TV channels, PDFs (timed here) and of every other Android app
 *   (from Android's own usage log, via the bridge). Kept on the tablet and uploaded once a day at 14:00, and when
 *   the dashboard asks (its Sync buttons broadcast "sync" on careinn-usage:<site>).
 *
 * Server side: supabase/sql/tablet_api.sql in the dashboard repo (tablet_handshake / tablet_heartbeat / tablet_upload_usage).
 * Off unless the Supabase keys are set and a site key is entered.
 */
import { getDeviceInfo, isAndroidApp } from "../utils/androidBridge";

const URL_ = import.meta.env.VITE_POC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_POC_SUPABASE_ANON_KEY as string | undefined;

const SITE_KEY = "careinn-site-key";
const SITE = "careinn-site";
const LOG = "careinn-usage-log";
const OPEN = "careinn-usage-open";
const ANDROID_SINCE = "careinn-usage-android-since";
const FIRST_LOGIN = "careinn-first-login";
const DAILY_AT = "careinn-usage-daily";
/** Hour of the daily upload, on the tablet's own clock. */
const DAILY_HOUR = 14;

export type UsageKind = "app" | "module" | "channel" | "pdf";
export interface UsageRow { kind: UsageKind; source: "system" | "third-party" | "careinn"; name: string; package: string; started_at: string; ended_at: string }

const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) as T : d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } };

export const getSiteKey = () => localStorage.getItem(SITE_KEY) ?? "";
export const getLinkedSite = () => localStorage.getItem(SITE) ?? "";

/** Same serial the device registry uses (admin → Device Inventory). */
function serial(): string {
  const info = getDeviceInfo();
  if (info?.serial) return info.serial;
  if (isAndroidApp() && info?.androidId) return info.androidId;
  const test = new URLSearchParams(location.search).get("remote-test") || sessionStorage.getItem("careinn-remote-test");
  return test || (isAndroidApp() ? "unknown" : "browser");
}

export const deviceSerial = serial;

export async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  if (!URL_ || !KEY) throw new Error("Server not configured");
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const body = await r.text();
  if (!r.ok) {
    let msg = body; try { msg = JSON.parse(body).message ?? body; } catch { /* text */ }
    throw new Error(msg);
  }
  return (body ? JSON.parse(body) : null) as T;
}

/** Checks a site key with the server and saves it. Returns the site id. */
export async function linkSite(key: string): Promise<string> {
  const k = key.trim();
  const res = await rpc<{ site: string }>("tablet_handshake", { p_key: k, p_serial: serial() });
  localStorage.setItem(SITE_KEY, k);
  localStorage.setItem(SITE, res.site);
  void heartbeat();
  listen();
  return res.site;
}

export function unlinkSite() { localStorage.removeItem(SITE_KEY); localStorage.removeItem(SITE); ws?.close(); }

/**
 * Automatic registration: the tablet reports itself to the registry on first open; once an
 * admin marks it Registered in Device Inventory, the server hands over that site's key.
 * The site comes from the registry, whatever hospital is chosen on the tablet. Asked every minute, also once
 * linked, so a tablet an admin moves to another site follows it.
 */
async function claim() {
  if (serial() === "browser" || serial() === "unknown") return;
  try {
    const r = await rpc<{ status: string; site?: string; key?: string }>("tablet_claim", { p_serial: serial() });
    if (r?.status !== "registered" || !r.key || !r.site) return;
    if (getSiteKey() && getLinkedSite() === r.site) return; // already there (a replaced key is handled by the heartbeat)
    if (getSiteKey()) await syncUsage(); // what was recorded so far belongs to the site it is leaving
    localStorage.setItem(SITE_KEY, r.key);
    localStorage.setItem(SITE, r.site);
    window.dispatchEvent(new CustomEvent("careinn-site-linked", { detail: { site: r.site } }));
    void heartbeat();
    if (ws) ws.close(); else listen(); // closing reconnects on the new site
  } catch { /* offline: try again next round */ }
}

// ── Usage spans ──────────────────────────────────────────────────────────────
type Open = Record<string, { kind: UsageKind; name: string; package: string; start: number; seen: number; paused?: boolean }>;

/** Starts timing something; call the returned function when it closes. */
export function openSpan(kind: UsageKind, name: string, pkg = ""): () => void {
  const id = `${kind}:${pkg}:${name}:${Date.now()}`;
  const open = read<Open>(OPEN, {});
  open[id] = { kind, name, package: pkg, start: Date.now(), seen: Date.now() };
  write(OPEN, open);
  return () => closeSpan(id);
}

function closeSpan(id: string, at = Date.now()) {
  const open = read<Open>(OPEN, {});
  const s = open[id]; if (!s) return;
  delete open[id]; write(OPEN, open);
  if (s.paused) return; // its time up to the screen saver is already logged
  if (at - s.start < 1000) return; // ignore taps that open and close at once
  const log = read<UsageRow[]>(LOG, []);
  log.push({ kind: s.kind, source: "careinn", name: s.name, package: s.package, started_at: new Date(s.start).toISOString(), ended_at: new Date(at).toISOString() });
  write(LOG, log.slice(-5000));
}

/**
 * A screen or document left open under the screen saver is not being used: its time stops when the
 * saver starts and a new visit begins on wake. TV keeps counting.
 */
function pauseSpans(standby: boolean) {
  Object.entries(read<Open>(OPEN, {})).forEach(([id, s]) => {
    if (s.kind === "channel" || !!s.paused === standby) return;
    if (standby) closeSpan(id);
    const open = read<Open>(OPEN, {});
    open[id] = { ...s, start: Date.now(), seen: Date.now(), paused: standby };
    write(OPEN, open);
  });
}

/**
 * Spans left open by a reload or power cut end at the last moment the app was seen running. Runs once as
 * the app loads, before anything opens: whatever is still open belongs to the previous run.
 */
Object.entries(read<Open>(OPEN, {})).forEach(([id, s]) => closeSpan(id, s.seen));

function touchOpen() {
  const open = read<Open>(OPEN, {});
  Object.values(open).forEach((s) => { s.seen = Date.now(); });
  write(OPEN, open);
}

/** Everything not yet uploaded: finished spans, still-open spans up to now, and Android apps since the last upload. */
function collect(): { rows: UsageRow[]; androidUntil: number; logged: number } {
  const now = Date.now();
  const rows = [...read<UsageRow[]>(LOG, [])];
  const logged = rows.length;
  Object.values(read<Open>(OPEN, {})).filter((s) => !s.paused).forEach((s) => rows.push({ kind: s.kind, source: "careinn", name: s.name, package: s.package, started_at: new Date(s.start).toISOString(), ended_at: new Date(now).toISOString() }));
  const since = Number(localStorage.getItem(ANDROID_SINCE) || now - 7 * 864e5);
  try {
    const raw = window.AndroidSystem?.getAppUsage?.(String(since));
    const visits = raw ? JSON.parse(raw) as { package: string; name: string; source: string; start: number; end: number }[] : [];
    visits.forEach((v) => rows.push({ kind: "app", source: v.source === "system" ? "system" : "third-party", name: v.name || v.package, package: v.package, started_at: new Date(v.start).toISOString(), ended_at: new Date(v.end).toISOString() }));
  } catch { /* bridge without usage support */ }
  return { rows, androidUntil: now, logged };
}

export interface SyncResult { ok: boolean; rows: number; error?: string }
let syncing: Promise<SyncResult> | null = null;

/** Uploads the usage log. Android apps still open are re-read next time (the server extends the same visit). */
export function syncUsage(): Promise<SyncResult> {
  if (syncing) return syncing;
  syncing = (async () => {
    const key = getSiteKey();
    if (!key) return { ok: false, rows: 0, error: "No site key" };
    const { rows, androidUntil, logged } = collect();
    try {
      // Sent even with nothing new, so the dashboard sees that the tablet answered.
      for (let i = 0; i === 0 || i < rows.length; i += 500) await rpc<number>("tablet_upload_usage", { p_key: key, p_serial: serial(), p_rows: rows.slice(i, i + 500) });
      write(LOG, read<UsageRow[]>(LOG, []).slice(logged)); // finished spans are on the server now; open ones are sent again until they close
      // Keep a 10-minute overlap so an app open across two syncs is read again whole.
      localStorage.setItem(ANDROID_SINCE, String(androidUntil - 10 * 60_000));
      return { ok: true, rows: rows.length };
    } catch (e) {
      return { ok: false, rows: 0, error: e instanceof Error ? e.message : String(e) };
    } finally { syncing = null; }
  })();
  return syncing;
}

/**
 * The daily upload: due once the latest 14:00 has passed without one, so a tablet that was off or
 * offline then sends it as soon as it is back. Tablets spread over two minutes, not all at once.
 */
let dailyRetryAt = 0;
async function dailySync() {
  if (!getSiteKey() || Date.now() < dailyRetryAt) return;
  const due = new Date();
  due.setHours(DAILY_HOUR, 0, [...serial()].reduce((n, c) => n + c.charCodeAt(0), 0) % 120, 0);
  if (due.getTime() > Date.now()) due.setDate(due.getDate() - 1);
  if (Number(localStorage.getItem(DAILY_AT) || 0) >= due.getTime()) return;
  dailyRetryAt = Date.now() + 5 * 60_000;
  if ((await syncUsage()).ok) localStorage.setItem(DAILY_AT, String(Date.now()));
}

// ── Live status ──────────────────────────────────────────────────────────────
let state: "active" | "standby" = "active";
let admitted = false;
let admitRef = "";
let room: string | null = null;

/** The screen saver is standby; anything else is active. */
export function setStandby(standby: boolean) { const s = standby ? "standby" : "active"; if (s !== state) { state = s; pauseSpans(standby); void heartbeat(); } }

/** The patient on this bed: admitted or not, and an id for the admission (first login is kept per admission). */
export function setPatient(isAdmitted: boolean, admissionId: string, roomNo?: string) {
  const changed = isAdmitted !== admitted || admissionId !== admitRef;
  admitted = isAdmitted; admitRef = admissionId; room = roomNo ?? room;
  if (changed) void heartbeat();
}

/** The patient's first sign-in on this tablet for the current admission (onboarding finished). */
export function markFirstLogin() {
  if (!admitted) return;
  const fl = read<{ ref: string; at: string } | null>(FIRST_LOGIN, null);
  if (fl?.ref === admitRef) return;
  write(FIRST_LOGIN, { ref: admitRef, at: new Date().toISOString() });
  void heartbeat();
}

async function heartbeat() {
  const key = getSiteKey(); if (!key) return;
  touchOpen();
  const fl = read<{ ref: string; at: string } | null>(FIRST_LOGIN, null);
  try {
    await rpc("tablet_heartbeat", {
      p_key: key, p_serial: serial(), p_state: state, p_admitted: admitted,
      p_first_login_at: fl && fl.ref === admitRef ? fl.at : null, p_room: room,
      p_app_version: (() => { try { return JSON.parse(window.AndroidSystem?.getAppVersion?.() || "{}").versionName ?? null; } catch { return null; } })(),
    });
  } catch (e) {
    // The site key was replaced or the tablet moved site: drop it and ask again.
    if (/key/i.test(String((e as Error)?.message))) { unlinkSite(); void claim(); }
    /* otherwise offline: the dashboard shows it offline after 90 s */
  }
}

// ── Sync requests from the dashboard ─────────────────────────────────────────
/** Fired when the site's service requests or services changed (detail: what changed), and on every (re)connection (no detail). */
export const REQUESTS_EVENT = "careinn-requests-changed";
let ws: WebSocket | null = null;
function listen() {
  const site = getLinkedSite();
  if (!site || !URL_ || !KEY || ws) return;
  const topic = `realtime:careinn-usage:${site}`, requests = `realtime:careinn-requests:${site}`;
  ws = new WebSocket(`${URL_.replace(/^http/, "ws")}/realtime/v1/websocket?apikey=${encodeURIComponent(KEY)}&vsn=1.0.0`);
  let beat: number | undefined;
  ws.onopen = () => {
    [topic, requests].forEach((t, i) => ws?.send(JSON.stringify({ topic: t, event: "phx_join", ref: `${i + 1}`, join_ref: `${i + 1}`, payload: { config: { broadcast: { self: false }, private: false }, access_token: KEY } })));
    beat = window.setInterval(() => ws?.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: "hb" })), 25_000);
  };
  ws.onmessage = (e) => {
    try {
      const m = JSON.parse(e.data);
      if (m.topic === requests) {
        if (m.event === "broadcast" || (m.event === "phx_reply" && m.ref === "2")) window.dispatchEvent(new CustomEvent(REQUESTS_EVENT, { detail: m.payload?.payload }));
        return;
      }
      const target = m.payload?.payload?.serial as string | undefined;
      if (m.event === "broadcast" && m.payload?.event === "sync" && (!target || target === serial())) void syncUsage();
    } catch { /* ignore */ }
  };
  ws.onclose = () => { clearInterval(beat); ws = null; setTimeout(listen, 5_000); };
}

let started = false;
/** Start at app start. */
export function startTabletLink() {
  if (started || !URL_ || !KEY) return;
  started = true;
  try { window.AndroidSystem?.hasUsageAccess?.(); } catch { /* old app */ }
  if (getSiteKey()) { void heartbeat(); listen(); } else void claim();
  window.setInterval(() => void claim(), 60_000);
  // TV: the native player reports every channel change (including zapping on the remote) and the stop.
  let tv: (() => void) | null = null;
  window.addEventListener("iptv-playing", (e) => {
    const name = ((e as CustomEvent).detail?.channel as string | undefined) || "TV";
    tv?.(); tv = openSpan("channel", name);
  });
  window.addEventListener("iptv-stopped", () => { tv?.(); tv = null; });
  window.setInterval(() => { void heartbeat(); void dailySync(); }, 30_000);
}
