import { CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DialogFrame, DialogTitleBar, DialogText, DialogActions, DialogButton } from "./dialogKit";
import { useSettingsPreview } from "./settingsPreview";
import { SearchField } from "./searchField";
import { motion, AnimatePresence } from "motion/react";
import {
  HandHelping, Wrench, ClipboardList,
  CheckCircle2, Clock, X, Send, Inbox,
  ChevronLeft, ChevronRight, Check, ListChecks,
  CircleDot, UserRound, Truck,
  // Unified Patient Services icon set — clean, outlined, single-stroke lucide
  // glyphs replacing the old emoji illustrations (matches Entertainment / Home).
  BedDouble, GlassWater, BedSingle, Shirt, SprayCan, Layers, Footprints,
  AirVent, Lightbulb, Tv, ShowerHead, Plug,
  Ear, Eye, Accessibility, ShieldCheck, BookOpen, PersonStanding,
  Scissors, Brush, Droplets, Sparkles, Trash2, Languages, HeartHandshake,
  Stethoscope, Wifi, ConciergeBell, MessageSquareWarning, Armchair, Search,
  createLucideIcon, type LucideIcon,
} from "lucide-react";
import { useTheme, TYPE_SCALE, WEIGHT, TEXT_STYLE, SHADOW, SPACE, LEADING } from "./ThemeContext";
import { useLocale, translateWithLocale } from "./i18n";
import { InternalPageHeader } from "./InternalPageHeader";
import { useCanvasSize } from "../lib/canvasSize";
import { pageRail, pageRailCard, pageRailItem, pageRailContentPad } from "./pageRail";
import { ApiImage } from "./ApiImage";
import { PatientServicesIcon } from "./appIcons";
import { sendServiceRequest, useServiceRequests, type ServiceItem } from "../lib/serviceRequests";
import { getMomentsFeed } from "../lib/momentsFeed";
import { deviceSerial } from "../lib/tabletLink";

/* ── Housekeeping product photos (compressed JPEG — 12-31 KB each) ── */
import imgBlanket from "../../assets/Housekeeping/blanket.webp";
import imgWater from "../../assets/Housekeeping/water.webp";
import imgPillow from "../../assets/Housekeeping/pillow.webp";
import imgTowel from "../../assets/Housekeeping/towels.webp";
import imgToiletries from "../../assets/Housekeeping/toiletries.webp";
import imgTissues from "../../assets/Housekeeping/tissues.webp";
import imgSheets from "../../assets/Housekeeping/bedsheets.webp";
import imgSlippers from "../../assets/Housekeeping/slippers.webp";
import imgEarplugs from "../../assets/Housekeeping/Earplugs.webp";
import imgSleepMask from "../../assets/Housekeeping/Sleep Mask.webp";
import imgWheelchair from "../../assets/Housekeeping/Wheelchair.webp";
import imgFaceMask from "../../assets/Housekeeping/face mask.webp";
import imgPrayerMat from "../../assets/Housekeeping/prayer matt.webp";
import imgQuran from "../../assets/Housekeeping/quran.webp";
import imgWalker from "../../assets/Housekeeping/walker.webp";
import imgWalkingStick from "../../assets/Housekeeping/walking stick.webp";
import imgCrutches from "../../assets/Housekeeping/crutches.webp";
import imgDentalKit from "../../assets/Housekeeping/dental kit.webp";
import imgComb from "../../assets/Housekeeping/comb.webp";
import imgWetWipes from "../../assets/Housekeeping/wet wipes.webp";
import { useCloseWhenHidden } from "../lib/screenSections";
import imgNonSlipSocks from "../../assets/Housekeeping/non-slip socks.webp";
import imgChair from "../../assets/Housekeeping/visitor-chair-cream.jpg";

/**
 * Patient Services — "I Need Something" flow.
 *
 * Reachable from every layout via the Housekeeping / "I Need Something" action.
 * Its visual language deliberately mirrors the Meal Ordering module
 * (FoodOrdering.tsx): a brand-gradient canvas, a white internal page header, a
 * large rounded white content card, icon-led white sub-cards with soft borders
 * and press feedback, pill navigation tabs, and modern dialogs.
 *
 * Branding rule (same as Layout 1 / Layout 2): every colour, font and asset is
 * inherited from the active Hospital Config token system — nothing is
 * hardcoded. Semantic status colours use the theme's success / warning tokens
 * rather than literal green / amber, so they re-theme per hospital.
 *
 * On a tablet registered to a site, the categories, services and requests come
 * from the dashboard (lib/serviceRequests.ts). Otherwise this is the demo: each
 * request is persisted to localStorage and its status is derived from how long
 * ago it was created, so the list looks alive.
 */

/* localStorage key — patient's own service requests for the "I Need Something" flow. */
const STORAGE_KEY = "careinn-need-requests";

/* complaint / medical: Burjeel-only categories (see BURJEEL_ONLY_TABS). */
type NeedKind = "request" | "report" | "roomcare" | "support" | "complaint" | "medical";

interface NeedRequest {
  id: string;
  kind: NeedKind;
  itemKey: string; // i18n key, e.g. "need.item.blanket" — first item of the order
  itemKeys?: string[]; // every item in the order when several were ticked together
  emoji: string;
  note: string;
  createdAt: number; // epoch ms
}

/* Tissue box with a tissue sheet protruding from the top. lucide-react has no
   tissue/napkin glyph, so this is authored via createLucideIcon — it renders as
   a genuine LucideIcon, inheriting the same viewBox, round caps/joins, and the
   stroke/size/color/strokeWidth props as every other icon in the set. */
const TissueBox: LucideIcon = createLucideIcon("TissueBox", [
  ["path", { d: "M8.5 11 L9.5 6.5 L12 8 L14.5 6.5 L15.5 11", key: "sheet" }],
  ["rect", { x: "3", y: "11", width: "18", height: "9", rx: "2", key: "box" }],
]);

/* ── Burjeel icons from published sets, not drawn here ──
   Staff complaint and sick leave come from Tabler Icons (MIT,
   tabler.io/icons: "user-exclamation", "report-medical"), path data copied
   unchanged. Both sets share Lucide's 24px stroke grid, so they sit with the
   rest. The other three are stock Lucide: MessageSquareWarning,
   ConciergeBell and Wifi. */
const StaffComplaintIcon: LucideIcon = createLucideIcon("TablerUserExclamation", [
  ["path", { d: "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0", key: "head" }],
  ["path", { d: "M6 21v-2a4 4 0 0 1 4 -4h4c.348 0 .686 .045 1.008 .128", key: "body" }],
  ["path", { d: "M19 16v3", key: "bang" }],
  ["path", { d: "M19 22v.01", key: "dot" }],
]);
const SickLeaveIcon: LucideIcon = createLucideIcon("TablerReportMedical", [
  ["path", { d: "M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2", key: "board" }],
  ["path", { d: "M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z", key: "clip" }],
  ["path", { d: "M10 14l4 0", key: "crossH" }],
  ["path", { d: "M12 12l0 4", key: "crossV" }],
]);

/* Prayer mat icon (carpet with fringe detail) — no lucide equivalent */
const PrayerMatIcon: LucideIcon = createLucideIcon("PrayerMat", [
  ["rect", { x: "4", y: "6", width: "16", height: "12", rx: "1.5", key: "mat" }],
  ["path", { d: "M7 6V4.5M10 6V4.5M14 6V4.5M17 6V4.5M7 18V19.5M10 18V19.5M14 18V19.5M17 18V19.5", key: "fringe" }],
  ["path", { d: "M12 9 C10 11 10 13 12 15 C14 13 14 11 12 9", key: "arch" }],
]);

interface CardDef {
  key: string; // i18n label key
  emoji: string; // retained for back-compat with requests persisted before the redesign
  Icon: LucideIcon; // unified vector icon shown in the light-blue container
  image?: string; // optional product photo — replaces the icon box in the grid
  subtitle?: string; // short issue hints (shown beneath the title on report cards)
  id?: string; // the dashboard's id for it (registered tablets)
  label?: string; // its name from the dashboard, in the screen's language
}

/* One category of the rail: the demo's own, or one made in the dashboard. */
interface TabDef {
  key: Tab;
  Icon: LucideIcon;
  label: string;
  title: string;
  sub: string;
  alert: boolean; // in red: something is wrong
  multi: boolean; // several items in one request
  iconArt: boolean; // icon cards instead of photo cards
  items: CardDef[];
}

