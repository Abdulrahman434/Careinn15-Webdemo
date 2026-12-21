/**
 * The dashboard's Wallpapers and Screen saver moments: full-screen images, each
 * between a start and an end. Either end is a clock time, a prayer or sunrise, taken
 * from the times the dashboard published for today, else this screen's own calculation.
 * A set can have dates: on them it shows instead of the set with none.
 *
 * With no image for the moment, the library wallpapers of this screen's device
 * group are used, then the hospital's default ones; with none, the theme's own.
 * On CareInn the library wallpapers show in the greeting card instead, and the
 * home background is the one from Identity Settings.
 *
 * The hospital's Backgrounds are the default photo: in the Moments card when no moment is
 * due, and, darkened, behind the screen saver clock when no other screen saver is set.
 */
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../components/ThemeContext";
import { getPrayerTimes } from "../utils/prayerUtils";
import { deviceSerial } from "./tabletLink";
import { followsIdentity } from "./brandIdentity";
import { useMomentsFeed, type FeedTimedImages, type MomentsFeed } from "./momentsFeed";

/** CareInn's own site. Sample tablets of other hospitals read its feed too, but not its wallpapers. */
const CAREINN_SITE = "org-demo";

type Kind = "wallpapers" | "screen-saver";

const minutes = (v: string) => { const [h, m] = v.split(":").map(Number); return h * 60 + (m || 0); };

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** When a set's dates started; "" with no dates, so a set with dates sorts first and the one that started last wins. */
const since = (x: { start_date?: string | null; end_date?: string | null }) => x.start_date || (x.end_date ? "0" : "");

/** "HH:MM", a prayer key (fajr, dhuhr, asr, maghrib, isha) or sunrise as minutes of the day. */
function at(v: string, feed: MomentsFeed, now: Date, city: string | undefined): number | null {
  if (/^\d/.test(v)) return minutes(v);
  const day = ymd(now);
  for (const days of Object.values(feed.api_values ?? {})) {
    const hit = Object.entries(days[day] ?? {}).find(([k]) => k.toLowerCase().endsWith(`.${v}`))?.[1].match(/\d{1,2}:\d{2}/)?.[0];
    if (hit) return minutes(hit);
  }
  const local = (getPrayerTimes(now, city) as unknown as Record<string, Date | undefined>)[v];
  return local ? local.getHours() * 60 + local.getMinutes() : null;
}

/** The sets for this screen today, the one to show first. */
function setsFor(kind: Kind, sets: FeedTimedImages[] | undefined, feed: MomentsFeed, today: string, serial: string): FeedTimedImages[] {
  const group = feed.settings?.device_groups?.[serial];
  return (sets ?? [])
    .filter((x) => x.kind === kind && (!x.groups.length || (!!group && x.groups.includes(group.id))))
    .filter((x) => (!x.start_date || today >= x.start_date) && (!x.end_date || today <= x.end_date))
    // A Screen saver moment wins over wallpapers used as one (sent with no updated_at), one set for this screen's
    // group over one for every screen, one with dates over one with none; then the latest saved.
    .sort((a, b) => Number(!!b.updated_at) - Number(!!a.updated_at) || Number(!!b.groups.length) - Number(!!a.groups.length)
      || since(b).localeCompare(since(a)) || b.updated_at.localeCompare(a.updated_at));
}

export type BackgroundSlot = FeedTimedImages["slots"][number];
/** The hospital's background now: the set picked for this kind of screen, else the TV's. A time with no photo keeps the one before it. */
export function backgroundNow(feed: MomentsFeed | null, now: Date, city: string | undefined, serial: string, forSaver = false): BackgroundSlot | null {
  if (!feed) return null;
  const today = ymd(now), minute = now.getHours() * 60 + now.getMinutes();
  for (const sets of [feed.timed_images, feed.timed_images_tv]) {
    const x = setsFor("wallpapers", sets, feed, today, serial)[0];
    if (!x) continue;
    if (forSaver && x.as_screen_saver === false) continue;
    let best: { slot: BackgroundSlot; on: boolean; ago: number } | null = null;
    for (const slot of x.slots) {
      const from = at(slot.start, feed, now, city), to = at(slot.end, feed, now, city);
      if (from == null || to == null) continue;
      const begun = (minute - from + 1440) % 1440;
      const on = begun < (to - from + 1440) % 1440;
      const ago = on ? begun : (minute - to + 1440) % 1440;
      if (!best || (on && !best.on) || (on === best.on && ago < best.ago)) best = { slot, on, ago };
    }
    if (best) return best.slot;
  }
  return null;
}

