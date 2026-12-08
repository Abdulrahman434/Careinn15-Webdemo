/**
 * Moments published from the CareInn dashboard (Moments) for this screen's site.
 *
 * The dashboard writes one row per site to the Supabase "moments_published" table
 * (dashboard/docs/supabase-poc.sql). The site is the one the admin portal assigned to
 * this device in the "devices" registry, else VITE_POC_SITE, else "org-demo".
 * Refreshed on start and every few minutes; the last good copy is kept in
 * localStorage under "careinn-moments-feed" so the screensaver works offline.
 * Off (null) unless VITE_POC_SUPABASE_URL / VITE_POC_SUPABASE_ANON_KEY are set.
 */
import { useEffect, useState } from "react";
import { getDeviceInfo } from "../utils/androidBridge";

const URL_ = import.meta.env.VITE_POC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_POC_SUPABASE_ANON_KEY as string | undefined;
const DEFAULT_SITE = (import.meta.env.VITE_POC_SITE as string | undefined) || "org-demo";
const CACHE_KEY = "careinn-moments-feed";
const REFRESH_MS = 5 * 60_000;

export type Lang = "en" | "ar" | "ur";
export type Tri = Partial<Record<Lang, string>>;

export interface FeedCardType {
  id: string;
  category: "automatic" | "scheduled";
  layout: string;
  source: "manual-schedule" | "recurrence" | "adhan-api" | "his" | "external-feed";
  platforms_allowed: string[];
  definition: {
    trigger?: { his_event: string };
    timing?: { time: string; days_of_week: number[]; show_before_min: number; show_for_min: number };
    prayer?: { prayers: string[]; show_before_min: number; show_for_min: number };
    defaults: { title: Tri; subtitle: Tri; image: string; badge: "none" | "event-date" | "today" | "prayer" | "time" };
  };
}

export interface FeedMoment {
  id: string;
  card_type_id: string;
  active: boolean;
  priority: "high" | "normal" | "low";
  platforms: string[];
  wards: string[];
  title: Tri;
  subtitle: Tri;
  image_url: string | null;
  time?: string;
  days_of_week?: number[];
  start_date?: string | null;
  end_date?: string | null;
  show_before_min?: number;
  show_for_min?: number;
  updated_at: string;
}

export interface MomentsFeed {
  site: string;
  published_at: string;
  settings: { quiet_hours_start: string; quiet_hours_end: string } | null;
  cardTypes: FeedCardType[];
  moments: FeedMoment[];
}

const headers = () => ({ apikey: KEY!, Authorization: `Bearer ${KEY}` });

function cached(): MomentsFeed | null {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch { return null; }
}

let feed: MomentsFeed | null = cached();
const listeners = new Set<(f: MomentsFeed | null) => void>();

async function siteForDevice(): Promise<string> {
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
export function useMomentsFeed(): MomentsFeed | null {
  const [f, setF] = useState(feed);
  useEffect(() => {
    listeners.add(setF);
    if (!started) {
      started = true;
      setInterval(refreshMomentsFeed, REFRESH_MS);
    }
    refreshMomentsFeed();
    return () => { listeners.delete(setF); };
  }, []);
  return f;
}
