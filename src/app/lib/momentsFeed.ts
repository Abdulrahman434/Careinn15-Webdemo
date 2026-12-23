/**
 * Moments published from the CareInn dashboard (Moments) for this screen's site.
 *
 * The dashboard writes one row per site to the Supabase "moments_published" table
 * (dashboard/docs/supabase-poc.sql). The site is the one the admin portal assigned to
 * this device in the "devices" registry, else VITE_POC_SITE, else "org-demo".
 * Fetched at app start, then whenever the dashboard broadcasts "sync" on the Realtime
 * topic "careinn-moments:<site>" (after every publish), on reconnect, and when the
 * screen comes back into view — whether or not the screensaver is up; the last good copy is kept in
 * localStorage under "careinn-moments-feed" so the screensaver works offline.
 * Off (null) unless VITE_POC_SUPABASE_URL / VITE_POC_SUPABASE_ANON_KEY are set.
 */
import { getLinkedSite } from "./tabletLink";
import type { FeedIdentity } from "./brandIdentity";
import { useEffect, useState } from "react";
import { getDeviceInfo } from "../utils/androidBridge";

const URL_ = import.meta.env.VITE_POC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_POC_SUPABASE_ANON_KEY as string | undefined;
const DEFAULT_SITE = (import.meta.env.VITE_POC_SITE as string | undefined) || "org-demo";
const CACHE_KEY = "careinn-moments-feed";

export type Lang = "en" | "ar" | "ur";
export type Tri = Partial<Record<Lang, string>>;

/** A card drawn in the dashboard's layout designer: background plus pieces placed in % of the card. */
export interface FeedDesign {
  background: "image" | "video" | "color";
  color: string;
  shade: number;
  boxes: { key: "title" | "subtitle" | "badge" | "action"; show: boolean; x: number; y: number; w: number; size: number; align: "start" | "center" | "end"; color: string }[];
}

export interface FeedCardType {
  id: string;
  /** The card's name in each language; the "name" badge shows it. */
  name?: Tri;
  /** Only for layout "designed". */
  design?: FeedDesign;
  category: "automatic" | "scheduled";
  layout: string;
  source: "manual-schedule" | "recurrence" | "adhan-api" | "his" | "external-feed" | "third-party";
  /** Cards listed and switched together, e.g. "Prayer times". */
  group?: string;
  platforms_allowed: string[];
  definition: {
    /** Source "third-party": shows around the time in a data API variable. offset_min < 0 = before, 0 = at, > 0 = after. */
    api?: { api_id: string; time_var: string; offset_min: number; show_for_min: number };
    trigger?: {
      his_event: string;
      /** event = when the event arrives; time = a fixed window each day (or on dates). */
      start?: "event" | "time";
      at?: string; end?: string;
      repeat?: "daily" | "weekly" | "date" | "once";
      days?: number[]; date?: string; date_end?: string;
      /** e.g. "{dischargeInDays} = 1 & {room} != 12"; empty = always. */
      condition?: string;
      cancel_on?: string[];
      cancel_condition?: string;
    };
    timing?: { time: string; days_of_week: number[]; show_before_min: number; show_for_min: number };
    prayer?: { prayers: string[]; show_before_min: number; show_for_min: number };
    defaults: { title: Tri; subtitle: Tri; image: string; images?: ImageSet; badge: "none" | "event-date" | "today" | "prayer" | "time" | "name"; cta?: FeedCta; video?: string };
    /** People card: up to two people; a person whose name comes back empty is left out. */
    people?: { name: Tri; role: Tri; image: string }[];
  };
}

/** A card's one action. screen = open a CareInn service by key (careme, call, meal-ordering, …). */
export interface FeedCta {
  type: "none" | "screen" | "service" | "stream";
  kind?: "apk" | "url" | "pdf" | "image" | "udp" | "live" | "video";
  target: string;
  label: Tri;
}