/** The images to show now for a kind. Empty = the theme's own look. */
export function imagesNow(kind: Kind, feed: MomentsFeed | null, now: Date, city: string | undefined, serial: string, useLibrary = true): string[] {
  if (!feed) return [];
  const mine = setsFor(kind, feed.timed_images, feed, ymd(now), serial);
  const minute = now.getHours() * 60 + now.getMinutes();
  for (const x of mine) {
    // Where two images overlap, the one that started last shows.
    let best: { image: string; since: number } | null = null;
    for (const s of x.slots) {
      const from = at(s.start, feed, now, city), to = at(s.end, feed, now, city);
      if (from == null || to == null) continue;
      const since = (minute - from + 1440) % 1440;
      const length = (to - from + 1440) % 1440;
      if (since < length && (!best || since < best.since)) best = { image: s.image, since };
    }
    if (best) return [best.image];
  }
  // The usual screen saver stays unless this screen has one of its own.
  if (kind === "screen-saver" && !mine.length) return [];
  return useLibrary ? libraryWallpapers(feed, serial) : [];
}

/** The library wallpapers for this screen: those of its device group, else the default ones. */
export function libraryWallpapers(feed: MomentsFeed | null, serial: string): string[] {
  const group = feed?.settings?.device_groups?.[serial];
  const library = feed?.settings?.wallpaper?.library ?? [];
  const forGroup = group ? library.filter((w) => w.groups.includes(group.name)) : [];
  return (forGroup.length ? forGroup : library.filter((w) => w.is_default)).map((w) => w.url);
}

/** Images for a kind, kept current as the time passes and the dashboard publishes. */
export function useTimedImages(kind: Kind): string[] {
  const feed = useMomentsFeed();
  const { theme, activeConfigId } = useTheme();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  const key = imagesNow(kind, feed, now, theme.location, deviceSerial(), kind === "screen-saver" || (!followsIdentity(activeConfigId) && feed?.site !== CAREINN_SITE)).join("\n");
  return useMemo(() => (key ? key.split("\n") : []), [key]);
}

export interface Saver { photos: string[]; video?: string; /** A background photo used as one: shown darkened. */ backdrop: boolean }
/** What is behind the screen saver clock: a Screen saver moment, else the one uploaded in Wallpaper → Configure, else the hospital's Backgrounds. */
export function saverNow(feed: MomentsFeed | null, now: Date, city: string | undefined, serial: string): Saver {
  if (!feed) return { photos: [], backdrop: false };
  // Wallpapers "also used as the screen saver" are sent with no updated_at: those are a background, not a choice of screen saver.
  if (setsFor("screen-saver", feed.timed_images, feed, ymd(now), serial).some((x) => x.updated_at)) {
    const photos = imagesNow("screen-saver", feed, now, city, serial);
    if (photos.length) return { photos, backdrop: false };
  }
  const page = feed.settings?.wallpaper?.screen_saver;
  if (page?.url) return page.video ? { photos: [], video: page.url, backdrop: false } : { photos: [page.url], backdrop: false };
  const image = backgroundNow(feed, now, city, serial, true)?.image;
  return { photos: image ? [image] : [], backdrop: !!image };
}

export function useSaver(): Saver {
  const feed = useMomentsFeed();
  const { theme } = useTheme();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  const key = JSON.stringify(saverNow(feed, now, theme.location, deviceSerial()));
  return useMemo(() => JSON.parse(key) as Saver, [key]);
}

/** Seconds each image shows while several rotate, from the dashboard's Wallpaper → Configure. */
export const useSlideSeconds = (): number => useMomentsFeed()?.settings?.wallpaper?.slideshow_seconds || 10;

/** CareInn's greeting card: the library wallpapers, rotating. Empty = the theme's own photo. */
export function useGreetingWallpapers(): string[] {
  const feed = useMomentsFeed();
  const { activeConfigId } = useTheme();
  const key = followsIdentity(activeConfigId) ? libraryWallpapers(feed, deviceSerial()).join("\n") : "";
  return useMemo(() => (key ? key.split("\n") : []), [key]);
}
