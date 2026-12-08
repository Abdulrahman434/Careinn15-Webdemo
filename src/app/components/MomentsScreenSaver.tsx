import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Prayer } from "adhan";
import { CalendarDays, Clock, Home, Moon, type LucideIcon } from "lucide-react";
import { useTheme, AMBIENT, MOMENT, TYPE_SCALE, WEIGHT, LEADING, SPACE } from "./ThemeContext";
import { useLocale } from "./i18n";
import { useNurseStore } from "./NurseDataStore";
import { MEAL_WINDOWS } from "./menuData";
import { usePatientInfo } from "../lib/usePatientInfo";
import { useGuestMode } from "../lib/guestMode";
import { useCanvasSize } from "../lib/canvasSize";
import { useMomentsFeed, type MomentsFeed } from "../lib/momentsFeed";
import {
  getPrayerStatus,
  getRelativeTimeString,
  localizeDigits,
  prayerTimeParts,
  PRAYER_NAMES,
} from "../utils/prayerUtils";
import roomPhoto from "../../assets/luxury-patient-room.png";
import corridorPhoto from "../../assets/moments-corridor.webp";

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
  careTeamTitle: { en: "Meet your care team", ar: "تعرّف على فريق رعايتك", ur: "اپنی نگہداشت ٹیم سے ملیں" },
  careTeamSub: { en: "With you step by step on your way to recovery", ar: "يرافقانك خطوة بخطوة في رحلة تعافيك", ur: "صحت یابی کے سفر میں قدم بہ قدم آپ کے ساتھ" },
  dischargeToday: { en: "Your discharge is today", ar: "موعد خروجك اليوم بإذن الله", ur: "آپ کا ڈسچارج آج ہے" },
  dischargeTomorrow: { en: "Your discharge is tomorrow", ar: "موعد خروجك غدًا بإذن الله", ur: "آپ کا ڈسچارج کل ہے" },
  dischargeOn: { en: "Your discharge is on {day}", ar: "موعد خروجك يوم {day} بإذن الله", ur: "آپ کا ڈسچارج {day} کو ہے" },
  dischargeSub: { en: "Before you leave: your medicines, nurse instructions and follow-up", ar: "قبل خروجك: أدويتك، وتعليمات الممرضة، وموعد المتابعة", ur: "جانے سے پہلے: دوائیں، نرس کی ہدایات اور فالو اپ" },
  prayerIn: { en: "{prayer} prayer in {minutes} min", ar: "صلاة {prayer} بعد {minutes} دقيقة", ur: "{prayer} کی نماز {minutes} منٹ میں" },
  prayerNow: { en: "It's time for {prayer} prayer", ar: "حان الآن وقت صلاة {prayer}", ur: "{prayer} کی نماز کا وقت ہو گیا" },
  prayerSub: { en: "Pray as you are able", ar: "صلِّ على قدر استطاعتك", ur: "اپنی استطاعت کے مطابق نماز ادا کریں" },
  mealTitle: { en: "Your meal is on its way", ar: "وجبتك في الطريق إليك", ur: "آپ کا کھانا آ رہا ہے" },
  mealSub: { en: "Lunch will be served in your room shortly", ar: "سيُقدَّم الغداء في غرفتك بعد قليل", ur: "دوپہر کا کھانا جلد آپ کے کمرے میں پیش کیا جائے گا" },
} satisfies Record<string, Tri>;

/* The dashboard's windows for these cards, in minutes. */
const PRAYER_BEFORE = 15;
const PRAYER_AFTER = 10;
const MEAL_BEFORE = 10;
const MEAL_AFTER = 20;
const DISCHARGE_DAYS = 3;

const STILL_FOR_S = 60;
const DRIFT_LOOP_S = 90;
const DOUBLE_TAP_MS = 400;
const SWIPE_PX = 150;