/* Issue-type chip options for the report dialog */
const ISSUE_CHIPS: Record<string, string[]> = {
  "need.issue.ac": ["need.chip.notCooling", "need.chip.tooCold", "need.chip.noise"],
  "need.issue.lights": ["need.chip.notWorking", "need.chip.flickering", "need.chip.tooDim", "need.chip.broken", "need.chip.other"],
  "need.issue.tv": ["need.chip.notWorking", "need.chip.noSignal"],
  "need.issue.bed": ["need.chip.uncomfortable", "need.chip.broken"],
  "need.issue.bathroom": ["need.chip.leaking", "need.chip.clogged", "need.chip.dirty"],
  "need.issue.power": ["need.chip.notWorking", "need.chip.loose", "need.chip.sparking"],
  "need.issue.wifi": ["need.chip.noConnection", "need.chip.slow"],
};

const REQUEST_ITEMS: CardDef[] = [
  /* ── Page 1 ── */
  { key: "need.item.blanket", emoji: "🛏️", Icon: BedDouble, image: imgBlanket },
  { key: "need.item.water", emoji: "💧", Icon: GlassWater, image: imgWater },
  { key: "need.item.pillow", emoji: "🧸", Icon: BedSingle, image: imgPillow },
  { key: "need.item.towel", emoji: "🧺", Icon: Shirt, image: imgTowel },
  { key: "need.item.toiletries", emoji: "🧼", Icon: SprayCan, image: imgToiletries },
  { key: "need.item.tissues", emoji: "🧻", Icon: TissueBox, image: imgTissues },
  { key: "need.item.sheets", emoji: "🛌", Icon: Layers, image: imgSheets },
  { key: "need.item.nonslipsocks", emoji: "🧦", Icon: Footprints, image: imgNonSlipSocks },
  /* ── Page 2 ── */
  { key: "need.item.slippers", emoji: "🩴", Icon: Footprints, image: imgSlippers },
  { key: "need.item.earplugs", emoji: "👂", Icon: Ear, image: imgEarplugs },
  { key: "need.item.sleepmask", emoji: "😴", Icon: Eye, image: imgSleepMask },
  { key: "need.item.wheelchair", emoji: "♿", Icon: Accessibility, image: imgWheelchair },
  { key: "need.item.facemask", emoji: "😷", Icon: ShieldCheck, image: imgFaceMask },
  { key: "need.item.prayermat", emoji: "🧎", Icon: PrayerMatIcon, image: imgPrayerMat },
  { key: "need.item.quran", emoji: "📖", Icon: BookOpen, image: imgQuran },
  { key: "need.item.crutches", emoji: "🩼", Icon: PersonStanding, image: imgCrutches },
  { key: "need.item.walkingcane", emoji: "🦯", Icon: PersonStanding, image: imgWalkingStick },
  /* ── Page 3 ── */
  { key: "need.item.dentalkit", emoji: "🪥", Icon: Brush, image: imgDentalKit },
  { key: "need.item.comb", emoji: "💇", Icon: Scissors, image: imgComb },
  { key: "need.item.wetwipes", emoji: "🧴", Icon: Droplets, image: imgWetWipes },
  { key: "need.item.walker", emoji: "🚶", Icon: PersonStanding, image: imgWalker },
  { key: "need.item.chair", emoji: "🪑", Icon: Armchair, image: imgChair },
];

const REPORT_ITEMS: CardDef[] = [
  { key: "need.issue.ac", emoji: "❄️", Icon: AirVent, subtitle: "need.issue.ac.sub" },
  { key: "need.issue.lights", emoji: "💡", Icon: Lightbulb, subtitle: "need.issue.lights.sub" },
  { key: "need.issue.tv", emoji: "📺", Icon: Tv, subtitle: "need.issue.tv.sub" },
  { key: "need.issue.bed", emoji: "🛏️", Icon: BedDouble, subtitle: "need.issue.bed.sub" },
  { key: "need.issue.bathroom", emoji: "🚿", Icon: ShowerHead, subtitle: "need.issue.bathroom.sub" },
  { key: "need.issue.power", emoji: "🔌", Icon: Plug, subtitle: "need.issue.power.sub" },
];

/* Look up the unified icon for a persisted request by its i18n item key, so the
   "My Requests" list and dialogs render the same vector set as the grid cards. */
/* ── Burjeel only ──────────────────────────────────────────────────────────
   Burjeel asked for Wi-Fi under Report an Issue, and two extra categories:
   complaints and medical requests. Other hospitals see none of these. */
const BURJEEL_REPORT_EXTRA: CardDef[] = [
  { key: "need.issue.wifi", emoji: "📶", Icon: Wifi, subtitle: "need.issue.wifi.sub" },
];
const COMPLAINT_ITEMS: CardDef[] = [
  { key: "need.complaint.staff", emoji: "🧑‍⚕️", Icon: StaffComplaintIcon, subtitle: "need.complaint.staff.sub" },
  { key: "need.complaint.service", emoji: "🛎️", Icon: ConciergeBell, subtitle: "need.complaint.service.sub" },
  { key: "need.complaint.general", emoji: "💬", Icon: MessageSquareWarning, subtitle: "need.complaint.general.sub" },
];
const MEDICAL_ITEMS: CardDef[] = [
  { key: "need.medical.sickLeave", emoji: "📄", Icon: SickLeaveIcon, subtitle: "need.medical.sickLeave.sub" },
];
const BURJEEL_ONLY_TABS: Tab[] = ["complaint", "medical"];
/* Tabs Burjeel does not offer. */
const BURJEEL_HIDDEN_TABS: Tab[] = ["support"];

const ROOM_CARE_ITEMS: CardDef[] = [
  { key: "need.care.bedlinen", emoji: "🛏️", Icon: BedSingle, subtitle: "need.care.bedlinen.sub" },
  { key: "need.care.trash", emoji: "🗑️", Icon: Trash2, subtitle: "need.care.trash.sub" },
  { key: "need.care.spill", emoji: "💧", Icon: Droplets, subtitle: "need.care.spill.sub" },
  { key: "need.care.bathroom", emoji: "🚿", Icon: ShowerHead, subtitle: "need.care.bathroom.sub" },
];

/* Services that come from a person rather than a supply cupboard: a language,
   a faith, a pair of scissors. Personal care (bathing, dressing) is not one of
   them — that is nursing care, asked for with the call button, not booked. */
const SUPPORT_ITEMS: CardDef[] = [
  { key: "need.support.interpreter", emoji: "🗣️", Icon: Languages, subtitle: "need.support.interpreter.sub" },
  { key: "need.support.clergy", emoji: "🕌", Icon: BookOpen, subtitle: "need.support.clergy.sub" },
  { key: "need.support.barber", emoji: "💈", Icon: Scissors, subtitle: "need.support.barber.sub" },
];

/* Which language the interpreter has to speak. Sign language sits in the same
   list because to the patient it is the same question — see the equivalent
   preference, "Do you need a translator or sign language service?". */
const INTERPRETER_KEY = "need.support.interpreter";
const LANGUAGE_CHIPS: string[] = [
  "need.lang.arabic",
  "need.lang.english",
  "need.lang.urdu",
  "need.lang.hindi",
  "need.lang.tagalog",
  "need.lang.sign",
  "need.lang.other",
];

/* ── Status: derived from elapsed time (no backend). ── */
type StatusKey = "sent" | "preparing" | "onway" | "delivered";

function deriveStatus(createdAt: number, now: number): StatusKey {
  const mins = (now - createdAt) / 60000;
  if (mins < 2) return "sent";
  if (mins < 8) return "preparing";
  if (mins < 20) return "onway";
  return "delivered";
}

/* ── Services from the dashboard ──
   CareInn's own services keep their ids there (svc-item-blanket, cat-issue), so
   the tablet still knows their Urdu names, issue choices and photos. */
const CATEGORY_TAB: Record<string, NeedKind> = {
  "cat-need": "request", "cat-room-care": "roomcare", "cat-support": "support",
  "cat-complaint": "complaint", "cat-medical": "medical", "cat-issue": "report",
};
const tabOfCategory = (id: string): Tab => CATEGORY_TAB[id] ?? id;
const keyOfItem = (id: string) => id.replace(/^svc-(\w+)-/, "need.$1.");
const PHOTOS = Object.fromEntries(REQUEST_ITEMS.map((c) => [c.key.split(".").pop()!, c.image!]));
/* CareInn's own photos are on the tablet already; the hospital's own come from its link. */
const photoOf = (url: string): string | undefined => PHOTOS[/\/services\/(\w+)\.\w+$/.exec(url)?.[1] ?? ""] ?? (url || undefined);

