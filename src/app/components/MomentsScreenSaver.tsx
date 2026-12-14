import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Prayer } from "adhan";
import { CalendarDays, Clock, Home, Moon, Tag, X, type LucideIcon } from "lucide-react";
import { useTheme, AMBIENT, MOMENT, TYPE_SCALE, WEIGHT, LEADING, SPACE } from "./ThemeContext";
import { useLocale } from "./i18n";
import { useNurseStore } from "./NurseDataStore";
import { MEAL_WINDOWS } from "./menuData";
import { usePatientInfo } from "../lib/usePatientInfo";
import { useGuestMode } from "../lib/guestMode";
import { useCanvasSize } from "../lib/canvasSize";
import { useMomentsFeed, type FeedDesign, type FeedMoment, type MomentsFeed, pickImage } from "../lib/momentsFeed";
import { apps, iptv, isAndroidApp, type IptvChannel } from "../utils/androidBridge";
import { getPackagesCache } from "../lib/hospitalApi";
import { evalCondition, timeTriggerOn } from "../lib/momentRules";
import {
  getPrayerStatus,
  getPrayerTimes,
  getRelativeTimeString,
  localizeDigits,
  prayerTimeParts,
  PRAYER_NAMES,
} from "../utils/prayerUtils";
import roomPhoto from "../../assets/luxury-patient-room.png";
import corridorPhoto from "../../assets/moments-corridor.webp";
import mealOrderPhoto from "../../assets/moments-meal-order.webp";
import { ORDER_WINDOW_END } from "./orderWindow";

/**
 * The Moments screensaver: the clock and next prayer beside the moment cards
 * the TV shows, one at a time.
 *
 * Moments come from the CareInn dashboard (lib/momentsFeed): the hospital's
 * active bedside moments, each in its own window — scheduled ones by their
 * days and times, prayer by the adhan, and patient ones from this screen's
 * own record (care team; discharge on the day before). Moments limited to
 * wards are left out, since the screen doesn't know its ward yet; HIS-only
 * cards (surgery journey) and feed cards wait for the hospital link.
 *
 * Until the dashboard has published to this site, it shows only the cards
 * it can back with its own data — discharge from the patient record, prayer
 * from the brand's city, the care team, and lunch from the food menu's meal
 * times. Texts are the dashboard's defaults for those cards. Each card shows
 * in the same window the dashboard gives it, so with nothing due the screen is
 * the clock alone. A guest sees no patient cards.
 *
 * Exit matches the ambient screensaver: a double tap or a swipe.
 */

type Lang = "en" | "ar" | "ur";
type Tri = Record<Lang, string>;

const TEXT = {
  now: { en: "now", ar: "الآن", ur: "اب" },
  inMinutes: { en: "in {minutes}", ar: "بعد {minutes}", ur: "{minutes} میں" },
  sinceMinutes: { en: "since {minutes}", ar: "منذ {minutes}", ur: "{minutes} پہلے" },
  careTeamTitle: { en: "Meet your care team", ar: "تعرّف على فريق رعايتك", ur: "اپنی نگہداشت ٹیم سے ملیں" },
  careTeamSub: { en: "With you step by step on your way to recovery", ar: "يرافقانك خطوة بخطوة في رحلة تعافيك", ur: "صحت یابی کے سفر میں قدم بہ قدم آپ کے ساتھ" },
  dischargeToday: { en: "Your discharge is today", ar: "موعد خروجك اليوم بإذن الله", ur: "آپ کا ڈسچارج آج ہے" },
  dischargeTomorrow: { en: "Your discharge is tomorrow", ar: "موعد خروجك غدًا بإذن الله", ur: "آپ کا ڈسچارج کل ہے" },
  dischargeOn: { en: "Your discharge is on {day}", ar: "موعد خروجك يوم {day} بإذن الله", ur: "آپ کا ڈسچارج {day} کو ہے" },
  dischargeSub: { en: "Before you leave: your medicines, nurse instructions and follow-up", ar: "قبل خروجك: أدويتك، وتعليمات الممرضة، وموعد المتابعة", ur: "جانے سے پہلے: دوائیں، نرس کی ہدایات اور فالو اپ" },
  prayerIn: { en: "{prayer} prayer in {minutes} min", ar: "صلاة {prayer} بعد {minutes} دقيقة", ur: "{prayer} کی نماز {minutes} منٹ میں" },
  prayerNow: { en: "{prayer} prayer time has started", ar: "دخل وقت صلاة {prayer}", ur: "{prayer} کی نماز کا وقت ہو گیا" },
  prayerSince: { en: "{minutes} ago", ar: "منذ {minutes}", ur: "{minutes} پہلے" },
  prayerSub: { en: "Pray as you are able", ar: "صلِّ على قدر استطاعتك", ur: "اپنی استطاعت کے مطابق نماز ادا کریں" },
  mealTitle: { en: "Your meal is on its way", ar: "وجبتك في الطريق إليك", ur: "آپ کا کھانا آ رہا ہے" },
  mealSub: { en: "Lunch will be served in your room shortly", ar: "سيُقدَّم الغداء في غرفتك بعد قليل", ur: "دوپہر کا کھانا جلد آپ کے کمرے میں پیش کیا جائے گا" },
} satisfies Record<string, Tri>;

/* The dashboard's windows for these cards, in minutes. */
/** The prayer card is standard: 10 min before the adhan and 10 min after. */
const PRAYER_BEFORE = 10;
const PRAYER_AFTER = 10;
const MEAL_BEFORE = 10;
const MEAL_AFTER = 20;
const DISCHARGE_DAYS = 3;
/** Meal-ordering moment: from 4 pm until the order window closes (ORDER_WINDOW_END). */
const MEAL_ORDER_FROM = 16;

