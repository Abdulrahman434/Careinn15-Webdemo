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
 */
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "../components/ThemeContext";
import { getPrayerTimes } from "../utils/prayerUtils";
import { deviceSerial } from "./tabletLink";
import { followsIdentity } from "./brandIdentity";
import { useMomentsFeed, type MomentsFeed } from "./momentsFeed";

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

/** The images to show now for a kind. Empty = the theme's own look. */
export function imagesNow(kind: Kind, feed: MomentsFeed | null, now: Date, city: string | undefined, serial: string, useLibrary = true): string[] {
  if (!feed) return [];
  const group = feed.settings?.device_groups?.[serial];
  const today = ymd(now);
  const mine = (feed.timed_images ?? [])
    .filter((x) => x.kind === kind && (!x.groups.length || (!!group && x.groups.includes(group.id))))
    .filter((x) => (!x.start_date || today >= x.start_date) && (!x.end_date || today <= x.end_date))
    // A Screen saver moment wins over wallpapers used as one (sent with no updated_at), one set for this screen's
    // group over one for every screen, one with dates over one with none; then the latest saved.
    .sort((a, b) => Number(!!b.updated_at) - Number(!!a.updated_at) || Number(!!b.groups.length) - Number(!!a.groups.length)
      || since(b).localeCompare(since(a)) || b.updated_at.localeCompare(a.updated_at));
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

/** Seconds each image shows while several rotate, from the dashboard's Wallpaper → Configure. */
export const useSlideSeconds = (): number => useMomentsFeed()?.settings?.wallpaper?.slideshow_seconds || 10;

/** CareInn's greeting card: the library wallpapers, rotating. Empty = the theme's own photo. */
export function useGreetingWallpapers(): string[] {
  const feed = useMomentsFeed();
  const { activeConfigId } = useTheme();
  const key = followsIdentity(activeConfigId) ? libraryWallpapers(feed, deviceSerial()).join("\n") : "";
  return useMemo(() => (key ? key.split("\n") : []), [key]);
}