/* An icon chosen in the dashboard (SVG), drawn as a mask so it takes the brand colour. */
const dashboardIcons = new Map<string, LucideIcon>();
function dashboardIcon(svg: string): LucideIcon | undefined {
  if (!svg) return undefined;
  if (!dashboardIcons.has(svg)) {
    const mask = `url("${svg}") center / contain no-repeat`;
    const Icon = ({ size = 24, color = "currentColor" }: { size?: number | string; color?: string }) => (
      <span aria-hidden className="block shrink-0" style={{ width: size, height: size, backgroundColor: color, WebkitMask: mask, mask }} />
    );
    dashboardIcons.set(svg, Icon as unknown as LucideIcon);
  }
  return dashboardIcons.get(svg);
}
/* A service limited to device groups shows on tablets of those groups only. */
function forThisTablet(i: ServiceItem): boolean {
  if (!i.platforms.includes("bedside")) return false;
  if (!i.groups.length) return true;
  const mine = getMomentsFeed()?.settings?.device_groups?.[deviceSerial()]?.name.toLowerCase();
  return !!mine && i.groups.some((g) => g.toLowerCase() === mine);
}

interface NeedSomethingProps {
  onClose: () => void;
  /** When provided, opens directly to this tab (e.g. "mine" for My Requests) */
  initialTab?: Tab;
}

/* A demo category, or the id of one the hospital made in the dashboard. */
type Tab = string;