/* Burn-in guard: the clock and the card swap sides every 3 minutes. */
const SWAP_EVERY_MS = 180_000;
// Bedside touch panels report taps late and unevenly; 400 ms missed real double taps.
const DOUBLE_TAP_MS = 650;
const SWIPE_PX = 80;

interface Person { name: string; role: string; photo?: string }
interface BadgeView { icon: LucideIcon; pre?: string; big: string; small?: string }
export interface Shown {
  id: string;
  layout: "people" | "photo" | "designed";
  design?: FeedDesign;
  video?: string;
  title: string;
  subtitle: string;
  image?: string;
  /** Images by shape; a wide spot asks for 3:1. */
  images?: Record<string, string | undefined>;
  color?: string;
  badge?: BadgeView;
  people?: Person[];
  action?: { type: "screen" | "service" | "stream"; kind?: string; target: string; label: string };
  priority?: FeedMoment["priority"];
}

/** "12 Dec 2026", "20261212" or ISO, as a local date. */
function parseDay(value: string): Date | null {
  const v = (value || "").trim();
  if (!v) return null;
  const m = v.match(/^(\d{4})(\d{2})(\d{2})/);
  const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

function daysBetween(from: Date, to: Date) {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime();
  const b = new Date(to.getFullYear(), to.getMonth(), to.getDate()).getTime();
  return Math.round((b - a) / 86_400_000);
}

function dateLocale(locale: string) {
  // "ar-SA" alone formats in the Hijri calendar.
  return locale === "ar" ? "ar-SA-u-ca-gregory" : locale === "ur" ? "ur-PK" : "en-GB";
}

function useBuiltInMoments(now: Date): Shown[] {
  const { theme } = useTheme();
  const { t, locale } = useLocale();
  const { careTeam } = useNurseStore();
  const { displayDischarge } = usePatientInfo();
  const { isGuest } = useGuestMode();
  const pick = (x: Tri) => x[locale as Lang] || x.en;
  const loc = dateLocale(locale);
  const list: Shown[] = [];

  const discharge = isGuest ? null : parseDay(displayDischarge);
  const days = discharge ? daysBetween(now, discharge) : -1;
  if (discharge && days >= 0 && days <= DISCHARGE_DAYS) {
    const weekday = discharge.toLocaleDateString(loc, { weekday: "long" });
    list.push({
      id: "discharge",
      layout: "photo",
      image: corridorPhoto,
      title: days === 0 ? pick(TEXT.dischargeToday)
        : days === 1 ? pick(TEXT.dischargeTomorrow)
        : pick(TEXT.dischargeOn).replace("{day}", weekday),
      subtitle: pick(TEXT.dischargeSub),
      badge: {
        icon: Home,
        big: discharge.toLocaleDateString(loc, { day: "numeric" }),
        pre: `${weekday} ·`,
        small: discharge.toLocaleDateString(loc, { month: "long" }),
      },
    });
  }

  const status = getPrayerStatus(now, theme.location);
  // Rounded down, as the "in 12m" under the clock is.
  const toNext = Math.floor((status.targetTime.getTime() - now.getTime()) / 60_000);
  const sinceCurrent = Math.floor((now.getTime() - status.currentTime.getTime()) / 60_000);
  const prayer =
    toNext >= 0 && toNext <= PRAYER_BEFORE
      ? { key: status.next === Prayer.None ? Prayer.Fajr : status.next, at: status.targetTime, minutes: toNext }
      : status.current !== Prayer.None && sinceCurrent >= 0 && sinceCurrent < PRAYER_AFTER
        ? { key: status.current, at: status.currentTime, minutes: 0, since: sinceCurrent }
        : null;
  if (prayer) {
    const raw = t(PRAYER_NAMES[prayer.key]);
    const name = locale === "en" ? raw.charAt(0) + raw.slice(1).toLowerCase() : raw;
    list.push({
      id: `prayer-${prayer.key}`,
      layout: "photo",
      image: roomPhoto,
      title: (prayer.minutes > 0 ? pick(TEXT.prayerIn) : pick(TEXT.prayerNow))
        .replace("{prayer}", name)
        .replace("{minutes}", localizeDigits(String(prayer.minutes), locale)),
      subtitle: "since" in prayer ? pick(TEXT.prayerSince).replace("{minutes}", minutesText(Math.max(1, prayer.since as number), locale)) : pick(TEXT.prayerSub),
      badge: { icon: Moon, big: prayerTimeParts(prayer.at, locale, t).time, small: name },
    });
  }

  const team = isGuest ? [] : careTeam.filter((m) => m.visible).slice(0, 2);
  if (team.length) {
    list.push({
      id: "care-team",
      layout: "people",
      title: pick(TEXT.careTeamTitle),
      subtitle: pick(TEXT.careTeamSub),
      people: team.map((m) => ({ name: t(m.nameKey), role: t(m.roleKey), photo: m.img })),
    });
  }

  /* Tomorrow's meal ordering, while the kitchen's window is open (4 pm until it closes at 8 pm). */
  const hour = now.getHours();
  if (!isGuest && hour >= MEAL_ORDER_FROM && hour < ORDER_WINDOW_END) {
    const closes = new Date(now);
    closes.setHours(ORDER_WINDOW_END, 0, 0, 0);
    const at = prayerTimeParts(closes, locale, t);
    list.push({
      id: "meal-order",
      layout: "photo",
      image: mealOrderPhoto,
      title: t("food.remind.open.title"),
      subtitle: t("food.remind.open.body", `${at.time} ${at.period}`),
      badge: { icon: Clock, big: at.time, small: at.period },
      action: { type: "screen", target: "meal-ordering", label: t("toast.meal.orderNow") },
    });
  }

  const lunchAt = new Date(now);
  lunchAt.setHours(MEAL_WINDOWS.lunch.hours[0], 0, 0, 0);
  const toLunch = (lunchAt.getTime() - now.getTime()) / 60_000;
  if (!isGuest && toLunch <= MEAL_BEFORE && toLunch > -MEAL_AFTER) {
    list.push({
      id: "lunch",
      layout: "photo",
      image: "/assets/meals/lunch.webp",
      title: pick(TEXT.mealTitle),
      subtitle: pick(TEXT.mealSub),
      badge: { icon: Clock, big: prayerTimeParts(lunchAt, locale, t).time },
    });
  }

  return list;
}

const hm = (v: string) => { const [h, m] = (v || "0:0").split(":").map(Number); return h * 60 + m; };
const inWindow = (t: number, from: number, to: number) => (from <= to ? t >= from && t < to : t >= from || t < to);
const PRIORITY = { critical: 0, high: 1, normal: 2, low: 3 } as const;
const PRAYER_KEY: Record<string, string> = { fajr: Prayer.Fajr, dhuhr: Prayer.Dhuhr, asr: Prayer.Asr, maghrib: Prayer.Maghrib, isha: Prayer.Isha };

/** The moments this site's dashboard published, as due right now on this screen. */
/** A card's colour, set per moment in the dashboard: "brand" (default, the hospital theme), "accent", or a set colour. */
export function useCardTheme(color?: string) {
  const { theme } = useTheme();
  if (!color || color === "brand") return theme;
  const c = color === "accent" ? theme.accent : color;
  return { ...theme, primary: c, primaryDark: c };
}

type Action = NonNullable<Shown["action"]>;
/** "package:<package_id>" points to a hospital service. Match the terminal's app list by id, then Android package, then name. */
export function resolveService(a: Action, packages: MomentsFeed["packages"]): Action | null {
  const m = /^(?:package|service):(.+)$/.exec(a.target);
  if (!m) return a;
  const ref = packages?.find((x) => x.package_id === m[1]);
  if (!ref) return null;
  const n = (v: string | null | undefined) => (v ?? "").trim().toLowerCase();
  const en = ref.package_locale.find((l) => l.language_id === "en")?.locale_name;
  const ar = ref.package_locale.find((l) => l.language_id === "ar")?.locale_name;
  const list = getPackagesCache().filter((p) => p.type === ref.type);
  const pkg = list.find((p) => String(p.id) === ref.package_id)
    ?? (ref.package_name ? list.find((p) => p.packageName === ref.package_name) : undefined)
    ?? list.find((p) => (!!en && n(p.nameEn) === n(en)) || (!!ar && p.nameAr === ar));
  if (ref.type === "APK") { const name = pkg?.packageName ?? ref.package_name; return name ? { ...a, kind: "apk", target: name } : null; }
  if (ref.type === "PDF") return pkg?.pdfUrl ? { ...a, kind: "pdf", target: pkg.pdfUrl } : null;
  const url = pkg?.url || ref.url;
  return url ? { ...a, kind: "url", target: url } : null;
}

function useFeedMoments(feed: MomentsFeed | null, now: Date): Shown[] | null {
  const { theme } = useTheme();
  const { t, locale } = useLocale();
  const { careTeam } = useNurseStore();
  const { displayName, displayRoom, displayDischarge } = usePatientInfo();
  const { isGuest } = useGuestMode();
  if (!feed) return null;
  const lang = locale as Lang;
  const loc = dateLocale(locale);
  const minute = now.getHours() * 60 + now.getMinutes();
  const q = feed.settings;
  if (q && inWindow(minute, hm(q.quiet_hours_start), hm(q.quiet_hours_end))) return [];

  const team = isGuest ? [] : careTeam.filter((m) => m.visible).slice(0, 2);
  const people = team.map((m) => ({ name: t(m.nameKey), role: t(m.roleKey), photo: m.img }));
  // Who is the nurse and who is the doctor, by role rather than by order.
  const nurse = team.find((m) => /nurse/i.test(m.roleKey));
  const doctor = team.find((m) => /doctor|physician/i.test(m.roleKey));
  // Photos come from the hospital's Staff photos list: by staff ID, else by name; none → initials.
  const listed = (id: string, name: string) => {
    const s = feed.staff?.find((x) => (id && x.staff_id === id) || (name && (x.name.en === name || x.name.ar === name)));
    return s ? { name: s.name[lang] || s.name.en, photo: s.photo } : null;
  };
  const nurseName = nurse ? t(nurse.nameKey) : "";
  const doctorName = doctor ? t(doctor.nameKey) : "";
  const nurseListed = nurse ? listed(nurse.id, nurseName) : null;
  const doctorListed = doctor ? listed(doctor.id, doctorName) : null;
  const staff = {
    nurseName: nurseListed?.name || nurseName, nurseImage: nurseListed?.photo || nurse?.img || "", nurseId: nurse?.id ?? "",
    doctorName: doctorListed?.name || doctorName, doctorImage: doctorListed?.photo || doctor?.img || "", doctorId: doctor?.id ?? "",
  };
  const discharge = isGuest ? null : parseDay(displayDischarge);
  const dischargeIn = discharge ? daysBetween(now, discharge) : -1;
  const status = getPrayerStatus(now, theme.location);
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const out: { shown: Shown; rank: number; at: string }[] = [];
  for (const m of feed.moments) {
    const type = feed.cardTypes.find((x) => x.id === m.card_type_id);
    if (!type || !m.active || !m.platforms.includes("bedside") || !type.platforms_allowed.includes("bedside")) continue;
    if (m.wards.length || m.groups?.length) continue; // this screen does not know its ward or device groups yet
    const d = type.definition;
    let badge: BadgeView | undefined;
    let prayerName = "";
    let minutes = 0;
    let fixed: { title: string; subtitle: string } | null = null;
    let countdown = "";

    if (type.source === "his") {
      if (isGuest) continue;
      const tr = d.trigger;
      // Values a condition can use, from what this screen knows about the patient.
      const vars = {
        patientName: displayName, room: displayRoom, dischargeInDays: dischargeIn >= 0 ? dischargeIn : "",
        dischargeDate: discharge ? `${discharge.getFullYear()}-${String(discharge.getMonth() + 1).padStart(2, "0")}-${String(discharge.getDate()).padStart(2, "0")}` : "", nurseName: staff.nurseName, doctorName: staff.doctorName, nurseId: staff.nurseId, doctorId: staff.doctorId,
      };
      if (tr && !evalCondition(tr.condition, vars)) continue;
      if (type.layout === "people") { if (!d.people?.length && !people.length) continue; }
      else if (tr?.start === "time") { if (!timeTriggerOn(tr, now, m.id)) continue; }
      else if (tr?.his_event === "A16") { if (!discharge || dischargeIn !== 1) continue; }
      else continue; // other hospital events need the event stream, which this screen doesn't receive yet
    } else if (type.source === "adhan-api") {
      // Standard card: fixed window and wording; the hospital only turns it on.
      const p = { prayers: d.prayer?.prayers ?? [], show_before_min: PRAYER_BEFORE, show_for_min: PRAYER_AFTER };
      const toNext = Math.floor((status.targetTime.getTime() - now.getTime()) / 60_000);
      const since = Math.floor((now.getTime() - status.currentTime.getTime()) / 60_000);
      const hit = toNext >= 0 && toNext <= p.show_before_min
        ? { key: status.next === Prayer.None ? Prayer.Fajr : status.next, at: status.targetTime, minutes: toNext }
        : status.current !== Prayer.None && since >= 0 && since < p.show_for_min
          ? { key: status.current, at: status.currentTime, minutes: 0 } : null;
      if (!hit || (p.prayers.length && !p.prayers.some((k) => PRAYER_KEY[k] === hit.key))) continue;
      const raw = t(PRAYER_NAMES[hit.key]);
      prayerName = locale === "en" ? raw.charAt(0) + raw.slice(1).toLowerCase() : raw;
      minutes = hit.minutes;
      badge = { icon: Moon, big: prayerTimeParts(hit.at, locale, t).time, small: prayerName };
      fixed = hit.minutes > 0
        ? { title: (TEXT.prayerIn[lang] || TEXT.prayerIn.en).replace("{prayer}", prayerName).replace("{minutes}", localizeDigits(String(minutes), locale)), subtitle: (TEXT.prayerSub[lang] || TEXT.prayerSub.en) }
        : { title: (TEXT.prayerNow[lang] || TEXT.prayerNow.en).replace("{prayer}", prayerName), subtitle: (TEXT.prayerSince[lang] || TEXT.prayerSince.en).replace("{minutes}", minutesText(Math.max(1, since), locale)) };
    } else if (type.source === "third-party") {
      // Time from the published API values for today; for a prayer with none, this screen's own calculation.
      const a = d.api; if (!a) continue;
      let at = /^\d{1,2}:\d{2}$/.test(a.time_var) ? a.time_var : (feed.api_values?.[a.api_id]?.[today]?.[a.time_var] ?? "").match(/\d{1,2}:\d{2}/)?.[0] ?? "";
      const key = (a.time_var.split(".").pop() ?? "").toLowerCase();
      if (!at && ["fajr", "dhuhr", "asr", "maghrib", "isha"].includes(key)) {
        const local = (getPrayerTimes(now, theme.location) as unknown as Record<string, Date>)[key];
        if (local) at = `${local.getHours()}:${String(local.getMinutes()).padStart(2, "0")}`;
      }
      if (!at) continue;
      const atMin = hm(at);
      const from = atMin + a.offset_min, to = from + a.show_for_min;
      if (!inWindow(minute, ((from % 1440) + 1440) % 1440, ((to % 1440) + 1440) % 1440)) continue;
      const left = atMin - minute;
      const n = Math.abs(left);
      countdown = n === 0 ? (TEXT.now[lang] || TEXT.now.en)
        : (left > 0 ? (TEXT.inMinutes[lang] || TEXT.inMinutes.en) : (TEXT.sinceMinutes[lang] || TEXT.sinceMinutes.en)).replace("{minutes}", minutesText(n, locale));
      const when = new Date(now); when.setHours(Math.floor(atMin / 60), atMin % 60, 0, 0);
      if ((m.badge ?? d.defaults.badge) === "time" || (m.badge ?? d.defaults.badge) === "prayer") badge = { icon: type.group ? Moon : Clock, big: prayerTimeParts(when, locale, t).time };
    } else if (type.source === "external-feed") {
      continue;
    } else {
      const time = m.time ?? d.timing?.time ?? "00:00";
      const days = m.days_of_week ?? d.timing?.days_of_week ?? [];
      if (days.length && !days.includes(now.getDay())) continue;
      if (m.start_date && today < m.start_date) continue;
      if (m.end_date && today > m.end_date) continue;
      const at = hm(time);
      const from = at - (m.show_before_min ?? d.timing?.show_before_min ?? 0);
      const to = at + (m.show_for_min ?? d.timing?.show_for_min ?? 20);
      if (!inWindow(minute, ((from % 1440) + 1440) % 1440, ((to % 1440) + 1440) % 1440)) continue;
      const when = new Date(now);
      when.setHours(Math.floor(at / 60), at % 60, 0, 0);
      if ((m.badge ?? d.defaults.badge) === "time") badge = { icon: Clock, big: prayerTimeParts(when, locale, t).time };
    }

    if (!badge && (m.badge ?? d.defaults.badge) === "event-date" && discharge) {
      const weekday = discharge.toLocaleDateString(loc, { weekday: "long" });
      badge = { icon: Home, big: discharge.toLocaleDateString(loc, { day: "numeric" }), pre: `${weekday} ·`, small: discharge.toLocaleDateString(loc, { month: "long" }) };
    } else if (!badge && (m.badge ?? d.defaults.badge) === "today") {
      badge = { icon: CalendarDays, big: now.toLocaleDateString(loc, { day: "numeric" }), pre: `${now.toLocaleDateString(loc, { weekday: "long" })} ·`, small: now.toLocaleDateString(loc, { month: "long" }) };
    } else if (!badge && (m.badge ?? d.defaults.badge) === "name") {
      const name = m.name?.[lang] || type.name?.[lang] || m.name?.en || type.name?.en || "";
      if (name) badge = { icon: Tag, big: name };
    }

    // The dashboard's tokens, filled from this screen's own record.
    const cta = m.cta ?? d.defaults.cta;
    const text = (own: Partial<Tri> | undefined, def: Partial<Tri> | undefined) =>
      (own?.[lang] || def?.[lang] || own?.en || def?.en || "")
        .replace(/\{patientName\}/g, displayName)
        .replace(/\{room\}/g, localizeDigits(displayRoom, locale))
        .replace(/\{(nurseName|nurseImage|nurseId|doctorName|doctorImage|doctorId)\}/g, (_, k: keyof typeof staff) => staff[k])
        .replace(/\{dischargeDate\}/g, discharge ? discharge.toLocaleDateString(loc, { day: "numeric", month: "long" }) : "")
        .replace(/\{prayer\}/g, prayerName)
        .replace(/\{minutes\}/g, localizeDigits(String(minutes), locale))
        .replace(/\s+([،,.!؟?])/g, "$1")
        .replace(/[\s،,]+$/, "")
        .trim();

    // People card: each person from the card's slots; empty names are left out, and with nobody the card is skipped.
    const shownPeople = type.layout !== "people" ? undefined
      : d.people?.length
        ? d.people.map((p) => ({ name: text(p.name, p.name).trim(), role: text(p.role, p.role).trim(), photo: text({ en: p.image }, { en: p.image }).trim() || undefined })).filter((p) => p.name)
        : people;
    if (shownPeople && !shownPeople.length) continue;
    out.push({
      rank: PRIORITY[m.priority] * 10 + (type.category === "automatic" ? 0 : 1),
      at: m.updated_at,
      shown: {
        id: m.id,
        priority: m.priority,
        layout: type.layout === "people" ? "people" : type.layout === "designed" && type.design ? "designed" : "photo",
        design: type.design,
        video: m.video_url || d.defaults.video || undefined,
        title: fixed ? fixed.title : text(m.title, d.defaults.title).replace(/\{countdown\}/g, countdown),
        subtitle: fixed ? fixed.subtitle : text(m.subtitle, d.defaults.subtitle).replace(/\{countdown\}/g, countdown),
        images: m.images && Object.keys(m.images).length ? m.images : d.defaults.images,
        image: pickImage(m.images && Object.keys(m.images).length ? m.images : d.defaults.images, "16:9", m.image_url || d.defaults.image || undefined),
        color: m.color,
        badge,
        people: shownPeople,
        action: cta && cta.type !== "none" && cta.target ? { type: cta.type, kind: cta.kind, target: cta.target, label: text(cta.label, cta.label) } : undefined,
      },
    });
  }
  return out.sort((a, b) => a.rank - b.rank || b.at.localeCompare(a.at)).map((x) => x.shown);
}

/**
 * Which moment is on screen. Each stays for its priority's rotation time, set in the
 * dashboard (Moments → Rotation; minutes); "always" pins it: while any pinned moment is
 * due only those show. No rotation published: MOMENT.rotateMs for every card.
 */
export function useMomentRotation(moments: Shown[]) {
  const rotation = useMomentsFeed()?.settings?.rotation;
  const time = (m: Shown) => (m.priority && rotation?.[m.priority]) || MOMENT.rotateMs / 60_000;
  const pinned = moments.filter((m) => time(m) === "always");
  const list = pinned.length ? pinned : moments;
  const [index, setIndex] = useState(0);
  const n = list.length;
  const at = n ? index % n : 0;
  const active = n ? list[at] : null;
  const t = active ? time(active) : "always";
  const ms = t === "always" ? MOMENT.rotateMs : t * 60_000;
  // Restarts on every change, so a swipe gets a full turn before the next one.
  useEffect(() => {
    if (n < 2) return;
    const id = setTimeout(() => setIndex((i) => i + 1), ms);
    return () => clearTimeout(id);
  }, [index, n, ms]);
  const go = (step: number) => setIndex((i) => ((i % n) + step + n) % n);
  return { list, at, active, go };
}

export function useMoments(now: Date): Shown[] {
  const feed = useMomentsFeed();
  const fromFeed = useFeedMoments(feed, now);
  const builtIn = useBuiltInMoments(now);
  return fromFeed ?? builtIn;
}

const clamp = (lines: number): CSSProperties => ({
  display: "-webkit-box",
  WebkitLineClamp: lines,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
});

function Avatar({ person, size }: { person: Person; size: number }) {
  const { theme } = useTheme();
  const [broken, setBroken] = useState(false);
  const initials = person.name.replace(/^(Dr\.?|د\.)\s*/i, "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div
      className="flex items-center justify-center overflow-hidden shrink-0"
      style={{ width: size, height: size, borderRadius: "50%", border: MOMENT.palette.ring, background: MOMENT.palette.text, boxShadow: MOMENT.palette.lift }}
    >
      {person.photo && !broken ? (
        <img src={person.photo} alt="" onError={() => setBroken(true)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <span style={{ color: theme.primary, fontWeight: WEIGHT.bold, fontSize: size * 0.34 }}>{initials}</span>
      )}
    </div>
  );
}

/** One moment at the card's own 675 × 380. */
function MomentCard({ moment, onAction }: { moment: Shown; onAction: (a: NonNullable<Shown["action"]>) => void }) {
  const theme = useCardTheme(moment.color);
  const { fontFamily, dir } = useLocale();
  const P = MOMENT.palette;
  const S = MOMENT.size;
  const base: CSSProperties = {
    width: MOMENT.card.width,
    height: MOMENT.card.height,
    borderRadius: S.radius,
    overflow: "hidden",
    position: "relative",
    fontFamily,
    boxShadow: P.shadow,
    textAlign: "start",
  };
  const title = (
    <div style={{ color: P.text, fontSize: S.title, fontWeight: WEIGHT.bold, lineHeight: LEADING.tight, ...clamp(2) }}>
      {moment.title}
    </div>
  );
  const action = moment.action;
  const button = action && action.label && (
    <button
      type="button"
      // Own the press, so it doesn't count as a tap toward closing the screen saver.
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); onAction(action); }}
      style={{ alignSelf: "flex-start", marginTop: SPACE[2], padding: `${SPACE[1]} ${SPACE[3]}`, borderRadius: "999px", border: "none", background: theme.primary, color: P.text, fontFamily, fontSize: S.badgeBig, fontWeight: WEIGHT.bold, boxShadow: P.lift, cursor: "pointer" }}
    >
      {action.label}
    </button>
  );
  const subtitle = (size: string) => (
    <>
      {moment.subtitle && (
        <div style={{ color: P.textSoft, fontSize: size, lineHeight: LEADING.compact, marginTop: SPACE[1], ...clamp(2) }}>
          {moment.subtitle}
        </div>
      )}
      {button}
    </>
  );

  if (moment.layout === "people") {
    const people = moment.people ?? [];
    return (
      <div dir={dir} className="flex" style={base}>
        <div
          className="flex flex-col items-center justify-center"
          style={{ width: S.panel, gap: SPACE[2], padding: SPACE[2], background: `linear-gradient(160deg, ${theme.primary}, ${theme.primaryDark})` }}
        >
          {people.map((p) => (
            <div key={p.name} className="flex flex-col items-center text-center">
              <Avatar person={p} size={people.length > 1 ? S.avatar : S.avatarSolo} />
              <div style={{ color: P.text, fontWeight: WEIGHT.bold, fontSize: S.personName, marginTop: SPACE[1], lineHeight: LEADING.snug }}>{p.name}</div>
              <div style={{ color: P.textSoft, fontSize: S.personRole, lineHeight: LEADING.snug }}>{p.role}</div>
            </div>
          ))}
        </div>
        <div className="flex-1 flex flex-col" style={{ background: P.glass, padding: S.panelPad }}>
          {title}
          {subtitle(S.peopleSubtitle)}
        </div>
      </div>
    );
  }

  const Icon = moment.badge?.icon;
  if (moment.layout === "designed" && moment.design) {
    // Positions and sizes come from the dashboard's layout designer (card pixels), not from this file.
    const D = moment.design;
    const col = (c: string) => (c === "brand" ? theme.primary : c);
    return (
      <div dir={dir} style={{ ...base, background: D.background === "color" ? col(D.color) : P.photoBase }}>
        {D.background === "image" && moment.image && <CardPhoto key={moment.image} src={moment.image} />}
        {D.background === "video" && moment.video && (
          <video key={moment.video} src={moment.video} autoPlay muted loop playsInline className="absolute inset-0" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
        {D.background !== "color" && D.shade > 0 && <div className="absolute inset-0" style={{ background: `rgba(8,12,20,${D.shade})` }} />}
        {D.boxes.filter((b) => b.show).map((b) => {
          const pos: CSSProperties = { position: "absolute", left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, display: "flex",
            justifyContent: b.align === "center" ? "center" : b.align === "end" ? "flex-end" : "flex-start", textAlign: b.align === "center" ? "center" : b.align };
          if (b.key === "title") return moment.title ? <div key={b.key} style={pos}><div style={{ color: col(b.color), fontSize: b.size, fontWeight: WEIGHT.bold, lineHeight: LEADING.tight, ...clamp(2) }}>{moment.title}</div></div> : null;
          if (b.key === "subtitle") return moment.subtitle ? <div key={b.key} style={pos}><div style={{ color: col(b.color), fontSize: b.size, lineHeight: LEADING.compact, ...clamp(2) }}>{moment.subtitle}</div></div> : null;
          if (b.key === "badge") return moment.badge && Icon ? (
            <div key={b.key} style={pos}>
              <div className="flex items-center" style={{ gap: SPACE[1], height: b.size * 2, padding: `0 ${b.size * 0.8}px`, borderRadius: "999px", background: theme.primary, color: col(b.color), boxShadow: P.lift }}>
                <Icon size={b.size * 0.9} />
                {moment.badge.pre && <span style={{ fontSize: b.size * 0.75, fontWeight: WEIGHT.medium }}>{moment.badge.pre}</span>}
                <span style={{ fontSize: b.size, fontWeight: WEIGHT.bold }}>{moment.badge.big}</span>
                {moment.badge.small && <span style={{ fontSize: b.size * 0.75, fontWeight: WEIGHT.medium }}>{moment.badge.small}</span>}
              </div>
            </div>
          ) : null;
          return action && action.label ? (
            <div key={b.key} style={pos}>
              <button type="button" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onAction(action); }}
                style={{ padding: `${SPACE[1]} ${SPACE[3]}`, borderRadius: "999px", border: "none", background: col(b.color), color: P.text, fontFamily, fontSize: b.size, fontWeight: WEIGHT.bold, boxShadow: P.lift, cursor: "pointer" }}>
                {action.label}
              </button>
            </div>
          ) : null;
        })}
      </div>
    );
  }
  return (
    <div dir={dir} style={{ ...base, background: P.photoBase }}>
      {moment.image && <CardPhoto key={moment.image} src={moment.image} />}
      <div className="absolute inset-0" style={{ background: P.photoFade }} />
      {moment.badge && Icon && (
        <div
          className="absolute flex items-center"
          style={{
            top: S.badgeTop,
            insetInlineStart: S.badgeStart,
            gap: SPACE[1],
            height: S.badgeHeight,
            padding: S.badgePad,
            borderRadius: "999px",
            background: theme.primary,
            color: P.text,
            boxShadow: P.lift,
          }}
        >
          <Icon size={S.badgeIcon} />
          {moment.badge.pre && <span style={{ fontSize: S.badgeSmall, fontWeight: WEIGHT.medium }}>{moment.badge.pre}</span>}
          <span style={{ fontSize: S.badgeBig, fontWeight: WEIGHT.bold }}>{moment.badge.big}</span>
          {moment.badge.small && <span style={{ fontSize: S.badgeSmall, fontWeight: WEIGHT.medium }}>{moment.badge.small}</span>}
        </div>
      )}
      <div className="absolute" style={{ insetInline: 0, bottom: 0, padding: S.textPad }}>
        {title}
        {subtitle(S.subtitle)}
      </div>
    </div>
  );
}