export interface FeedMoment {
  id: string;
  card_type_id: string;
  active: boolean;
  priority: "critical" | "high" | "normal" | "low";
  platforms: string[];
  wards: string[];
  /** Device groups this moment shows on; empty = every screen. */
  groups?: string[];
  title: Tri;
  subtitle: Tri;
  image_url: string | null;
  /** Images by shape ("16:9", "4:3", "3:1", "3:4", "9:16", "1:3"); any one fills the others. */
  images?: ImageSet;
  video_url?: string | null;
  /** The hospital's badge for this moment; falls back to the card's. */
  badge?: "none" | "event-date" | "today" | "prayer" | "time" | "name";
  /** The hospital's own name for the card, for the "name" badge. */
  name?: Tri;
  cta?: FeedCta | null;
  /** "brand" (default), "accent" or a hex colour. */
  color?: string;
  time?: string;
  days_of_week?: number[];
  start_date?: string | null;
  end_date?: string | null;
  show_before_min?: number;
  show_for_min?: number;
  /** One soft chime when it starts (lib/momentChime). */
  ring?: boolean;
  /** Only when, e.g. "{gender} = M & {age} >= 40": shown only while true, inside its time. Same rules as card conditions. */
  condition?: string;
  updated_at: string;
}

/** A Wallpapers or Screen saver moment: images with a start and an end (HH:MM, a prayer key or sunrise). */
export interface FeedTimedImages {
  kind: "wallpapers" | "screen-saver";
  groups: string[];
  /** title and subtitle: the message on the image, where staff wrote one. */
  slots: { id: string; image: string; start: string; end: string; title?: Tri; subtitle?: Tri }[];
  /** Wallpapers: also the screen saver, unless a Screen saver moment is on. Missing in older publishes = yes. */
  as_screen_saver?: boolean;
  /** YYYY-MM-DD, both included; missing = open. On its dates it shows before a set with none. */
  start_date?: string | null;
  end_date?: string | null;
  updated_at: string;
}

type Bi = { en: string; ar: string };
export interface FeedbackSurvey {
  /** null: opens on question 1. */
  welcome: { title: Bi; message: Bi } | null;
  /** emoji: the answers are faces, shown without words. */
  questions: (Bi & { emoji: boolean; options: { en: string[]; ar: string[] } })[];
  thanks: { title: Bi; message: Bi };
}
/** One choice on the Feedback page: a survey, a website or a picture (a printed QR code, say). */
export interface FeedbackOption {
  id: string;
  type: "survey" | "link" | "image";
  name: Bi;
  subtitle: Bi;
  /** preset:<name>, or an image link. */
  icon: string;
  survey?: FeedbackSurvey;
  url?: string;
  image?: Bi;
}

export interface MomentsFeed {
  site: string;
  published_at: string;
  settings: { quiet_hours_on?: boolean; quiet_hours_start: string; quiet_hours_end: string; nurse_role_codes?: string[]; rotation?: Partial<Record<FeedMoment["priority"], number | "always">>;
    /** Wallpaper → Configure, and the library images in use. */
    wallpaper?: { show_clock: boolean; show_moments: boolean; slideshow_seconds?: number; library?: { id: string; url: string; groups: string[]; is_default: boolean }[];
      /** The screen saver uploaded in Configure. */
      screen_saver?: { url: string; video: boolean } | null };
    /** The hospital's own name, logos, colours, background and fonts (dashboard Identity Settings). */
    identity?: FeedIdentity;
    /** Device groups by tablet serial. */
    device_groups?: Record<string, { id: string; name: string }>;
    /** What is switched off, by device type (lib/screenSections). */
    sections_hidden?: Record<string, string[]>;
    /** Survey Manager: the active Feedback options in patient order; `updated_at` is empty until the hospital saves its own. */
    feedback?: { updated_at: string; options: FeedbackOption[] };
  } | null;
  timed_images?: FeedTimedImages[];
  /** The TV's own sets. Its Backgrounds are this screen's default photo when nothing else is due (lib/timedImages). */
  timed_images_tv?: FeedTimedImages[];
  /** The hospital's staff photos, by the staff ID the hospital system sends. */
  /** Hospital services in the production portal's package shape; an action opens one with target "package:<package_id>". */
  packages?: { package_id: string; package_name: string | null; type: "APK" | "URL" | "PDF"; url: string | null; package_locale: { language_id: "en" | "ar"; locale_name: string }[] }[];
  staff?: { staff_id: string; role: "doctor" | "nurse" | "other"; name: Tri; photo: string }[];
  cardTypes: FeedCardType[];
  moments: FeedMoment[];
  /** Data API values by API, then day (YYYY-MM-DD), then variable, e.g. api_values["api-aladhan"]["2026-12-11"]["data.timings.Isha"] = "19:07". */
  api_values?: Record<string, Record<string, Record<string, string>>>;
  /** Where the site is (admin → Sites): site.city, site.country, site.lat, site.lng, site.tz. */
  site_vars?: Record<string, string> | null;
}