interface Person { name: string; role: string; photo?: string }
interface BadgeView { icon: LucideIcon; big: string; small?: string }
interface Shown {
  id: string;
  layout: "people" | "photo";
  title: string;
  subtitle: string;
  image?: string;
  badge?: BadgeView;
  people?: Person[];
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
        small: `${weekday} · ${discharge.toLocaleDateString(loc, { month: "long" })}`,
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
        ? { key: status.current, at: status.currentTime, minutes: 0 }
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
      subtitle: pick(TEXT.prayerSub),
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
const PRIORITY = { high: 0, normal: 1, low: 2 } as const;
const PRAYER_KEY: Record<string, string> = { fajr: Prayer.Fajr, dhuhr: Prayer.Dhuhr, asr: Prayer.Asr, maghrib: Prayer.Maghrib, isha: Prayer.Isha };

/** The moments this site's dashboard published, as due right now on this screen. */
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
  const discharge = isGuest ? null : parseDay(displayDischarge);
  const dischargeIn = discharge ? daysBetween(now, discharge) : -1;
  const status = getPrayerStatus(now, theme.location);
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const out: { shown: Shown; rank: number; at: string }[] = [];
  for (const m of feed.moments) {
    const type = feed.cardTypes.find((x) => x.id === m.card_type_id);
    if (!type || !m.active || !m.platforms.includes("bedside") || !type.platforms_allowed.includes("bedside")) continue;
    if (m.wards.length) continue;
    const d = type.definition;
    let badge: BadgeView | undefined;
    let prayerName = "";
    let minutes = 0;

    if (type.source === "his") {
      if (isGuest) continue;
      if (type.layout === "people") { if (!people.length) continue; }
      else if (d.trigger?.his_event === "A16") { if (!discharge || dischargeIn !== 1) continue; }
      else continue;
    } else if (type.source === "adhan-api") {
      const p = d.prayer;
      if (!p) continue;
      const toNext = Math.floor((status.targetTime.getTime() - now.getTime()) / 60_000);
      const since = Math.floor((now.getTime() - status.currentTime.getTime()) / 60_000);
      const hit = toNext >= 0 && toNext <= p.show_before_min
        ? { key: status.next === Prayer.None ? Prayer.Fajr : status.next, at: status.targetTime, minutes: toNext }
        : status.current !== Prayer.None && since >= 0 && since < p.show_for_min
          ? { key: status.current, at: status.currentTime, minutes: 0 } : null;
      if (!hit || !p.prayers.some((k) => PRAYER_KEY[k] === hit.key)) continue;
      const raw = t(PRAYER_NAMES[hit.key]);
      prayerName = locale === "en" ? raw.charAt(0) + raw.slice(1).toLowerCase() : raw;
      minutes = hit.minutes;
      badge = { icon: Moon, big: prayerTimeParts(hit.at, locale, t).time, small: prayerName };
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
      if (d.defaults.badge === "time") badge = { icon: Clock, big: prayerTimeParts(when, locale, t).time };
    }

    if (!badge && d.defaults.badge === "event-date" && discharge) {
      const weekday = discharge.toLocaleDateString(loc, { weekday: "long" });
      badge = { icon: Home, big: discharge.toLocaleDateString(loc, { day: "numeric" }), small: `${weekday} · ${discharge.toLocaleDateString(loc, { month: "long" })}` };
    } else if (!badge && d.defaults.badge === "today") {
      badge = { icon: CalendarDays, big: now.toLocaleDateString(loc, { day: "numeric" }), small: `${now.toLocaleDateString(loc, { weekday: "long" })} · ${now.toLocaleDateString(loc, { month: "long" })}` };
    }

    // The dashboard's tokens, filled from this screen's own record.
    const text = (own: Partial<Tri> | undefined, def: Partial<Tri> | undefined) =>
      (own?.[lang] || def?.[lang] || own?.en || def?.en || "")
        .replace(/\{patientName\}/g, displayName)
        .replace(/\{room\}/g, localizeDigits(displayRoom, locale))
        .replace(/\{nurseName\}/g, people[0]?.name ?? "")
        .replace(/\{doctorName\}/g, people[1]?.name ?? "")
        .replace(/\{dischargeDate\}/g, discharge ? discharge.toLocaleDateString(loc, { day: "numeric", month: "long" }) : "")
        .replace(/\{prayer\}/g, prayerName)
        .replace(/\{minutes\}/g, localizeDigits(String(minutes), locale))
        .replace(/\s+([،,.!؟?])/g, "$1")
        .replace(/[\s،,]+$/, "")
        .trim();

    out.push({
      rank: PRIORITY[m.priority] * 10 + (type.category === "automatic" ? 0 : 1),
      at: m.updated_at,
      shown: {
        id: m.id,
        layout: type.layout === "people" ? "people" : "photo",
        title: text(m.title, d.defaults.title),
        subtitle: text(m.subtitle, d.defaults.subtitle),
        image: m.image_url || d.defaults.image || undefined,
        badge,
        people: type.layout === "people" ? people : undefined,
      },
    });
  }
  return out.sort((a, b) => a.rank - b.rank || b.at.localeCompare(a.at)).map((x) => x.shown);
}