/** The card photo; one that fails to load is left out, never shown broken. */
function CardPhoto({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img src={src} alt="" onError={() => setFailed(true)} className="absolute inset-0" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  );
}

/** Full-screen image, video, PDF or web page opened from a card's action. */
function ActionViewer({ action, onClose }: { action: NonNullable<Shown["action"]>; onClose: () => void }) {
  const isVideo = action.kind === "video" || action.kind === "live";
  const isImage = action.kind === "image";
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center" style={{ background: AMBIENT.palette.background }}
      onPointerDown={stop} onPointerUp={stop} onPointerMove={stop}>
      {isVideo || isImage
        ? isVideo
          ? <video src={action.target} autoPlay controls playsInline style={{ maxWidth: "100%", maxHeight: "100%" }} />
          : <img src={action.target} alt="" draggable={false} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
        : <iframe src={action.target} title={action.label} style={{ width: "100%", height: "100%", border: "none", background: "#fff" }} />}
      <button type="button" onClick={onClose} aria-label="Close"
        className="absolute flex items-center justify-center"
        style={{ top: SPACE[4], insetInlineEnd: SPACE[4], width: "64px", height: "64px", borderRadius: "999px", border: "none", background: AMBIENT.palette.clock, color: AMBIENT.palette.background, cursor: "pointer" }}>
        <X size={32} />
      </button>
    </div>
  );
}