const headers = () => ({ apikey: KEY!, Authorization: `Bearer ${KEY}` });

function cached(): MomentsFeed | null {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch { return null; }
}

let feed: MomentsFeed | null = cached();
export const getMomentsFeed = () => feed;
const listeners = new Set<(f: MomentsFeed | null) => void>();

async function siteForDevice(): Promise<string> {
  // The site from the tablet key handshake (Settings → Site key) wins over the device registry.
  const linked = getLinkedSite();
  if (linked) return linked;
  const serial = getDeviceInfo()?.serial;
  if (!serial) return DEFAULT_SITE;
  try {
    const r = await fetch(`${URL_}/rest/v1/devices?serial=eq.${encodeURIComponent(serial)}&select=site`, { headers: headers() });
    const rows = r.ok ? await r.json() : [];
    return rows[0]?.site || DEFAULT_SITE;
  } catch { return DEFAULT_SITE; }
}

export async function refreshMomentsFeed(): Promise<void> {
  if (!URL_ || !KEY) return;
  try {
    const site = await siteForDevice();
    const r = await fetch(`${URL_}/rest/v1/moments_published?site=eq.${encodeURIComponent(site)}&select=payload`, { headers: headers() });
    if (!r.ok) return; // keep the last good copy
    const rows = await r.json();
    feed = rows[0]?.payload ?? null;
    if (feed) localStorage.setItem(CACHE_KEY, JSON.stringify(feed));
    else localStorage.removeItem(CACHE_KEY);
    listeners.forEach((l) => l(feed));
  } catch { /* offline — keep the last good copy */ }
}

let started = false;

/** Listen for the dashboard's "sync" broadcast; fetch on every one and on each (re)connect. */
async function listen(): Promise<void> {
  const site = await siteForDevice();
  const topic = `realtime:careinn-moments:${site}`;
  const ws = new WebSocket(`${URL_!.replace(/^http/, "ws")}/realtime/v1/websocket?apikey=${encodeURIComponent(KEY!)}&vsn=1.0.0`);
  const moved = () => { refreshMomentsFeed(); ws.close(); }; // the tablet joined or moved site: reconnect on it
  window.addEventListener("careinn-site-linked", moved);
  let beat: number | undefined;
  ws.onopen = () => {
    ws.send(JSON.stringify({ topic, event: "phx_join", ref: "1", join_ref: "1", payload: { config: { broadcast: { self: false }, private: false }, access_token: KEY } }));
    beat = window.setInterval(() => ws.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: "hb" })), 25_000);
    refreshMomentsFeed(); // anything missed while disconnected
  };
  ws.onmessage = (e) => {
    try {
      const m = JSON.parse(e.data);
      if (m.event === "broadcast" && m.payload?.event === "sync") refreshMomentsFeed();
    } catch { /* ignore */ }
  };
  ws.onclose = () => { window.removeEventListener("careinn-site-linked", moved); clearInterval(beat); setTimeout(listen, 5_000); };
}

/** Start at app start: fetch now and on every sync signal from the dashboard. */
export function startMomentsFeed(): void {
  if (started || !URL_ || !KEY) return;
  started = true;
  refreshMomentsFeed();
  listen();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshMomentsFeed(); });
}

export function useMomentsFeed(): MomentsFeed | null {
  const [f, setF] = useState(feed);
  useEffect(() => {
    listeners.add(setF);
    startMomentsFeed();
    return () => { listeners.delete(setF); };
  }, []);
  return f;
}

export type ImageSet = Partial<Record<string, string>>;
const RATIO: Record<string, number> = { "16:9": 16 / 9, "4:3": 4 / 3, "3:1": 3, "3:4": 3 / 4, "9:16": 9 / 16, "1:3": 1 / 3 };
/** The image for a shape: the one uploaded for it, else the closest shape uploaded, else the fallback. */
export function pickImage(set: ImageSet | undefined, want: string, fallback?: string): string | undefined {
  const have = Object.keys(set ?? {}).filter((k) => set![k] && RATIO[k]);
  if (!have.length) return fallback;
  have.sort((a, b) => Math.abs(Math.log(RATIO[a] / RATIO[want])) - Math.abs(Math.log(RATIO[b] / RATIO[want])));
  return set![have[0]];
}