export function NeedSomething({ onClose, initialTab }: NeedSomethingProps) {
  useCloseWhenHidden("patient-services", onClose);
  const { theme } = useTheme();
  const { t, isRTL, fontFamily, locale } = useLocale();
  const { compact, portrait } = useCanvasSize();
  /* Grid columns: 4 in landscape; 2 in portrait (beside the category column
     on tablets and the bedside screen, under the strip on phones) — at 3 the
     items read too small there. */
  /* Portrait: the rail is a strip on top, so the grid has the full width. */
  const gridCols = !portrait ? 4 : 2;
  /* The categories stay a column down the card's edge, as in landscape,
     wherever there is room beside them (tablets, the bedside portrait screen);
     only a phone turns them into a sideways strip over the items. */
  const strip = compact;
  /* Icon art ring for the tabs without photos, scaled to the card width. */
  const ring = compact ? { size: 64, border: 6, icon: 30 } : portrait ? { size: 84, border: 8, icon: 40 } : { size: 126, border: 12, icon: 60 };

  /* ── Semantic status styles — all from theme tokens, so they re-theme ── */
  /* Friendly status display. Colours are intentionally config-independent
     (gray / blue / orange / green) so a patient reads the same status the same
     way on every hospital: success & warning are already constant theme tokens,
     info is the blue token, textMuted is the neutral gray. */
  const STATUS_STYLE: Record<StatusKey, { fg: string; Icon: typeof Check }> = {
    sent: { fg: theme.textMuted, Icon: CircleDot },
    preparing: { fg: theme.info, Icon: UserRound },
    onway: { fg: theme.warning, Icon: Truck },
    delivered: { fg: theme.success, Icon: CheckCircle2 },
  };

  /* ── View state ── */
  const [tab, setTab] = useState<Tab>(initialTab || "request");
  const [showRequestsOverlay, setShowRequestsOverlay] = useState(false);
  /* My Requests filter — "all" or one of the four categories. */
  const [mineFilter, setMineFilter] = useState<Tab>("all");
  const [selected, setSelected] = useState<{ cards: CardDef[]; kind: Tab } | null>(null);
  /* Registered tablet: the dashboard's services and this bed's real requests. */
  const service = useServiceRequests();
  const live = service.live;
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  /* ── Categories ── */
  /* Two cases, chosen per hospital (demo: nurse-view switch).
     Several per request: Request and Room care tick items, then Continue (N).
     One per request: a tap on any item opens its popup straight away. A registered tablet follows the dashboard's
     "several items" switch on each category instead. */
  const onePerRequest = useSettingsPreview().psSingle && !live;
  const isBurjeel = theme.id === "burjeel";
  const nameOf = (c: CardDef) => c.label ?? t(c.key);
  /* A dashboard name in the screen's language. The dashboard has English and
     Arabic; Urdu is ours, for as long as the hospital keeps our English name. */
  const say = (en: string, ar: string, key: string) =>
    locale === "ar" ? ar || en : locale === "ur" && en === translateWithLocale(key, "en") ? t(key) : en || ar;
  const TAB_ICON: Record<string, LucideIcon> = {
    request: HandHelping, roomcare: Sparkles, support: HeartHandshake,
    complaint: MessageSquareWarning, medical: Stethoscope, report: Wrench,
  };
  const TAB_ITEMS: [NeedKind, CardDef[]][] = [
    ["request", REQUEST_ITEMS],
    ["roomcare", ROOM_CARE_ITEMS],
    ["support", SUPPORT_ITEMS],
    ["complaint", COMPLAINT_ITEMS],
    ["medical", MEDICAL_ITEMS],
    ["report", isBurjeel ? [...BURJEEL_REPORT_EXTRA, ...REPORT_ITEMS] : REPORT_ITEMS],
  ];
  const tabs = useMemo<TabDef[]>(() => {
    if (!service.menu) {
      return TAB_ITEMS.filter(([key]) => !(isBurjeel ? BURJEEL_HIDDEN_TABS : BURJEEL_ONLY_TABS).includes(key)).map(([key, items]) => ({
        key, Icon: TAB_ICON[key], label: t(`need.tab.${key}`), title: t(`need.title.${key}`), sub: t(`need.sub.${key}`),
        alert: key === "report", multi: !onePerRequest && (key === "request" || key === "roomcare"), iconArt: key !== "request", items,
      }));
    }
    return service.menu.categories.map((c) => {
      const key = tabOfCategory(c.id), icon = dashboardIcon(c.icon_svg) ?? TAB_ICON[key] ?? HandHelping;
      const label = say(c.name_en, c.name_ar, `need.tab.${key}`);
      const ours = c.name_en === translateWithLocale(`need.tab.${key}`, "en");
      return {
        key, Icon: icon, label, title: ours ? t(`need.title.${key}`) : label, sub: say(c.subheading_en, c.subheading_ar, `need.sub.${key}`),
        alert: c.tone === "alert", multi: c.allow_multiple, iconArt: c.card_style !== "image",
        items: c.items.filter(forThisTablet).map((i) => ({
          id: i.id, key: keyOfItem(i.id), emoji: "", Icon: dashboardIcon(i.icon_svg) ?? icon,
          image: c.card_style === "image" ? photoOf(i.image) : undefined, label: say(i.name_en, i.name_ar, keyOfItem(i.id)),
        })),
      };
    }).filter((c) => c.items.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service.menu, locale, isBurjeel, onePerRequest]);
  const tabOf = (key: Tab) => tabs.find((tb) => tb.key === key);
  const current = tabOf(tab) ?? tabs[0];
  const isMultiTab = !!current?.multi;

  /* Items ticked in the grid but not yet sent.
   *
   * Only where an item IS the whole request and several arrive on one trolley:
   * supplies and room care. A fault report carries its own issue chip, so two
   * faults are two different reports. Support is one person coming to the bed
   * — an interpreter and a barber are two visits, not one basket — and asking
   * for them together would tell the ward nothing useful about either. */
  const [picked, setPicked] = useState<CardDef[]>([]);
  const togglePick = (card: CardDef) =>
    setPicked((prev) => prev.some((c) => c.key === card.key)
      ? prev.filter((c) => c.key !== card.key)
      : [...prev, card]);
  const [note, setNote] = useState("");
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const [success, setSuccess] = useState<null | "request" | "report">(null);

  /* ── Persisted requests + time-derived status ── */
  const [requests, setRequests] = useState<NeedRequest[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch {
      /* storage full / unavailable — non-fatal */
    }
  }, [requests]);

  /* Re-derive statuses periodically so the list progresses while it's open. */
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  /* Auto-return to My Requests 3s after the success screen appears. */
  const successTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!success) return;
    successTimer.current = setTimeout(() => {
      setSuccess(null);
      setTab("request");
      setShowRequestsOverlay(true);
    }, 3000);
    return () => {
      if (successTimer.current) clearTimeout(successTimer.current);
    };
  }, [success]);

  const openSheet = (cards: CardDef[], kind: Tab) => {
    setSelected({ cards, kind });
    setNote("");
    setSelectedChip(null);
    setSendError("");
  };

  const closeSheet = () => {
    setSelected(null);
    setNote("");
    setSelectedChip(null);
  };

  /* An interpreter request is useless without a language, so the sheet asks for
     one and will not send until it has it. */
  /* Supplies and room care always show the basket layout — "N selected" plus
     a chip per item — so one item and five items look the same. */
  const isBatchSheet = !!selected && !!tabOf(selected.kind)?.multi;
  const isReportSheet = !!selected && !!tabOf(selected.kind)?.alert;

  const asksLanguage = !!selected && selected.cards.some((c) => c.key === INTERPRETER_KEY);
  const languageMissing = asksLanguage && !selectedChip;

  const sent = (kind: Tab) => {
    setSelected(null);
    setPicked([]);
    setNote("");
    setSelectedChip(null);
    setSuccess(tabOf(kind)?.alert ? "report" : "request");
  };

  /* To the server. "Thank you" only once it has it: until then the sheet stays
     open with everything typed, and the same request can be sent again. Staff
     read the chosen language or fault in English. */
  const sendLive = async () => {
    if (!selected || sending) return;
    const { cards, kind } = selected;
    const chip = (l: typeof locale) => !selectedChip ? ""
      : asksLanguage ? translateWithLocale("need.support.interpreter.summary", l).replace("{0}", translateWithLocale(selectedChip, l))
      : translateWithLocale(selectedChip, l);
    const text = (l: typeof locale) => [chip(l), note.trim()].filter(Boolean).join(" \u00b7 ");
    setSending(true);
    setSendError("");
    try {
      await sendServiceRequest(cards.map((c) => c.id!), text("en"), text(locale));
      sent(kind);
    } catch (e) {
      setSendError(t(/no longer available/i.test(String((e as Error)?.message)) ? "need.send.gone" : "need.send.failed"));
    } finally {
      setSending(false);
    }
  };

  const sendRequest = () => {
    if (!selected || selected.cards.length === 0) return;
    if (languageMissing) return;
    if (live) { void sendLive(); return; }
    const at = Date.now();
    /* Everything ticked together is one order: one entry, one reference
       number, one status — the items keep the order the patient ticked them. */
    const noteText = [
      asksLanguage && selectedChip ? t("need.support.interpreter.summary", t(selectedChip)) : "",
      note.trim(),
    ].filter(Boolean).join(" \u00b7 ");
    const entry: NeedRequest = {
      id: `${at}-${Math.random().toString(36).slice(2, 7)}`,
      kind: selected.kind as NeedKind,
      itemKey: selected.cards[0].key,
      itemKeys: selected.cards.map((c) => c.key),
      emoji: selected.cards[0].emoji,
      note: noteText,
      createdAt: at,
    };
    setRequests((prev) => [entry, ...prev]);
    sent(selected.kind);
  };

  const backToMine = () => {
    if (successTimer.current) clearTimeout(successTimer.current);
    setSuccess(null);
    setShowRequestsOverlay(true);
  };

  /* Relative day + clock time, e.g. "Today at 4:51 PM", "Yesterday at 11:46 AM",
     "12 Jul at 4:51 PM" (never the year). Display-only. */
  const bcp47 = locale === "ar" ? "ar" : locale === "ur" ? "ur-PK" : "en-US";
  const formatDateTime = (createdAt: number): string => {
    const d = new Date(createdAt);
    const time = d.toLocaleTimeString(bcp47, { hour: "numeric", minute: "2-digit", hour12: true });
    const startOfDay = (ms: number) => {
      const x = new Date(ms);
      return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    };
    const diffDays = Math.round((startOfDay(now) - startOfDay(createdAt)) / 86400000);
    if (diffDays <= 0) return t("need.rel.todayAt", time);
    if (diffDays === 1) return t("need.rel.yesterdayAt", time);
    const dateStr = `${d.getDate()} ${d.toLocaleDateString(bcp47, { month: "short" })}`;
    return t("need.rel.dateAt", dateStr, time);
  };

  /* Reference number derived deterministically from the request (no backend):
     WO-YYYYMM + a stable 4-char code, so old and new entries both show one. */
  const refFor = (r: NeedRequest): string => {
    const d = new Date(r.createdAt);
    const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}`;
    let hash = 0;
    for (let i = 0; i < r.id.length; i++) hash = (hash * 31 + r.id.charCodeAt(i)) >>> 0;
    const code = hash.toString(36).toUpperCase().slice(-4).padStart(4, "0");
    return `WO-${ym}${code}`;
  };

  const statusLabel = (kind: NeedRequest["kind"], status: StatusKey): string => {
    if (kind === "report" && status === "delivered") return t("need.status.fixed");
    return t(`need.status.${status}`);
  };

  const allGridItems = current?.items ?? [];
  const gridKind = current?.key ?? tab;

  /* ── My Requests: the bed's real ones, or the demo's own ── */
  const STATUS_KEY: Record<string, string> = { Sent: "sent", Accepted: "accepted", "In Progress": "inProgress", Delivered: "delivered" };
  const rows: { id: string; kind: Tab; names: string[]; note: string; createdAt: number; status: string; style: { fg: string; Icon: typeof Check }; ref?: string }[] = live
    ? service.requests.map((r) => {
      const kind = tabOfCategory(r.items[0]?.category_id ?? ""), done = r.step >= r.steps - 1;
      const ar = service.menu?.workflow.find((w) => w.status === r.status)?.status_ar ?? "";
      return {
        id: r.id, kind, names: r.items.map((i) => say(i.name_en, i.name_ar, keyOfItem(i.id))), note: service.notes[r.id] ?? "", createdAt: Date.parse(r.created_at),
        status: r.status === "Delivered" && tabOf(kind)?.alert ? t("need.status.fixed") : say(r.status, ar, `need.status.${STATUS_KEY[r.status]}`),
        style: done ? STATUS_STYLE.delivered : r.step <= 0 ? STATUS_STYLE.sent : r.step === 1 ? STATUS_STYLE.preparing : { ...STATUS_STYLE.onway, Icon: Clock },
      };
    })
    : requests.map((r) => {
      const status = deriveStatus(r.createdAt, now);
      return {
        id: r.id, kind: r.kind, names: (r.itemKeys?.length ? r.itemKeys : [r.itemKey]).map((k) => t(k)), note: r.note, createdAt: r.createdAt,
        status: statusLabel(r.kind, status), style: STATUS_STYLE[status], ref: refFor(r),
      };
    });
  const shown = mineFilter === "all" ? rows : rows.filter((r) => r.kind === mineFilter);

  /* ── One vertical scrolling grid ──
     Every item of the tab is laid out at once and the patient scrolls up/down
     with a thumb — no sideways paging. The fade + chevron at the bottom edge
     say "there is more below" and also scroll one screen when tapped. */
  /* Search narrows the open category by item name (any language shown).
     It starts empty on every category, like the ticks. */
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const gridItems = q ? allGridItems.filter((c) => nameOf(c).toLowerCase().includes(q)) : allGridItems;
  const gridScrollRef = useRef<HTMLDivElement>(null);
  const [scrollEdge, setScrollEdge] = useState({ top: true, bottom: true });
  const updateScrollEdge = useCallback(() => {
    const el = gridScrollRef.current;
    if (!el) return;
    const top = el.scrollTop <= 4;
    const bottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
    setScrollEdge((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
  }, []);
  /* Ticks belong to the category they were made in. */
  useEffect(() => { setPicked([]); setQuery(""); }, [tab]);

  /* Back to the top when switching tabs or searching, fades re-measured. A page
     that has just opened is at the top already: asking would lay it out twice. */
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) gridScrollRef.current?.scrollTo({ top: 0 });
    opened.current = true;
    requestAnimationFrame(updateScrollEdge);
  }, [tab, q, updateScrollEdge]);
  /* The dashboard changed the services on this page. */
  useEffect(() => { requestAnimationFrame(updateScrollEdge); }, [gridItems.length, updateScrollEdge]);

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="absolute inset-0 z-50 flex flex-col overflow-hidden"
      style={{
        background: theme.pageGradientFlat,
        fontFamily,
        // CSS vars used by the focus rules below (keeps colours brand-driven)
        ["--ns-primary" as any]: theme.primary,
      } as CSSProperties}
    >
      {/* Subtle hospital hero photo — consistent with other internal pages */}
      <ApiImage
        src={theme.heroImageUrl}
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        style={{ opacity: 0.08, mixBlendMode: "luminosity", userSelect: "none" }}
      />


      {/* ─── Header (white text on brand gradient) ─── */}
      <InternalPageHeader
        title={t("need.header.title")}
        subtitle={t("need.header.subtitle")}
        /* The same sparkle the home screen's Patient Services tile wears —
           the header of a module and the tile that opens it are one thing. */
        icon={<PatientServicesIcon size={24} />}
        onClose={onClose}
        rightAction={
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {/* My Requests — same style as FoodOrdering "My Orders" */}
            <button
              onClick={() => setShowRequestsOverlay(true)}
              className="cursor-pointer active:scale-95 transition-transform"
              style={{
                display: "flex", alignItems: "center", gap: "8px",
                backgroundColor: "rgba(255,255,255,0.15)",
                borderRadius: "12px", padding: "10px 16px",
                color: "#fff", fontFamily, fontWeight: 600,
                border: "1px solid rgba(255,255,255,0.15)",
                outline: "none",
              }}
            >
              <ClipboardList size={20} />
              {t("need.tab.mine")}
            </button>
          </div>
        }
      />

      {/* ─── Main content — large white rounded card ─── */}
      <div className={`flex-1 min-h-0 pt-2 relative z-10 flex flex-col ${compact ? "px-4 pb-4" : "px-12 pb-8"}`}>
        {success ? (
          /* Success — lives in the same white card as every other page */
          <motion.div
            key="success"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 min-h-0 flex flex-col items-center justify-center text-center px-8 py-10"
            style={{
              backgroundColor: theme.surface,
              borderRadius: theme.radiusXl,
              boxShadow: SHADOW.xl,
              border: theme.cardBorder,
            }}
          >
            <motion.div
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              className="flex items-center justify-center"
              style={{
                width: 132,
                height: 132,
                borderRadius: theme.radiusFull,
                backgroundColor: theme.successSubtle,
                marginBottom: SPACE[3],
              }}
            >
              <CheckCircle2 size={72} color={theme.successOn} strokeWidth={2} />
            </motion.div>
            <h2 style={{ ...TEXT_STYLE.display, fontFamily, fontSize: TYPE_SCALE["2xl"], color: theme.textHeading }}>
              {t("need.success.title")}
            </h2>
            <p style={{ ...TEXT_STYLE.subtitle, fontFamily, color: theme.primaryOn, marginTop: 8 }}>
              {success === "report" ? t("need.success.subtitleReport") : t("need.success.subtitle")}
            </p>
            <p style={{ ...TEXT_STYLE.body, fontFamily, color: theme.textMuted, marginTop: 6, maxWidth: 440, lineHeight: LEADING.relaxed }}>
              {t("need.success.body")}
            </p>
            <button
              onClick={backToMine}
              className="flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.98] transition-transform"
              style={{
                marginTop: SPACE[4],
                height: 62,
                padding: "0 40px",
                borderRadius: theme.radiusMd,
                backgroundColor: theme.primary,
                border: "none",
                boxShadow: SHADOW.md,
                outline: "none",
              }}
            >
              <ClipboardList size={22} color={theme.textInverse} strokeWidth={2.4} />
              <span style={{ ...TEXT_STYLE.button, fontFamily, color: theme.textInverse }}>
                {t("need.success.back")}
              </span>
            </button>
          </motion.div>
        ) : (
        <div
          className="flex-1 min-h-0 overflow-hidden"
          style={{
            ...pageRailCard(strip),
            backgroundColor: theme.surface,
            borderRadius: theme.radiusXl,
            boxShadow: SHADOW.xl,
            border: theme.cardBorder,
          }}
        >
          {/* Category rail — a vertical list down the leading edge (left in
              English, right in Arabic: the row follows the page direction).
              Report an Issue stays in red — the one category that is not a
              request — but sits in line with the rest. */}
          <nav
            className="gap-2 py-7 px-5"
            style={{
              ...pageRail(strip, 320, theme.borderSubtle),
              backgroundColor: theme.surfaceInset,
            }}
          >
            {tabs.map((tb) => {
              const active = current === tb;
              const TIcon = tb.Icon;
              const isReportTab = tb.alert;
              const activeBg = isReportTab ? theme.error : theme.primary;
              const restTone = isReportTab ? theme.errorOn : theme.primaryOn;
              return (
                <button
                  key={tb.key}
                  onClick={() => setTab(tb.key)}
                  className="flex items-center gap-3 w-full cursor-pointer active:scale-[0.98] transition-transform"
                  style={{
                    minHeight: 64,
                    padding: "10px 14px",
                    borderRadius: theme.radiusMd,
                    backgroundColor: active ? activeBg : "transparent",
                    border: "none",
                    outline: "none",
                    boxShadow: active ? SHADOW.md : "none",
                    textAlign: "start",
                    ...pageRailItem(strip),
                  }}
                >
                  <span
                    className="shrink-0 flex items-center justify-center"
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: theme.radiusSm,
                      backgroundColor: active
                        ? "rgba(255,255,255,0.18)"
                        : isReportTab ? theme.errorSubtle : theme.primarySubtle,
                    }}
                  >
                    <TIcon size={20} color={active ? theme.textInverse : restTone} strokeWidth={2.2} />
                  </span>
                  <span
                    className="flex-1 min-w-0"
                    style={{
                      ...TEXT_STYLE.buttonSm,
                      fontFamily,
                      color: active ? theme.textInverse : isReportTab ? restTone : theme.textHeading,
                      lineHeight: 1.25,
                    }}
                  >
                    {tb.label}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Body */}
          <div className="ns-scroll flex-1 min-w-0 min-h-0 overflow-y-auto flex flex-col" style={{ padding: pageRailContentPad(compact) }}>
            {/* Section heading — in portrait the search goes under the title,
                full width */}
            <div className={`ns-head shrink-0 mb-4 flex ${portrait ? "flex-col items-stretch gap-3" : "items-center gap-6"}`}>
              <div className="flex-1 min-w-0">
                <h3 className="truncate" style={{ ...TEXT_STYLE.pageTitle, fontFamily, color: theme.textHeading }}>
                  {current?.title}
                </h3>
                <p style={{ ...TEXT_STYLE.body, fontFamily, color: theme.textMuted, marginTop: 4 }}>
                  {current?.sub}
                </p>
              </div>
              <SearchField value={query} onChange={setQuery} placeholder={t("need.search")} clearLabel={t("tv.clearSearch")} />
            </div>

              <div className="flex-1 min-h-0 flex flex-col">
                {/* Cards grid — scrolls vertically; fades + chevrons mark more above/below */}
                <div className="flex-1 min-h-0 relative">
                  <div
                    ref={gridScrollRef}
                    onScroll={updateScrollEdge}
                    className="ns-scroll absolute inset-0 overflow-y-auto"
                    style={{ touchAction: "pan-y", overscrollBehavior: "contain", paddingBottom: 8 }}
                  >
                    <div
                      key={`grid-${current?.key}`}
                      className="grid w-full"
                      style={{
                        /* One frame for every tab: 4 per row, 245 tall — the
                           height a 16:9 photo plus its label needs at this
                           width. Icon-only tabs use the same frame, so cards
                           never change size when the patient switches tab. */
                        gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
                        gridAutoRows: portrait ? "auto" : "245px",
                        columnGap: portrait ? "16px" : "24px",
                        rowGap: portrait ? "16px" : "20px",
                        padding: "4px 4px 0",
                      }}
                    >
                    {gridItems.map((card) => {
                      const CardIcon = card.Icon;
                      const isCompactCard = !!current?.iconArt;
                      const isReport = !!current?.alert;
                      const isPicked = picked.some((c) => c.key === card.key);
                      const isCardSelected = isMultiTab
                        ? isPicked
                        : (isCompactCard && selected?.cards[0]?.key === card.key);
                      /* Dynamic colour: red for report, brand primary for room care */
                      const accentColor = isReport ? theme.error : theme.primary;
                      const accentSubtle = isReport ? theme.errorSubtle : theme.primaryLight;

                      return (
                        <button
                          key={card.key}
                          onClick={() => (isMultiTab ? togglePick(card) : openSheet([card], gridKind))}
                          className="ns-card flex flex-col items-stretch cursor-pointer relative"
                          style={{
                            backgroundColor: theme.surface,
                            borderRadius: theme.radiusCard,
                            /* Token, not black-alpha: rgba(0,0,0,…) is
                               invisible against a dark card, which left these
                               with no edge at all in dark mode. */
                            border: isCardSelected
                              ? `2px solid ${accentColor}`
                              : theme.borderCard,
                            boxShadow: isCardSelected ? `0 0 0 1px ${accentColor}` : "none",
                            padding: 0,
                            outline: "none",
                            overflow: "hidden",
                            minHeight: 0,
                          }}
                        >
                          {isPicked && (
                            <div
                              className="absolute z-10 flex items-center justify-center"
                              style={{
                                top: 10,
                                [isRTL ? "left" : "right"]: 10,
                                width: 30,
                                height: 30,
                                borderRadius: theme.radiusFull,
                                backgroundColor: accentColor,
                                boxShadow: SHADOW.md,
                              }}
                            >
                              <Check size={18} color={theme.textInverse} strokeWidth={3} />
                            </div>
                          )}
                          {card.image ? (
                            /* Product photo — the box has the photo's own 16:9
                               shape, so the whole photo shows at every size and
                               the product keeps its margin (no crop, no zoom). */
                            <>
                              <div
                                style={{
                                  aspectRatio: "16 / 9",
                                  overflow: "hidden",
                                  backgroundColor: "#f5f5f5",
                                }}
                              >
                                <img
                                  src={card.image}
                                  alt={nameOf(card)}
                                  loading="lazy"
                                  draggable={false}
                                  style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    display: "block",
                                  }}
                                />
                              </div>
                              <div
                                className="shrink-0 text-center"
                                style={{ padding: "10px 8px 12px" }}
                              >
                                <span
                                  style={{
                                    ...TEXT_STYLE.cardTitle,
                                    fontFamily,
                                    color: theme.textHeading,
                                    display: "block",
                                  }}
                                >
                                  {nameOf(card)}
                                </span>
                              </div>
                            </>
                          ) : isCompactCard ? (
                            /* Icon art — fills the same 16:9 slot as a photo:
                               a soft field tinted with the card's colour (brand,
                               or red for Report an Issue), a ring, and the icon in
                               the full colour. Drawn from the theme, so it follows
                               every hospital's brand. */
                            <>
                              <div
                                className="flex items-center justify-center"
                                style={{
                                  aspectRatio: "16 / 9",
                                  background: `linear-gradient(135deg, color-mix(in srgb, ${accentColor} 5%, #fff), color-mix(in srgb, ${accentColor} 13%, #fff))`,
                                }}
                              >
                                <div
                                  className="flex items-center justify-center"
                                  style={{
                                    width: ring.size,
                                    height: ring.size,
                                    borderRadius: "50%",
                                    border: `${ring.border}px solid color-mix(in srgb, ${accentColor} 15%, #fff)`,
                                    backgroundColor: `color-mix(in srgb, ${accentColor} 6%, #fff)`,
                                  }}
                                >
                                  <CardIcon size={ring.icon} color={accentColor} strokeWidth={1.6} />
                                </div>
                              </div>
                              <div className="shrink-0 text-center" style={{ padding: "10px 8px 12px" }}>
                                <span
                                  style={{
                                    ...TEXT_STYLE.cardTitle,
                                    fontFamily,
                                    color: theme.textHeading,
                                    display: "block",
                                  }}
                                >
                                  {nameOf(card)}
                                </span>
                              </div>
                            </>
                          ) : (
                            /* Request fallback icon box */
                            <>
                              <div
                                className="ns-iconbox flex items-center justify-center"
                                style={{
                                  flex: 1,
                                  minHeight: 0,
                                  backgroundColor: theme.primaryLight,
                                }}
                              >
                                <CardIcon size={48} color={theme.primaryOnLight} strokeWidth={1.8} />
                              </div>
                              <div
                                className="shrink-0 text-center"
                                style={{ padding: "12px 8px 14px" }}
                              >
                                <span
                                  style={{
                                    ...TEXT_STYLE.cardTitle,
                                    fontFamily,
                                    color: theme.textHeading,
                                    display: "block",
                                  }}
                                >
                                  {nameOf(card)}
                                </span>
                              </div>
                            </>
                          )}
                        </button>
                      );
                    })}
                    </div>
                  </div>

                  {q && gridItems.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center gap-4" style={{ pointerEvents: "none" }}>
                      <span
                        className="flex items-center justify-center"
                        style={{ width: 88, height: 88, borderRadius: theme.radiusFull, backgroundColor: theme.primarySubtle }}
                      >
                        <Search size={40} color={theme.primaryOn} strokeWidth={1.8} />
                      </span>
                      <p style={{ ...TEXT_STYLE.subtitle, fontFamily, color: theme.textMuted, maxWidth: 420, lineHeight: LEADING.normal }}>
                        {t("need.empty.search")}
                      </p>
                    </div>
                  )}

                  {/* Edge fades — a soft hint that the list continues (no arrows) */}
                  {(["top", "bottom"] as const).map((edge) => {
                    const hidden = scrollEdge[edge];
                    return (
                      <div
                        key={edge}
                        className="absolute inset-x-0 flex justify-center transition-opacity duration-300"
                        style={{
                          [edge]: 0,
                          height: 44,
                          opacity: hidden ? 0 : 1,
                          pointerEvents: "none",
                          alignItems: edge === "top" ? "flex-start" : "flex-end",
                          background: `linear-gradient(to ${edge === "top" ? "bottom" : "top"}, ${theme.surface}, transparent)`,
                        }}
                      >
                      </div>
                    );
                  })}
                </div>

                {/* One constant-height footer under the grid: page dots in the
                    middle, and — only on the tabs that batch — the tick count
                    and the send button on either side. The row is always there
                    whether or not anything is ticked, so choosing an item never
                    resizes the cards above it. */}
                {/* Selection bar — the panel's white footer row (same as Meal
                    Ordering's), only while something is ticked. The grid rows are a fixed
                    height, so the bar arriving never resizes a card. */}
                <AnimatePresence>
                  {isMultiTab && picked.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 16 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="shrink-0 flex items-center justify-between"
                      style={{
                        margin: compact ? "12px -16px -16px" : "16px -32px -28px",
                        padding: compact ? "12px 16px" : "20px 40px",
                        gap: 12,
                        backgroundColor: theme.surface,
                        borderTop: `1.5px solid ${theme.borderCardColor}`,
                      }}
                    >
                      <button
                        onClick={() => setPicked([])}
                        className="flex items-center gap-[10px] cursor-pointer active:scale-95 transition-transform"
                        style={{
                          height: 60,
                          padding: "0 28px",
                          borderRadius: theme.radiusMd,
                          backgroundColor: theme.surface,
                          border: `1.5px solid ${theme.primary}`,
                          outline: "none",
                          boxShadow: SHADOW.md,
                          /* Portrait: the two buttons share a narrow row, one line each. */
                          ...(portrait ? { height: 56, padding: "0 12px", gap: 8, whiteSpace: "nowrap" as const } : {}),
                        }}
                      >
                        <X size={portrait ? 18 : 20} color={theme.primaryOn} strokeWidth={2.5} />
                        <span style={{ ...(portrait ? TEXT_STYLE.buttonSm : TEXT_STYLE.button), fontWeight: WEIGHT.semibold, fontFamily, color: theme.primaryOn }}>
                          {t("need.multi.clear")}
                        </span>
                      </button>
                      <button
                        onClick={() => openSheet(picked, gridKind)}
                        className="flex items-center justify-center gap-[10px] cursor-pointer active:scale-[0.97] transition-transform"
                        style={{
                          height: 60,
                          padding: "0 32px",
                          borderRadius: theme.radiusMd,
                          backgroundColor: theme.primary,
                          border: "none",
                          outline: "none",
                          boxShadow: SHADOW.md,
                          ...(portrait ? { height: 56, padding: "0 16px", whiteSpace: "nowrap" as const } : {}),
                        }}
                      >
                        <span style={{ ...(portrait ? TEXT_STYLE.buttonSm : TEXT_STYLE.button), ...(portrait ? { fontWeight: WEIGHT.bold } : {}), fontFamily, color: theme.textInverse }}>
                          {t("need.multi.continue")} ({picked.length})
                        </span>
                        {!portrait && <ChevronRight
                          size={22}
                          color={theme.textInverse}
                          strokeWidth={2.4}
                          style={isRTL ? { transform: "scaleX(-1)" } : undefined}
                        />}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
          </div>
        </div>
        )}
      </div>

      {/* ─── Notes dialog ─── */}
      <AnimatePresence>
        {selected && (
          /* The shared popup (dialogKit.tsx), the content size: titled with
             the item that was tapped, one line asking for notes, the form,
             then Cancel and Send. */
          <DialogFrame size="content" zIndex={60} onClose={closeSheet}>
            <DialogTitleBar
              title={selected.cards.length > 1 ? t("need.multi.selected", String(selected.cards.length)) : nameOf(selected.cards[0])}
              onClose={closeSheet}
              /* The tab's icon, not the item's: items are photos from the
                 server, unreadable at tile size; the title and the chip
                 already name the item. */
              icon={tabOf(selected.kind)?.Icon ?? HandHelping}
              tone={isReportSheet ? "danger" : "brand"}
            />
            <DialogText style={{ marginTop: "8px", marginBottom: "20px" }}>
              {isReportSheet ? t("need.report.whatIssue") : selected.kind === "complaint" ? t("need.complaint.whatHappened") : t("need.notes.title")}
            </DialogText>

              {/* What is about to be sent — a last look before it goes, and a
                  way to drop one without going back to the grid. */}
              {isBatchSheet && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {selected.cards.map((card) => (
                    <button
                      key={card.key}
                      onClick={() => {
                        const next = selected.cards.filter((c) => c.key !== card.key);
                        setPicked(next);
                        if (next.length === 0) closeSheet();
                        else setSelected({ cards: next, kind: selected.kind });
                      }}
                      className="flex items-center gap-2 cursor-pointer active:scale-95 transition-transform"
                      style={{
                        padding: "8px 14px",
                        borderRadius: theme.radiusFull,
                        backgroundColor: theme.primaryLight,
                        border: theme.borderCard,
                        outline: "none",
                      }}
                    >
                      <span style={{ ...TEXT_STYLE.buttonSm, fontFamily, color: theme.primaryOn }}>
                        {nameOf(card)}
                      </span>
                      <X size={15} color={theme.primaryOn} strokeWidth={2.6} />
                    </button>
                  ))}
                </div>
              )}

              {/* Issue-type chip selector (report only) */}
              {isReportSheet && ISSUE_CHIPS[selected.cards[0].key] && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {ISSUE_CHIPS[selected.cards[0].key].map((chipKey) => {
                    const isActive = selectedChip === chipKey;
                    return (
                      <button
                        key={chipKey}
                        onClick={() => setSelectedChip(isActive ? null : chipKey)}
                        className="cursor-pointer active:scale-95 transition-transform"
                        style={{
                          padding: "8px 16px",
                          borderRadius: theme.radiusFull,
                          backgroundColor: isActive ? theme.errorSubtle : theme.surface,
                          border: `1.5px solid ${isActive ? theme.error : theme.borderCardColor}`,
                          outline: "none",
                          fontFamily,
                          fontSize: TYPE_SCALE.base,
                          fontWeight: isActive ? WEIGHT.bold : WEIGHT.medium,
                          color: isActive ? theme.errorOn : theme.textHeading,
                        }}
                      >
                        {t(chipKey)}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Which language — required, so the ward sends the right person */}
              {asksLanguage && (
                <div className="mb-4">
                  <p style={{ ...TEXT_STYLE.body, fontFamily, color: theme.textHeading, marginBottom: 10, fontWeight: WEIGHT.semibold }}>
                    {t("need.support.interpreter.which")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {LANGUAGE_CHIPS.map((chipKey) => {
                      const isActive = selectedChip === chipKey;
                      return (
                        <button
                          key={chipKey}
                          onClick={() => setSelectedChip(isActive ? null : chipKey)}
                          className="cursor-pointer active:scale-95 transition-transform"
                          style={{
                            minHeight: 48,
                            padding: "10px 18px",
                            borderRadius: theme.radiusFull,
                            backgroundColor: isActive ? theme.primaryLight : theme.surface,
                            border: `1.5px solid ${isActive ? theme.primary : theme.borderCardColor}`,
                            outline: "none",
                            fontFamily,
                            fontSize: TYPE_SCALE.base,
                            fontWeight: isActive ? WEIGHT.bold : WEIGHT.medium,
                            color: isActive ? theme.primaryOn : theme.textHeading,
                          }}
                        >
                          {t(chipKey)}
                        </button>
                      );
                    })}
                  </div>
                  {selectedChip === "need.lang.other" && (
                    <p style={{ ...TEXT_STYLE.helper, fontFamily, color: theme.textMuted, marginTop: 8 }}>
                      {t("need.lang.otherHint")}
                    </p>
                  )}
                </div>
              )}

              {/* Details label */}
              {isReportSheet && (
                <p style={{ ...TEXT_STYLE.body, fontFamily, color: theme.textMuted, marginBottom: 8 }}>
                  {t("need.report.addDetails")}
                </p>
              )}

              <textarea
                className="ns-textarea w-full"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                /* "Describe the issue" is the wording for a fault report; a
                   supplies request is not an issue. */
                placeholder={t(isReportSheet || selected.kind === "complaint" ? "need.notes.placeholder" : "need.notes.placeholderRequest")}
                rows={3}
                maxLength={800}
                dir={isRTL ? "rtl" : "ltr"}
                style={{
                  resize: "none",
                  borderRadius: theme.radiusMd,
                  border: theme.borderCard,
                  backgroundColor: theme.background,
                  padding: "16px 18px",
                  fontFamily,
                  ...TEXT_STYLE.body,
                  color: theme.textHeading,
                  outline: "none",
                  textAlign: isRTL ? "right" : "left",
                }}
              />
              {selected.kind === "request" && (
                <p style={{ ...TEXT_STYLE.helper, fontFamily, color: theme.textMuted, marginTop: 8 }}>
                  {t("need.notes.optional")}
                </p>
              )}

              {sendError && (
                <p role="alert" style={{ ...TEXT_STYLE.body, fontFamily, color: theme.errorOn, fontWeight: WEIGHT.semibold, marginTop: 14 }}>
                  {sendError}
                </p>
              )}

              <DialogActions>
                <DialogButton kind="secondary" label={t("need.cancel")} onClick={closeSheet} />
                <DialogButton
                  kind={isReportSheet ? "danger" : "primary"}
                  label={sending ? t("need.sending") : isReportSheet ? t("need.report.submit") : t("need.send")}
                  onClick={sendRequest}
                  disabled={languageMissing || sending}
                />
              </DialogActions>
          </DialogFrame>
        )}
      </AnimatePresence>

      {/* ─── My Requests overlay (popup, same pattern as FoodOrdering My Orders) ─── */}
      <AnimatePresence>
        {showRequestsOverlay && (
          <motion.div
            key="requests-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-50 flex flex-col"
            style={{ backgroundColor: theme.overlay, backdropFilter: "blur(4px)" }}
          >
            <div
              className={`flex-1 flex flex-col rounded-[28px] overflow-hidden ${compact ? "m-4 mt-3" : "m-8 mt-4"}`}
              style={{ backgroundColor: theme.surface, border: theme.cardBorder, boxShadow: SHADOW["2xl"] }}
            >
              {/* Overlay header */}
              <div className={`shrink-0 flex items-center justify-between ${compact ? "px-4 py-4" : "px-8 py-5"}`} style={{ borderBottom: `1px solid ${theme.borderDefault}` }}>
                <div className="flex items-center gap-3">
                  <div style={{
                    width: 40, height: 40, borderRadius: 10,
                    backgroundColor: theme.primaryLight,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <ClipboardList size={20} color={theme.primaryOnLight} />
                  </div>
                  <span style={{ fontFamily, fontSize: "20px", fontWeight: WEIGHT.bold, color: theme.textHeading }}>
                    {t("need.tab.mine")}
                  </span>
                </div>
                <button
                  onClick={() => setShowRequestsOverlay(false)}
                  className="flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  style={{
                    width: 40, height: 40, borderRadius: 10,
                    backgroundColor: theme.tileInactiveBg, border: "none", outline: "none",
                    color: theme.textMuted, fontSize: "20px",
                  }}
                >
                  ✕
                </button>
              </div>
              {/* Category tabs + total — fixed above the list; only the list scrolls */}
              {(() => {
                const filters: { key: Tab; label: string }[] = [{ key: "all", label: t("need.mine.all") }, ...tabs];
                return (
                  /* Phones: the filters scroll sideways in one row, the
                     total under them. */
                  <div className={`shrink-0 flex justify-between ${compact ? "flex-col items-stretch gap-2 px-4 pt-4 pb-2" : "items-center gap-4 px-8 pt-6 pb-4"}`}>
                    <div
                      className={`flex items-center ${compact ? "gap-2" : "gap-3 flex-wrap"}`}
                      style={compact ? { overflowX: "auto", scrollbarWidth: "none", margin: "0 -16px", padding: "0 16px" } : undefined}
                    >
                      {filters.map((f) => {
                        const active = mineFilter === f.key;
                        const count = f.key === "all" ? rows.length : rows.filter((r) => r.kind === f.key).length;
                        return (
                          <button
                            key={f.key}
                            onClick={() => setMineFilter(f.key)}
                            className="flex items-center gap-3 cursor-pointer active:scale-95 transition-transform"
                            style={{
                              ...(compact ? { flexShrink: 0, whiteSpace: "nowrap" as const } : {}),
                              padding: compact ? "11px 16px" : "13px 22px",
                              borderRadius: theme.radiusFull,
                              backgroundColor: active ? theme.primary : theme.surface,
                              border: active ? "none" : `1.5px solid ${theme.borderCardColor}`,
                              outline: "none",
                            }}
                          >
                            <span style={{ ...TEXT_STYLE.buttonSm, fontFamily, color: active ? theme.textInverse : theme.textMuted }}>
                              {f.label}
                            </span>
                            <span
                              className="flex items-center justify-center"
                              style={{
                                minWidth: 28, height: 28, padding: "0 8px",
                                borderRadius: theme.radiusFull,
                                backgroundColor: active ? "rgba(255,255,255,0.15)" : theme.tileInactiveBg,
                                fontFamily, fontSize: TYPE_SCALE.sm, fontWeight: WEIGHT.semibold,
                                color: active ? theme.textInverse : theme.textHeading,
                              }}
                            >
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <span className="shrink-0" style={{ fontFamily, fontSize: TYPE_SCALE.md, fontWeight: WEIGHT.semibold, color: theme.textMuted }}>
                      {t("need.mine.count", String(shown.length))}
                    </span>
                  </div>
                );
              })()}
              {/* Overlay content */}
              <div className={`flex-1 min-h-0 overflow-y-auto pt-2 flex flex-col ${compact ? "px-4 pb-4" : "px-8 pb-6"}`}>
                {shown.length === 0 ? (
                  /* flex-1: centred in the space under the tabs, not pinned to the top */
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 min-h-[300px]">
                    <div
                      className="flex items-center justify-center"
                      style={{
                        width: 96, height: 96,
                        borderRadius: theme.radiusFull,
                        backgroundColor: theme.primarySubtle,
                      }}
                    >
                      <Inbox size={44} color={theme.primaryOn} strokeWidth={1.8} />
                    </div>
                    <p style={{ ...TEXT_STYLE.sectionTitle, fontFamily, color: theme.textHeading }}>
                      {tabOf(mineFilter)?.alert ? t("need.empty.reportTitle") : t("need.empty.title")}
                    </p>
                    {/* The category's own subheading, and the button goes
                        straight to it. */}
                    <p style={{ ...TEXT_STYLE.body, fontFamily, color: theme.textMuted, maxWidth: 560 }}>
                      {tabOf(mineFilter)?.sub ?? t("need.header.subtitle")}
                    </p>
                    <button
                      onClick={() => {
                        setShowRequestsOverlay(false);
                        setTab((tabOf(mineFilter) ?? tabs[0])?.key ?? "request");
                      }}
                      className="flex items-center gap-[10px] cursor-pointer active:scale-95 transition-transform"
                      style={{
                        marginTop: 8,
                        height: 60,
                        padding: compact ? "0 18px" : "0 28px",
                        borderRadius: theme.radiusMd,
                        backgroundColor: theme.surface,
                        border: `1.5px solid ${theme.primary}`,
                        outline: "none",
                        boxShadow: SHADOW.md,
                      }}
                    >
                      <span style={{ ...TEXT_STYLE.button, fontWeight: WEIGHT.semibold, fontFamily, color: theme.primaryOn }}>
                        {t("need.empty.goTo", (tabOf(mineFilter) ?? tabs[0])?.label ?? "")}
                      </span>
                      <ChevronRight size={22} color={theme.primaryOn} strokeWidth={2.5} style={isRTL ? { transform: "scaleX(-1)" } : undefined} />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {shown.map((r) => {
                      const st = r.style;
                      const StatusIcon = st.Icon;
                      const isComplaint = !!tabOf(r.kind)?.alert || r.kind === "complaint";
                      const typeColor = isComplaint ? theme.accent : theme.primary;
                      /* Each row wears its category's icon — the same glyph as
                         the tab it was sent from. */
                      const RowIcon = tabOf(r.kind)?.Icon ?? HandHelping;
                      /* Status pill — at the row's end; on phones under the
                         row's text, where there is width for it. */
                      const statusPill = (
                          <div
                            className={`shrink-0 ${compact ? "inline-flex mt-2" : "flex"} items-center gap-2`}
                            style={{
                              padding: compact ? "8px 14px" : "10px 18px",
                              borderRadius: theme.radiusFull,
                              backgroundColor: `color-mix(in srgb, ${st.fg} 12%, transparent)`,
                              border: `1.5px solid color-mix(in srgb, ${st.fg} 28%, transparent)`,
                            }}
                          >
                            <StatusIcon size={18} color={st.fg} strokeWidth={2.2} />
                            <span
                              style={{
                                fontFamily,
                                fontSize: TYPE_SCALE.base,
                                fontWeight: WEIGHT.bold,
                                color: st.fg,
                                whiteSpace: "nowrap",
                                lineHeight: 1,
                              }}
                            >
                              {r.status}
                            </span>
                          </div>
                      );
                      return (
                        <div
                          key={r.id}
                          className={`flex ${compact ? "items-start gap-3" : "items-center gap-5"}`}
                          style={{
                            backgroundColor: theme.surface,
                            borderRadius: theme.radiusLg,
                            border: theme.borderCard,
                            padding: compact ? "14px" : "18px 22px",
                          }}
                        >
                          <div
                            className="shrink-0 flex items-center justify-center"
                            style={{
                              width: compact ? 44 : 60, height: compact ? 44 : 60,
                              borderRadius: theme.radiusMd,
                              backgroundColor: isComplaint ? theme.errorSubtle : theme.primaryLight,
                            }}
                          >
                            <RowIcon size={compact ? 22 : 30} color={isComplaint ? theme.errorOn : theme.primaryOnLight} strokeWidth={1.8} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <span
                              className="inline-flex items-center mb-1.5"
                              style={{
                                padding: "3px 12px",
                                borderRadius: theme.radiusFull,
                                backgroundColor: `color-mix(in srgb, ${typeColor} 14%, transparent)`,
                                color: typeColor,
                                fontFamily,
                                fontSize: TYPE_SCALE.sm,
                                fontWeight: WEIGHT.bold,
                                letterSpacing: "0.6px",
                                textTransform: "uppercase",
                                lineHeight: 1.35,
                              }}
                            >
                              {isComplaint ? t("need.type.complaint") : t("need.type.request")}
                            </span>
                            <p style={{ ...TEXT_STYLE.cardTitle, fontFamily, color: theme.textHeading }}>
                              {r.names.join(", ")}
                            </p>
                            {r.note ? (
                              <p
                                className="truncate"
                                style={{ ...TEXT_STYLE.caption, fontFamily, color: theme.textMuted, marginTop: 3 }}
                              >
                                "{r.note}"
                              </p>
                            ) : null}
                            <div className="flex items-center gap-1.5 mt-1.5">
                              <Clock size={14} color={theme.textDisabled} />
                              <span style={{ ...TEXT_STYLE.caption, fontFamily, color: theme.textMuted }}>
                                {t("need.requestedOn")} {formatDateTime(r.createdAt)}
                              </span>
                            </div>
                            {r.ref && <span
                              style={{
                                display: "block",
                                marginTop: 4,
                                fontFamily,
                                fontSize: TYPE_SCALE.sm,
                                fontWeight: WEIGHT.normal,
                                color: theme.textDisabled,
                                letterSpacing: "0.2px",
                              }}
                            >
                              {t("need.ref", r.ref)}
                            </span>}
                            {compact && statusPill}
                          </div>
                          {!compact && statusPill}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