export function MomentsScreenSaver({ onClose, onService }: { onClose: () => void; onService?: (key: string) => void }) {
  const packages = useMomentsFeed()?.packages;
  const [viewer, setViewer] = useState<NonNullable<Shown["action"]> | null>(null);
  const { theme } = useTheme();
  const { t, locale, fontFamily, dir } = useLocale();
  const { portrait, width } = useCanvasSize();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);

  const [swapped, setSwapped] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setSwapped((s) => !s), SWAP_EVERY_MS);
    return () => clearInterval(id);
  }, []);

  const { list: moments, at: index, active } = useMomentRotation(useMoments(now));

  /* Exit, as on the ambient screensaver: a second tap within DOUBLE_TAP_MS,
     or a swipe. The close waits a turn so the click that follows the
     pointerup lands here and not on the screen underneath. */
  const lastTapAt = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const closing = useRef(false);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    // If the screen saver stays up (the PIN pop-up was dismissed), listen again.
    setTimeout(() => { onClose(); closing.current = false; lastTapAt.current = 0; }, 0);
  };
  // The tap counts when the finger lands: a slow lift can't push the second tap out of the window.
  const startPress = (e: React.PointerEvent) => {
    touchStart.current = { x: e.clientX, y: e.clientY };
    const at = e.timeStamp || Date.now();
    if (at - lastTapAt.current < DOUBLE_TAP_MS) close();
    else lastTapAt.current = at;
  };
  const endPress = () => {
    touchStart.current = null;
  };
  const movePress = (e: React.PointerEvent) => {
    if (!touchStart.current) return;
    if (Math.hypot(e.clientX - touchStart.current.x, e.clientY - touchStart.current.y) > SWIPE_PX) close();
  };

  const palette = AMBIENT.palette;
  const hours12 = now.getHours() % 12 || 12;
  const clock = localizeDigits(`${hours12}:${String(now.getMinutes()).padStart(2, "0")}`, locale);
  const period = t(now.getHours() >= 12 ? "topbar.pm" : "topbar.am");
  const gregorian = now.toLocaleDateString(dateLocale(locale), { weekday: "long", day: "numeric", month: "long" });

  const status = getPrayerStatus(now, theme.location);
  const tomorrow = status.next === Prayer.None;
  const rawName = t(PRAYER_NAMES[tomorrow ? Prayer.Fajr : status.next]);
  const prayerName = locale === "en" ? rawName.charAt(0) + rawName.slice(1).toLowerCase() : rawName;
  const prayerTime = prayerTimeParts(status.targetTime, locale, t);
  const relative = localizeDigits(getRelativeTimeString(now, status.targetTime, locale), locale);

  const logo = theme.logoUrlOnDark || theme.logoUrl;
  const scale = portrait
    ? Math.min(MOMENT.saverScale, (width - 2 * parseInt(SPACE[6], 10)) / MOMENT.card.width)
    : MOMENT.saverScale;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-[9999] overflow-hidden select-none"
      // touch-action none: otherwise a touch screen takes the swipe as a scroll.
      style={{ background: palette.background, fontFamily, touchAction: "none" }}
      onPointerDown={startPress}
      onPointerUp={endPress}
      onPointerCancel={() => { touchStart.current = null; }}
      onPointerMove={movePress}
    >
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          flexDirection: portrait ? (swapped ? "column-reverse" : "column") : (swapped ? "row-reverse" : "row"),
          gap: portrait ? SPACE[8] : SPACE[12],
          padding: SPACE[6],
        }}
      >
        <div
          className="flex flex-col"
          style={{ alignItems: portrait || !active ? "center" : "flex-start", textAlign: portrait || !active ? "center" : "start", color: palette.body }}
        >
          {logo && (
            <img
              src={logo}
              alt={theme.hospitalName}
              draggable={false}
              style={{ width: AMBIENT.size.logo, height: "auto", objectFit: "contain", opacity: palette.logoOpacity, marginBottom: SPACE[5] }}
            />
          )}
          <div className="flex items-baseline" style={{ gap: SPACE[2], color: palette.clock }}>
            <span style={{ fontSize: AMBIENT.size.clock, fontWeight: AMBIENT.clockWeight, lineHeight: 1, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>
              {clock}
            </span>
            <span style={{ fontSize: AMBIENT.size.period, fontWeight: WEIGHT.normal, color: palette.subtle }}>{period}</span>
          </div>
          <div style={{ marginTop: SPACE[3], fontSize: AMBIENT.size.date, lineHeight: LEADING.normal }}>{gregorian}</div>
          <div style={{ marginTop: SPACE[4], fontSize: TYPE_SCALE.md, color: palette.accent, lineHeight: LEADING.normal }}>
            {t("screensaver.nextPrayer")}
          </div>
          <div className="flex items-center" style={{ gap: SPACE[2], fontSize: AMBIENT.size.prayer, lineHeight: LEADING.normal }}>
            <span>{prayerName}</span>
            <span aria-hidden="true" style={{ width: "2px", height: "28px", backgroundColor: palette.accent }} />
            <span style={{ fontVariantNumeric: "tabular-nums" }}>
              {prayerTime.time}
              <span style={{ fontSize: TYPE_SCALE.md, marginInlineStart: "6px", color: palette.subtle }}>{prayerTime.period}</span>
            </span>
          </div>
          <div style={{ fontSize: TYPE_SCALE.md, color: palette.subtle, lineHeight: LEADING.normal }}>
            {tomorrow ? `${t("screensaver.tomorrow")}${locale === "en" ? " · " : "، "}${relative}` : relative}
          </div>
        </div>

        {active && (
          <div className="flex flex-col items-center" style={{ gap: SPACE[3] }}>
            <div className="relative" style={{ width: MOMENT.card.width * scale, height: MOMENT.card.height * scale }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="absolute inset-0"
                >
                  <div style={{ width: MOMENT.card.width, height: MOMENT.card.height, transform: `scale(${scale})`, transformOrigin: "top left", position: "absolute", top: 0, left: 0 }}>
                    <MomentCard moment={active} onAction={(raw) => {
                      const a = resolveService(raw, packages);
                      if (!a) return;
                      if (a.type === "screen") { onService?.(a.target); close(); }
                      else if (a.kind === "apk") { apps.launch(a.target); close(); }
                      else if (a.kind === "udp" || (a.kind === "live" && isAndroidApp())) { iptv.play({ id: 0, name: a.label, url: a.target } as IptvChannel); close(); }
                      else setViewer(a);
                    }} />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            {moments.length > 1 && (
              <div className="flex" style={{ gap: SPACE[1] }}>
                {moments.map((m, i) => (
                  <span
                    key={m.id}
                    style={{
                      width: i === index ? SPACE[4] : "10px",
                      height: "10px",
                      borderRadius: "999px",
                      background: i === index ? theme.primary : MOMENT.palette.dot,
                      transition: "width 0.4s ease",
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="absolute inset-x-0 text-center" style={{ bottom: SPACE[5], fontSize: TYPE_SCALE.md, color: palette.subtle }}>
        {t("screensaver.exitHint")}
      </div>
      {viewer && <ActionViewer action={viewer} onClose={() => setViewer(null)} />}
    </div>
  );
}

/** "1 minute", "5 minutes"; Arabic: دقيقة / دقيقتان / دقائق / دقيقة. */
function minutesText(n: number, locale: string): string {
  const d = localizeDigits(String(n), locale);
  if (locale === "ar") return n === 1 ? "دقيقة" : n === 2 ? "دقيقتين" : n >= 3 && n <= 10 ? `${d} دقائق` : `${d} دقيقة`;
  if (locale === "ur") return `${d} منٹ`;
  return n === 1 ? "1 minute" : `${d} minutes`;
}