function useMoments(now: Date): Shown[] {
  const fromFeed = useFeedMoments(useMomentsFeed(), now);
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
function MomentCard({ moment }: { moment: Shown }) {
  const { theme } = useTheme();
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
  const subtitle = (size: string) => moment.subtitle && (
    <div style={{ color: P.textSoft, fontSize: size, lineHeight: LEADING.compact, marginTop: SPACE[1], ...clamp(2) }}>
      {moment.subtitle}
    </div>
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
  return (
    <div dir={dir} style={{ ...base, background: P.photoBase }}>
      {moment.image && (
        <img src={moment.image} alt="" className="absolute inset-0" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      )}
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

export function MomentsScreenSaver({ onClose }: { onClose: () => void }) {
  const { theme } = useTheme();
  const { t, locale, fontFamily, dir } = useLocale();
  const { portrait, width } = useCanvasSize();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);

  const moments = useMoments(now);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (moments.length < 2) return;
    const id = setInterval(() => setIndex((i) => i + 1), MOMENT.rotateMs);
    return () => clearInterval(id);
  }, [moments.length]);
  const active = moments.length ? moments[index % moments.length] : null;

  /* Exit, as on the ambient screensaver: a second tap within DOUBLE_TAP_MS,
     or a swipe. The close waits a turn so the click that follows the
     pointerup lands here and not on the screen underneath. */
  const lastTapAt = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const closing = useRef(false);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    setTimeout(onClose, 0);
  };
  const endPress = () => {
    if (!touchStart.current) return;
    touchStart.current = null;
    const at = Date.now();
    if (at - lastTapAt.current < DOUBLE_TAP_MS) close();
    else lastTapAt.current = at;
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
      onPointerDown={(e) => { touchStart.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={endPress}
      onPointerLeave={() => { touchStart.current = null; }}
      onPointerCancel={() => { touchStart.current = null; }}
      onPointerMove={movePress}
    >
      <style>{`
        @keyframes moments-drift {
          0%, 100% { transform: translate(0, 0); }
          25% { transform: translate(40px, -24px); }
          50% { transform: translate(-32px, 28px); }
          75% { transform: translate(-44px, -18px); }
        }
      `}</style>

      {/* The card's own photo, blurred, behind everything. */}
      <AnimatePresence>
        {active?.image && (
          <motion.img
            key={active.id}
            src={active.image}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: MOMENT.palette.backdropOpacity }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
            className="absolute inset-0 pointer-events-none"
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(48px)", transform: "scale(1.15)" }}
          />
        )}
      </AnimatePresence>

      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          flexDirection: portrait ? "column" : "row",
          gap: portrait ? SPACE[8] : SPACE[12],
          padding: SPACE[6],
          animation: `moments-drift ${DRIFT_LOOP_S}s linear ${STILL_FOR_S}s infinite`,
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
                    <MomentCard moment={active} />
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
                      width: i === index % moments.length ? SPACE[4] : "10px",
                      height: "10px",
                      borderRadius: "999px",
                      background: i === index % moments.length ? theme.primary : MOMENT.palette.dot,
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
    </div>
  );
}
