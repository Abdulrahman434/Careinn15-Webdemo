import * as React from "react";
import { useState, useCallback, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft, ArrowRight, Sun, Sunrise, Coffee, Moon,
  Check, Clock, Calendar, Utensils, Soup, ClipboardList, ChefHat,
  Star, Heart, Droplets, Flame, Snowflake,
  Baby, User, FlaskConical, ChevronDown, ChevronRight, ChevronLeft, Home,
  AlertTriangle, X, Plus, ShieldAlert, Sparkles, CheckCircle2, Circle, SlidersHorizontal, Trash2,
  CalendarClock,
  type LucideIcon,
} from "lucide-react";
import { InternalPageHeader } from "./InternalPageHeader";
import { ConfirmDialog } from "./ConfirmDialog";
import { useTheme, TYPE_SCALE, WEIGHT, TEXT_STYLE, SHADOW } from "./ThemeContext";
import { useLocale, type Locale } from "./i18n";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { ApiImage } from "./ApiImage";
import { orderWindowStart, ORDER_WINDOW_END } from "./orderWindow";
import { orderRef, useOrders } from "./OrderStore";
import { useNurseStore, nurseActions } from "./NurseDataStore";
import { useToast } from "./ToastNotifications";
import mealSvg from "../../imports/meal.svg";
import roomSvg from "../../imports/room.svg";
import dietSvg from "../../imports/diet.svg";
import allergiesSvg from "../../imports/allergies.svg";
import {
  type DietType, type MealId as MealIdData, type GroupMode as GroupModeData,
  type MenuGroup, type GroupItem,
  DIET_CONFIG, FOOD_PHOTOS,
  getMenuGroups, getKidsBreakfastGroups, MEAL_WINDOWS,
} from "./menuData";
import { useReloadHold } from "../lib/reloadSafety";
import { useCloseWhenHidden } from "../lib/screenSections";
import { useCanvasSize } from "../lib/canvasSize";

/* ═══════════════════════════════════════════════════════════════════════════
 * TYPES
 * ═══════════════════════════════════════════════════════════════════════════ */

type MealId = MealIdData;
/* "My Orders" is an overlay from anywhere, never a step of its own: it used
   to exist twice, once as this step and once as the overlay the top bar
   opens, showing the same HistoryView either way. */
type Step = "landing" | "select-type" | "select-meal" | "kids-breakfast-type" | "build-meal" | "confirmed";
type OrderFor = "patient" | "guest";
type GroupMode = GroupModeData;
type KidsBreakfastType = "hot" | "cold" | null;
/** How much of a day the patient has actually sent: none of it, part of it,
 *  or every meal on it. The notice says a different thing for each. */
type DayOrderStatus = "none" | "some" | "all";

interface MealPeriod {
  id: MealId;
  label: { en: string; ar: string };
  /* Lucide's own type. A hand-written `ComponentType<{size?: number}>` looks
     equivalent but is not assignable from a lucide icon: theirs takes
     `string | number`, and the narrower prop makes the component contravariant
     in a way TypeScript rejects. */
  icon: LucideIcon;
  timeRange: string;
  hours: [number, number];
  orderCutoff: number;
  bgImage: string;
  color: string;
  groups: MenuGroup[];
}

type Selections = Record<string, string[]>;

/** One meal the patient has built but not yet sent to the kitchen.
 *  Keyed by day + meal, so re-opening a meal replaces it rather than
 *  stacking a second copy of the same dinner. */
interface PendingMeal {
  dayOffset: number;
  mealId: MealId;
  selections: Selections;
  orderData: any;
}

const pendingKey = (dayOffset: number, mealId: MealId) => `${dayOffset}:${mealId}`;

/* ═══════════════════════════════════════════════════════════════════════════
 * BUILD MEAL PERIODS from menuData
 * ═══════════════════════════════════════════════════════════════════════════ */

const P = FOOD_PHOTOS;

const MEAL_ICONS: Record<MealId, LucideIcon> = {
  breakfast: Sun,
  lunch:     Coffee,
  dinner:    Moon,
};

const MEAL_BG_IMAGES: Record<MealId, string> = {
  breakfast: P.breakfastBg,
  lunch:     P.lunchBg,
  dinner:    P.dinnerBg,
};

/* The photograph a meal is shown by. One file per meal serves the card's hero
   and the menu banner alike; the two differ only in the crop their container
   takes out of it. The card centres its crop; the banner is a far shallower
   slice, so `menuBand` names the height on the plate it should be taken from.

   There is deliberately no horizontal figure here. The banner is ~1306×165 and
   every photograph is 4:3, so `object-fit: cover` scales the image to the
   banner's WIDTH and crops it top and bottom: the horizontal slack is exactly
   0px, and an `object-position` X term cannot move the framing by a pixel. All
   that decides which half of the banner the food lands in is which side of the
   source frame it was shot on — recorded here as `foodSide` — so the banner
   mirrors the photograph when the food would otherwise fall under the text's
   gradient. */
const MEAL_CARD_PHOTOS: Record<MealId, { src: string; menuBand: number; foodSide: "left" | "right"; alt: { en: string; ar: string } }> = {
  breakfast: {
    src: "/assets/meals/breakfast.webp",
    /* Eggs and toast fill the right of the frame; the left is bare counter. */
    menuBand: 56, foodSide: "right",
    alt: {
      en: "Breakfast tray: scrambled eggs, toast, fruit and juice",
      ar: "صينية الفطور: بيض مخفوق وخبز محمص وفواكه وعصير",
    },
  },
  lunch: {
    src: "/assets/meals/lunch.webp",
    /* Fruit bowl and plate sit right of centre, bare counter to the left. */
    menuBand: 72, foodSide: "right",
    alt: {
      en: "Lunch tray: grilled chicken with rice, vegetables, salad and fruit",
      ar: "صينية الغداء: دجاج مشوي مع أرز وخضار وسلطة وفواكه",
    },
  },
  dinner: {
    src: "/assets/meals/dinner.webp",
    /* The plate is shot left of centre; the right is napkin and cutlery. */
    menuBand: 64, foodSide: "left",
    alt: {
      en: "Dinner tray: baked salmon with mashed potato, vegetables and soup",
      ar: "صينية العشاء: سمك سلمون بالفرن مع بطاطس مهروسة وخضار وشوربة",
    },
  },
};

function buildMeals(diet: DietType, dayOfWeek: number, kidsBreakfastType?: KidsBreakfastType): MealPeriod[] {
  const mealIds: MealId[] = ["breakfast", "lunch", "dinner"];
  return mealIds.map((mealId) => {
    const w = MEAL_WINDOWS[mealId];
    let groups: MenuGroup[];
    if (diet === "kids" && mealId === "breakfast" && kidsBreakfastType) {
      groups = getKidsBreakfastGroups(kidsBreakfastType);
    } else {
      groups = getMenuGroups(diet, mealId, dayOfWeek);
    }
    return {
      id: mealId,
      label: w.label,
      icon: MEAL_ICONS[mealId],
      timeRange: w.timeRange,
      hours: w.hours,
      orderCutoff: w.orderCutoff,
      bgImage: MEAL_BG_IMAGES[mealId],
      color: w.color,
      groups,
    };
  });
}

/* ═══════════════════════════════════════════════════════════════════════════
 * HELPERS
 * ═══════════════════════════════════════════════════════════════════════════ */

function isMealActive(hours: [number, number]): boolean {
  const h = new Date().getHours();
  return h >= hours[0] && h < hours[1];
}

/** Global toggle: when false, all meals are always orderable (testing mode). */
let _enforceOrderTime = typeof window !== "undefined" ? localStorage.getItem("fo_enforceTime") !== "false" : true;
function setEnforceOrderTime(v: boolean) { _enforceOrderTime = v; if (typeof window !== "undefined") localStorage.setItem("fo_enforceTime", String(v)); }
function getEnforceOrderTime() { return _enforceOrderTime; }

/* ── Ordering rules ───────────────────────────────────────────────────
 * The kitchen takes orders in one window each afternoon, 4:00 PM - 8:00 PM
 * (2:00 PM at Fakeeh),
 * and that window buys exactly one day: tomorrow. One window for all three
 * meals, replacing the old per-meal orderCutoff, so the patient has a single
 * time to remember rather than three.
 *
 * The two days after tomorrow stay on screen and their menus open and read
 * like any other day's — they just cannot be ordered yet, because their own
 * window has not come round. That is a wait, not a lockout, and every surface
 * here says so: no padlock, no greyed-out day, only "Menu preview".
 *
 * A missed cutoff is not a missed meal: the kitchen sends a standard meal for
 * anything not ordered. The meal cards carry that promise, because the patient
 * most likely to miss the cutoff is the one who most needs to know they will
 * still be fed. */

/** Tomorrow and the two days after it. Today is already in the kitchen's
 *  hands by the time this window opens, so the run starts at +1. */
const ORDER_DAY_OFFSETS = [1, 2, 3] as const;

/** The one day this evening's window can actually buy. */
const ORDERABLE_DAY_OFFSET = 1;
const isOrderableDay = (offset: number) => offset === ORDERABLE_DAY_OFFSET;

/** Where tomorrow's meal stands in today's cycle.
 *
 *  "before"  the menu is readable, nothing can be chosen yet
 *  "open"    4-8 PM: choose, or change what was already chosen
 *  "closed"  8 PM onwards: whatever stands is final, and anything not chosen
 *            has been ordered as a standard meal (see OrderStore)
 *
 *  Only ever asked about ORDERABLE_DAY_OFFSET. The days behind it are preview
 *  regardless of the clock — their own window has not come round. */
export type OrderWindowState = "before" | "open" | "closed";

function orderWindowState(): OrderWindowState {
  if (!_enforceOrderTime) return "open";
  const now = new Date();
  const nowHours = now.getHours() + now.getMinutes() / 60;
  if (nowHours < orderWindowStart()) return "before";
  if (nowHours < ORDER_WINDOW_END) return "open";
  return "closed";
}

function isOrderWindowOpen(): boolean {
  return orderWindowState() === "open";
}

/** The state, re-read as the clock crosses 4 PM and 8 PM, so a screen left
 *  open through either boundary changes with it instead of going stale. */
function useOrderWindowState(): OrderWindowState {
  const [state, setState] = React.useState<OrderWindowState>(orderWindowState);
  React.useEffect(() => {
    const tick = () => setState((prev) => {
      const next = orderWindowState();
      return next === prev ? prev : next;
    });
    const timer = setInterval(tick, 20_000);
    return () => clearInterval(timer);
  }, []);
  return state;
}

/** The BCP-47 tag for the active language.
 *
 *  The rest of this screen still picks its wording off `isRTL`, which cannot
 *  tell Arabic from Urdu; passing the real locale is what lets a date or a
 *  time land in Urdu rather than Arabic for a `ur` patient. Callers that have
 *  only the boolean keep the old behaviour. */
function localeTag(isRTL: boolean, locale?: Locale): string {
  if (locale) return locale === "ar" ? "ar-SA" : locale === "ur" ? "ur-PK" : "en-US";
  return isRTL ? "ar-SA" : "en-US";
}

/** Format a decimal hour (e.g. 11.5) as "11:30 AM" */
function formatHour(h: number, isRTL: boolean, locale?: Locale): string {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  const d = new Date();
  d.setHours(hh, mm, 0, 0);
  return d.toLocaleTimeString(localeTag(isRTL, locale), { hour: "numeric", minute: "2-digit", hour12: true });
}

/** Format a moment as "5:09 PM", to match `formatHour` above. */
function formatClock(d: Date, isRTL: boolean, locale?: Locale): string {
  return d.toLocaleTimeString(localeTag(isRTL, locale), { hour: "numeric", minute: "2-digit", hour12: true });
}

/** "4:00 PM – 8:00 PM" in the active language. */
function orderWindowLabel(isRTL: boolean): string {
  return `${formatHour(orderWindowStart(), isRTL)} – ${formatHour(ORDER_WINDOW_END, isRTL)}`;
}

/** The calendar date `offset` days from today. */
function dayForOffset(offset: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d;
}

function formatDayLong(offset: number, isRTL: boolean): string {
  return dayForOffset(offset).toLocaleDateString(isRTL ? "ar-SA" : "en-US",
    { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

/** Weekday alone — the day tabs are narrow. */
function formatDayWeekday(offset: number, isRTL: boolean, locale?: Locale): string {
  return dayForOffset(offset).toLocaleDateString(localeTag(isRTL, locale), { weekday: "long" });
}

/** Day + month, shown under the weekday in the day tabs. */
function formatDayShort(offset: number, isRTL: boolean): string {
  return dayForOffset(offset).toLocaleDateString(isRTL ? "ar-SA" : "en-US", { day: "numeric", month: "short" });
}

/** The date under a day tab's name. Tomorrow's tab is named for its relation
 *  to today rather than its weekday, so its date carries the weekday too; the
 *  other tabs are already named for theirs and only need the date. */
function formatDayTabDate(offset: number, isRTL: boolean): string {
  const locale = isRTL ? "ar-SA" : "en-US";
  return isOrderableDay(offset)
    ? dayForOffset(offset).toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric" })
    : dayForOffset(offset).toLocaleDateString(locale, { month: "short", day: "numeric" });
}

function locTimeRange(tr: string, isRTL: boolean): string {
  if (!isRTL) return tr;
  return tr.replace(/AM/g, "صباحًا").replace(/PM/g, "مساءً");
}

function getInitialSelections(meal: MealPeriod): Selections {
  const sel: Selections = {};
  meal.groups.forEach((g) => {
    sel[g.id] = g.mode === "included" ? g.items.map((i) => i.id) : [];
  });
  return sel;
}

function getRequiredGroups(meal: MealPeriod) {
  return meal.groups.filter((g) => g.mode !== "included");
}

function isOrderComplete(meal: MealPeriod, selections: Selections): boolean {
  return getRequiredGroups(meal).every((g) => {
    const needed = g.mode === "choose-2" ? 2 : 1;
    return (selections[g.id] || []).length >= needed;
  });
}

function countCompleted(meal: MealPeriod, selections: Selections): number {
  return getRequiredGroups(meal).filter((g) => {
    const needed = g.mode === "choose-2" ? 2 : 1;
    return (selections[g.id] || []).length >= needed;
  }).length;
}

/* ═══════════════════════════════════════════════════════════════════════════
 * DEMO DIET TYPES (cycle list for the demo switcher)
 * ═══════════════════════════════════════════════════════════════════════════ */

const DEMO_PATIENT = { name: { en: "Sara Saleh", ar: "سارة صالح" }, room: "Room 412" };

/* ═══════════════════════════════════════════════════════════════════════════
 * MAIN COMPONENT
 * ═══════════════════════════════════════════════════════════════════════════ */

/* ── Resolve CSS custom properties for theme-driven colors ── */
const TEAL = "var(--fo-primary)";
const TEAL_50 = "rgba(var(--fo-primary-rgb), 0.31)";
const TEAL_25 = "rgba(var(--fo-primary-rgb), 0.15)";
const TEAL_20 = "rgba(var(--fo-primary-rgb), 0.12)";
const TEAL_15 = "rgba(var(--fo-primary-rgb), 0.09)";
const TEAL_DARK = "var(--fo-primary-dark)";
/* Channels, not a colour: the menu banner fades this brand surface out over
   the photograph and needs an alpha on it. */
const TEAL_DARK_RGB = "var(--fo-primary-dark-rgb)";
const SECONDARY = "var(--fo-secondary)";
const GREEN = "#3FC168";
/* "Open for ordering": one green for light and dark alike. Picked midway in
   lightness so it measures ~4:1 on the white card and on the dark one — no
   per-mode value to keep in step. */
const OPEN_GREEN = "#1A9447";
/* Neutral surfaces, ink and status chips. Values come from `foVars` below so
   this screen follows light/dark instead of being a fixed white sheet. */
const SHEET = "var(--fo-sheet)";
const SHEET_2 = "var(--fo-sheet-2)";
const TINT_BG = "var(--fo-tint-bg)";
const INK = "var(--fo-ink)";
const INK_2 = "var(--fo-ink-2)";
const INK_3 = "var(--fo-ink-3)";
const LINE = "var(--fo-line)";
const CARD_LINE = "var(--fo-card-line)";
/** A card only turns brand once the patient has chosen it. */
const CARD_LINE_SEL = "var(--fo-card-line-selected)";
const CARD_LINE_1 = `1.5px solid ${CARD_LINE}`;
/* Avatar (48) + vertical padding (2×16) + the divider under it. */
const PATIENT_BAR_H = 81.5;
const LINE_1 = `1px solid ${LINE}`;
/* Foreground-safe brand colours — lifted in dark mode. Use for text/icons. */
const TEAL_ON = "var(--fo-primary-on)";
const SECONDARY_ON = "var(--fo-secondary-on)";
/* Pale status chips resolve to a dark tint of the same hue in dark mode. */
const CHIP_OK = "var(--fo-chip-ok)";
const CHIP_WARN = "var(--fo-chip-warn)";
const CHIP_ERR = "var(--fo-chip-err)";
const CHIP_INFO = "var(--fo-chip-info)";
const ON_OK = "var(--fo-on-ok)";
const ON_WARN = "var(--fo-on-warn)";
const ON_ERR = "var(--fo-on-err)";
const ON_INFO = "var(--fo-on-info)";
/* The green a "you picked this" tick badge is filled with, everywhere in the
   flow: Order For, Breakfast Type, and the meal cards. A tick means the same
   thing on all three, so it is the same green on all three — GREEN above stays
   the status colour, for pills and card borders. */
const TICK_GREEN = "#2DCC06";
const TICK_GREEN_SHADOW = "rgba(45,204,6,0.34)";
const TEAL_BG_TINT = "var(--fo-bg-tint)";
/* What the theme says text on a brand-coloured surface should be. */
const TEXT_ON_BRAND = "var(--hbs-text-inverse, #fff)";
/* Deliberately not a brand colour: a neutral scrim under text that sits on a
   photograph. The lighter brand palettes (the orange and the greens) leave the
   16px line short of AA against a pale plate without it. */
const PHOTO_TEXT_SHADOW = "0 1px 3px rgba(0,0,0,0.5)";

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : "0, 138, 171";
}

/** Lighten a hex colour towards white for tinted backgrounds */
function tintHex(hex: string, amount = 0.92): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return "#F2F9FB";
  const r = Math.round(parseInt(result[1], 16) + (255 - parseInt(result[1], 16)) * amount);
  const g = Math.round(parseInt(result[2], 16) + (255 - parseInt(result[2], 16)) * amount);
  const b = Math.round(parseInt(result[3], 16) + (255 - parseInt(result[3], 16)) * amount);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

export function FoodOrdering({ onClose, initialView }: { onClose: () => void; initialView?: "order" | "my-orders" }) {
  useCloseWhenHidden("meal-ordering", onClose);
  const { theme, darkMode } = useTheme();

  const { t, isRTL, fontFamily } = useLocale();
  const { placeOrder, activeOrders, pastOrders, orders, clearOpenOrders } = useOrders();
  const { showToast } = useToast();

  const nurseStore = useNurseStore();
  const { compact } = useCanvasSize();

  const [step, setStep] = useState<Step>("select-type");
  const [orderFor, setOrderFor] = useState<OrderFor>("patient");
  const [selectedMealId, setSelectedMealId] = useState<MealId | null>(null);
  const [selections, setSelections] = useState<Selections>({});
  const [lastOrderNumber, setLastOrderNumber] = useState("");
  const [kidsBreakfastType, setKidsBreakfastType] = useState<KidsBreakfastType>(null);
  /* Guards the one irreversible action in the flow: submitting sends the
     basket to the kitchen and there is no way back from it. */
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  /* ── The three-day pending order ──────────────────────────────────────
   * Choosing meals fills a basket; nothing reaches the kitchen until the
   * patient presses "Place order". That is what lets one visit cover three
   * days: without it, every meal built would submit itself and there would be
   * no point at which the patient could still change their mind. */
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(ORDER_DAY_OFFSETS[0]);
  const [pendingMeals, setPendingMeals] = useState<PendingMeal[]>([]);
  /** Meals sent in the last submission — the confirmation screen lists them. */
  const [submittedSummary, setSubmittedSummary] = useState<PendingMeal[]>([]);

  /* A half-built order is unsaved work. Meals chosen and not yet sent live
     only in this component, so a reload drops them and the patient is never
     told they were dropped — which is worse than waiting a day for a build. */
  useReloadHold(
    pendingMeals.length > 0 || Object.keys(selections).length > 0 || step !== "select-type",
    "food-ordering",
    "meal order in progress",
  );

  /* Is the day on screen finished — every meal on it chosen and sent?
     `some` was wrong here: one placed breakfast made the notice call the whole
     day settled and unchangeable while lunch and dinner were still open, and
     the patient in the middle of picking a lunch was told they could no longer
     change anything. It takes all three.

     autoStandard orders are the kitchen's fallback for anything left unordered
     at the cut-off — they sit in `orders` like any other, so they are skipped
     or the notice would report a meal nobody chose as the patient's own. */
  /* Patient and guest order separately — a breakfast placed for the guest is
     not the patient's breakfast. Everything that asks "is this meal already
     ordered?" reads only the orders of whoever is being ordered for. */
  const ordersForWho = useMemo(
    () => (orders as any[]).filter((o) => (o.orderFor === "guest" ? "guest" : "patient") === orderFor),
    [orders, orderFor],
  );

  const dayOrderStatus = useMemo<DayOrderStatus>(() => {
    const dayStr = dayForOffset(selectedDayOffset).toDateString();
    const chosen = new Set(
      ordersForWho
        .filter((o) => !o.autoStandard && o.deliveryDate &&
          new Date(o.deliveryDate).toDateString() === dayStr)
        .map((o) => o.mealId || o.mealType?.toLowerCase()),
    );
    const ids = Object.keys(MEAL_WINDOWS) as MealId[];
    if (ids.every((id) => chosen.has(id))) return "all";
    return ids.some((id) => chosen.has(id)) ? "some" : "none";
  }, [ordersForWho, selectedDayOffset]);

  /* Already with the kitchen, keyed day + meal against the moment it was
     sent. Read back off the placed orders rather than kept alongside them, so
     it survives leaving this screen and coming back. */
  const placedAtByKey = useMemo(() => {
    const keys = new Map<string, Date | null>();
    for (const o of ordersForWho) {
      const mealId = o.mealId || o.mealType?.toLowerCase();
      if (!mealId || !o.deliveryDate) continue;
      const d = new Date(o.deliveryDate);
      if (Number.isNaN(d.getTime())) continue;
      /* An order with no readable send time is still an order: it is keyed
         with a null so the card knows it is placed and simply has no time to
         show. */
      const sentAt = o.placedAt instanceof Date ? o.placedAt : new Date(o.placedAt);
      const sent = Number.isNaN(sentAt.getTime()) ? null : sentAt;
      for (const off of ORDER_DAY_OFFSETS) {
        if (d.toDateString() === dayForOffset(off).toDateString()) keys.set(pendingKey(off, mealId), sent);
      }
    }
    return keys;
  }, [ordersForWho]);

  /* Tomorrow's window state, live across the 4 PM and 8 PM boundaries. */
  const windowState = useOrderWindowState();

  const [showHistoryOverlay, setShowHistoryOverlay] = useState(initialView === "my-orders");

  // Diet & Allergies interactive modal state
  const [showDietAllergiesModal, setShowDietAllergiesModal] = useState(false);
  const [dietAllergiesInitialTab, setDietAllergiesInitialTab] = useState<"diet" | "allergies">("diet");

  const handleOpenDietModal = useCallback(() => {
    setDietAllergiesInitialTab("diet");
    setShowDietAllergiesModal(true);
  }, []);

  const handleOpenAllergiesModal = useCallback(() => {
    setDietAllergiesInitialTab("allergies");
    setShowDietAllergiesModal(true);
  }, []);

  // Read diet from Care Teams Settings (NurseDataStore)
  const patientDiet = nurseStore.patientDiet as DietType | "npo";
  const isNpo = patientDiet === "npo";
  // Guest/companion always uses Regular diet menu; NPO patients can't order but guests can
  const effectiveDiet: DietType = orderFor === "guest" ? "regular" : (isNpo ? "regular" : patientDiet as DietType);
  // The menu shown is the one for the day currently being ordered for —
  // anywhere in the rolling window, not always tomorrow.
  const orderDay = dayForOffset(selectedDayOffset);
  const dayOfWeek = orderDay.getDay(); // 0=Sun … 6=Sat
  const meals = useMemo(
    () => buildMeals(effectiveDiet, dayOfWeek, kidsBreakfastType),
    [effectiveDiet, dayOfWeek, kidsBreakfastType],
  );
  const isKid = (orderFor === "patient" && patientDiet === "kids") || false;
  const BackArrow = isRTL ? ArrowRight : ArrowLeft;
  const ForwardArrow = isRTL ? ArrowLeft : ArrowRight;
  const loc = (v: { en: string; ar: string }) => isRTL ? v.ar : v.en;

  const currentMeal = selectedMealId ? meals.find((m) => m.id === selectedMealId) ?? null : null;
  const dietCfg = DIET_CONFIG[effectiveDiet];

  // Allergies from Care Teams Settings
  const patientAllergies = nurseStore.allergies;
  const allergiesLabel = orderFor === "guest"
    ? (isRTL ? "لا يوجد" : "None")
    : patientAllergies.length > 0 ? patientAllergies.join(", ") : (isRTL ? "لا يوجد" : "None");

  // Diet label for display
  const dietDisplayLabel = orderFor === "guest"
    ? (isRTL ? "عادي" : "Regular")
    : isNpo
      ? (isRTL ? "NPO / صائم" : "NPO / Fasting")
      : loc(dietCfg.label);

  const handleSelectMeal = useCallback((mealId: MealId) => {
    setSelectedMealId(mealId);
  }, []);

  const handleToggleItem = useCallback((groupId: string, itemId: string, group: MenuGroup) => {
    if (group.mode === "included") return;
    setSelections((prev) => {
      const current = prev[groupId] || [];
      if (current.includes(itemId)) {
        return { ...prev, [groupId]: current.filter((id) => id !== itemId) };
      }
      const maxChoices = group.mode === "choose-2" ? 2 : 1;
      const next = current.length >= maxChoices ? [...current.slice(1), itemId] : [...current, itemId];
      return { ...prev, [groupId]: next };
    });
  }, []);

  /** Turn the current build into the shape OrderStore keeps. */
  const buildOrderData = useCallback((meal: MealPeriod, sel: Selections, dayOffset: number) => {
    const selectedItems = meal.groups.flatMap((g) => {
      const chosen = sel[g.id] || [];
      if (g.mode === "included") return [];
      return chosen.map((id) => {
        const it = g.items.find((i) => i.id === id)!;
        return { id: it.id, name: it.name, qty: 1, image: it.image || "" };
      });
    });
    return {
      items: selectedItems.map((it) => ({ id: it.id, name: it.name, quantity: it.qty, calories: 0, image: it.image })),
      totalCalories: 0,
      estimatedDelivery: isMealActive(meal.hours) ? "25–35 min" : loc(meal.label) + " delivery",
      mealType: loc(meal.label),
      mealWindow: meal.timeRange,
      comesWith: meal.groups.filter((g) => g.mode === "included").flatMap((g) => g.items.map((it) => it.name)),
      orderFor,
      mealId: meal.id,
      selections: { ...sel },
      // Which day of the rolling window this is for. Without it the history
      // view can only ever say "tomorrow", which is wrong for two days in three.
      deliveryDate: dayForOffset(dayOffset).toISOString(),
    };
  }, [orderFor, isRTL]);

  /* A basket left unsent when the window shuts is still a choice the patient
     made, and the rules say a choice is kept. So it is submitted here rather
     than dropped — which also stops OrderStore's fallback from treating those
     meals as unchosen. Meals already with the kitchen are skipped, so this can
     never place a second order for the same meal. */
  useEffect(() => {
    if (windowState !== "closed") return;
    const due = pendingMeals.filter(
      (e) => isOrderableDay(e.dayOffset) && !placedAtByKey.has(pendingKey(e.dayOffset, e.mealId)),
    );
    if (due.length === 0) {
      if (pendingMeals.some((e) => isOrderableDay(e.dayOffset))) {
        setPendingMeals((prev) => prev.filter((e) => !isOrderableDay(e.dayOffset)));
      }
      return;
    }
    due.forEach((entry) => placeOrder(entry.orderData));
    setPendingMeals((prev) => prev.filter((e) => !isOrderableDay(e.dayOffset)));
  }, [windowState, pendingMeals, placedAtByKey, placeOrder]);

  /** The explicit submit. Everything in the basket goes to the kitchen now —
   *  nothing was sent while the patient was still choosing. */
  const handleSubmitOrder = useCallback(() => {
    setShowSubmitConfirm(false);
    /* The meal on the dishes screen is not in the basket yet — it is added
       here, on confirm, which is what lets "Review selection" leave the
       patient exactly where they were. */
    const building: PendingMeal | null =
      step === "build-meal" && currentMeal
        ? {
            dayOffset: selectedDayOffset,
            mealId: currentMeal.id,
            selections: { ...selections },
            orderData: buildOrderData(currentMeal, selections, selectedDayOffset),
          }
        : null;
    const basket = building
      ? [
          ...pendingMeals.filter(
            (e) => pendingKey(e.dayOffset, e.mealId) !== pendingKey(building.dayOffset, building.mealId),
          ),
          building,
        ]
      : pendingMeals;
    if (basket.length === 0) return;
    const ordered = [...basket].sort(
      (a, b) => a.dayOffset - b.dayOffset || a.mealId.localeCompare(b.mealId),
    );
    let firstNumber = "";
    ordered.forEach((entry) => {
      const placed = placeOrder(entry.orderData);
      if (!firstNumber) firstNumber = placed.orderNumber;
    });
    setLastOrderNumber(firstNumber);
    setSubmittedSummary(ordered);
    setPendingMeals([]);

    /* The confirmation screen details one meal and lists the rest. Adding to
       the basket clears the current selection, so restore the last meal built
       — without it currentMeal is null and the confirmation renders empty. */
    const headline = ordered[ordered.length - 1];
    setSelectedDayOffset(headline.dayOffset);
    setSelectedMealId(headline.mealId);
    setSelections(headline.selections);

    // Fakeeh ONLY: Push notification to order for companion
    const isFakeeh = theme.id === "dsfh" || theme.id.includes("dsfh") || theme.id.includes("fakeeh");
    if (isFakeeh && orderFor === "patient") {
      setTimeout(() => {
        showToast({
          variant: "meal",
          category: isRTL ? "وجبة المرافق" : "GUEST MEAL",
          title: isRTL ? "هل ترغب في طلب وجبات لمرافقك؟" : "Order for your guest",
          actionText: isRTL ? "اطلب الآن" : "Order Now",
          actionColor: "#16A34A",
          onTap: () => {
            setOrderFor("guest");
            setStep("select-meal");
          },
          secondaryActionText: isRTL ? "تفقد لاحقاً" : "Check Later",
          secondaryActionColor: "#6B7280",
          onSecondaryTap: () => {},
        });
      }, 500);
    }
    setStep("confirmed");
  }, [pendingMeals, placeOrder, orderFor, theme.id, showToast, isRTL,
      step, currentMeal, selections, selectedDayOffset, buildOrderData]);

  const stepIndex: 1 | 2 | 3 | 4 =
    step === "select-type" ? 1 :
    step === "select-meal" ? 2 :
    step === "kids-breakfast-type" ? 2 :
    step === "build-meal"  ? 3 :
    step === "confirmed"   ? 4 : 1;

  const canContinue =
    step === "select-type" ? (isNpo && orderFor === "patient" ? false : true) :
    step === "select-meal" ? isOrderableDay(selectedDayOffset) && windowState === "open" && selectedMealId !== null :
    step === "kids-breakfast-type" ? kidsBreakfastType !== null :
    step === "build-meal"  ? (currentMeal ? isOrderComplete(currentMeal, selections) : false) :
    false;

  const handleContinue = useCallback(() => {
    if (step === "select-type") {
      // NPO blocking: if patient is NPO and ordering for patient, don't proceed
      if (isNpo && orderFor === "patient") return;
      setStep("select-meal");
    } else if (step === "select-meal" && selectedMealId) {
      // Kids breakfast needs type selection first
      if (effectiveDiet === "kids" && selectedMealId === "breakfast") {
        setKidsBreakfastType(null);
        setStep("kids-breakfast-type");
      } else {
        const m = meals.find((x) => x.id === selectedMealId)!;
        const already = pendingMeals.find(
          (e) => pendingKey(e.dayOffset, e.mealId) === pendingKey(selectedDayOffset, m.id),
        );
        setSelections(already ? { ...already.selections } : getInitialSelections(m));
        setStep("build-meal");
      }
    } else if (step === "kids-breakfast-type" && kidsBreakfastType) {
      // After selecting hot/cold, build meals with the selected type
      const updatedMeals = buildMeals(effectiveDiet, dayOfWeek, kidsBreakfastType);
      const m = updatedMeals.find((x) => x.id === "breakfast")!;
      setSelections(getInitialSelections(m));
      setStep("build-meal");
    } else if (step === "build-meal") {
      /* One meal, one order. The old "Add to order" parked the meal in a
         basket the patient then had to remember to send from another screen;
         choosing the dishes and placing the order are now the same action,
         and another meal is ordered with "Place new order" afterwards.

         The step does NOT move here: "Review selection" has to land back on
         these dishes with them still ticked, so the meal joins the basket on
         confirm (see handleSubmitOrder), not on opening the dialog. */
      setShowSubmitConfirm(true);
    }
  }, [step, selectedMealId, effectiveDiet, dayOfWeek, kidsBreakfastType, meals, isNpo, orderFor, pendingMeals, selectedDayOffset]);

  const handleBack = useCallback(() => {
    if (step === "select-type") onClose();
    else if (step === "select-meal") setStep("select-type");
    else if (step === "kids-breakfast-type") setStep("select-meal");
    else if (step === "build-meal") {
      if (effectiveDiet === "kids" && selectedMealId === "breakfast") {
        setStep("kids-breakfast-type");
      } else {
        setStep("select-meal");
      }
    }
    else if (step === "confirmed") onClose();
  }, [step, onClose, effectiveDiet, selectedMealId]);

  /* Every step, confirmation included, says who the order is for. */
  const showPatientBar = true;
  const showBottomBar = true;
  const showBackButton = true;
  const isFlow = step === "select-type" || step === "select-meal" || step === "kids-breakfast-type" || step === "build-meal" || step === "confirmed";

  /* ── Derive CSS custom property values from current theme ── */
  const foVars = {
    "--fo-primary": theme.primary,
    "--fo-primary-rgb": hexToRgb(theme.primary),
    "--fo-primary-dark": theme.primaryDark,
    "--fo-primary-dark-rgb": hexToRgb(theme.primaryDark),
    "--fo-secondary": theme.accent,
    "--fo-secondary-rgb": hexToRgb(theme.accent),
    "--fo-bg-tint": darkMode ? theme.primarySelected : tintHex(theme.primary, 0.92),
    "--fo-primary-on": theme.primaryOn,
    "--fo-secondary-on": theme.accentOn,
    "--fo-sheet": darkMode ? theme.surface : "#FFFFFF",
    "--fo-sheet-2": darkMode ? theme.surfaceElevated : "#F9FAFB",
    "--fo-tint-bg": darkMode ? theme.surfaceElevated : "#F3F4F6",
    "--fo-ink": theme.textHeading,
    "--fo-ink-2": theme.textMuted,
    "--fo-ink-3": theme.textDisabled,
    "--fo-line": theme.borderDefault,
    "--fo-card-line": theme.borderCardColor,
    "--fo-card-line-selected": theme.borderCardSelected,
    "--fo-chip-ok": darkMode ? "rgba(34,197,94,0.16)" : CHIP_OK,
    "--fo-chip-warn": darkMode ? "rgba(245,158,11,0.16)" : CHIP_WARN,
    "--fo-chip-err": darkMode ? "rgba(239,68,68,0.16)" : CHIP_ERR,
    "--fo-chip-info": darkMode ? "rgba(59,130,246,0.16)" : CHIP_INFO,
    "--fo-on-ok": theme.successOn,
    "--fo-on-warn": theme.warningOn,
    "--fo-on-err": theme.errorOn,
    "--fo-on-info": theme.infoOn,
  } as React.CSSProperties;

  /* The patient bar, built once: it is the top section of the flow card so the
     two read as one surface, and a standalone bar on the landing page. */
  const renderPatientBar = (seamless: boolean) => (
    <PatientBar
      seamless={seamless}
      isKid={isKid}
      orderFor={orderFor}
      dietLabel={dietDisplayLabel}
      allergiesLabel={allergiesLabel}
      name={orderFor === "guest" ? (isRTL ? "مرافق" : "Guest") : (isRTL ? DEMO_PATIENT.name.ar : DEMO_PATIENT.name.en)}
      mealName={currentMeal ? loc(currentMeal.label) : null}
      fontFamily={fontFamily}
      isRTL={isRTL}
      onDietClick={orderFor === "patient" && step !== "confirmed" ? handleOpenDietModal : undefined}
      onAllergiesClick={orderFor === "patient" && step !== "confirmed" ? handleOpenAllergiesModal : undefined}
    />
  );

  /* The step navigation, built once and placed by the branch below: inside
     the card on the stepper steps, on the page for landing and history. */
  const bottomBar = showBottomBar ? (
    <BottomBar
      step={step}
      canContinue={canContinue}
      onBack={handleBack}
      showBack={step !== "confirmed"}
      onContinue={
        step === "confirmed" ? onClose :
        handleContinue
      }
      leftAction={
        step === "confirmed"
          ? { label: isRTL ? "طلباتي" : "View My Orders", onClick: () => setShowHistoryOverlay(true) }
          : undefined
      }
      secondaryAction={
        /* Ordering another meal without leaving the confirmation: the patient
           who has just done dinner is the one most likely to want breakfast.
           Keeps who the order is for, so only the meal is picked again. */
        step === "confirmed"
          ? {
              label: isRTL ? "طلب وجبة أخرى" : "Place new order",
              onClick: () => { setSelectedMealId(null); setStep("select-meal"); },
            }
          // A basket left behind by cancelling the confirmation can still be
          // sent from the meal list, the one screen that shows all of it.
          : step === "select-meal" && windowState === "open" && pendingMeals.length > 0
            ? {
                label: isRTL
                  ? `إرسال الطلب (${pendingMeals.length})`
                  : `Place order (${pendingMeals.length})`,
                onClick: () => setShowSubmitConfirm(true),
              }
            : undefined
      }
      backLabel={
        (isRTL ? "رجوع" : "Back")
      }
      continueLabel={
        step === "build-meal" ? (isRTL ? "إرسال الطلب" : "Place order") :
        step === "confirmed"  ? (isRTL ? "خروج" : "Exit") :
                                (isRTL ? "متابعة" : "Continue")
      }
      fontFamily={fontFamily}
      isRTL={isRTL}
      BackArrow={BackArrow}
      ForwardArrow={ForwardArrow}
      inCard={isFlow}
    />
  ) : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="absolute inset-0 z-50 flex flex-col overflow-hidden"
      style={{
        background: theme.pageGradient,
        ...foVars,
      }}
    >
      {/* Hospital background image — subtle, consistent with other internal pages */}
      <ApiImage
        src={theme.heroImageUrl}
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        style={{ opacity: 0.08, mixBlendMode: "luminosity", userSelect: "none" }}
      />
      <style>{`
        .fo-scroll::-webkit-scrollbar { width: 6px; }
        .fo-scroll::-webkit-scrollbar-track { background: transparent; }
        .fo-scroll::-webkit-scrollbar-thumb { background: var(--fo-card-line); border-radius: 100px; }
        .fo-scroll { scrollbar-width: thin; scrollbar-color: var(--fo-card-line) transparent; }
        /* A scroller that has hit its end does not hand the wheel to the page
           behind it, so reading the menu never moves anything but the menu. */
        .fo-scroll, .fo-scroll-strong { overscroll-behavior: contain; }
        .fo-scroll-strong::-webkit-scrollbar { width: 10px; }
        .fo-scroll-strong::-webkit-scrollbar-track { background: var(--fo-tint-bg); border-radius: 100px; margin: 4px 0; }
        .fo-scroll-strong::-webkit-scrollbar-thumb { background: var(--fo-primary); border-radius: 100px; border: 2px solid var(--fo-tint-bg); }
        .fo-scroll-strong::-webkit-scrollbar-thumb:hover { background: var(--fo-primary-dark); }
        .fo-scroll-strong { scrollbar-width: thin; scrollbar-color: var(--fo-primary) var(--fo-tint-bg); }
        .fo-carousel::-webkit-scrollbar { height: 0px; display: none; }
        .fo-carousel { scrollbar-width: none; -ms-overflow-style: none; cursor: grab; }
        .fo-carousel:active { cursor: grabbing; }
        @keyframes popIn { 0%{transform:scale(0)} 60%{transform:scale(1.15)} 100%{transform:scale(1)} }
        .pop-in { animation: popIn 0.3s ease forwards; }
        /* Narrow viewports: the menu and the tray stop being two columns and
           become one, and the footer — flex: none inside the card — is still
           the last thing on screen. */
        @media (max-width: 900px) {
          .fo-build-row { flex-direction: column; }
          .fo-build-row > * { min-height: 0; }
          .fo-build-tray { width: 100% !important; flex: 0 1 auto; max-height: 42%; }
          .fo-footer { flex-wrap: wrap; row-gap: 12px; padding-left: 20px; padding-right: 20px; }
        }
      `}</style>

      {/* ─── TOP BAR (translucent white strip) ─── */}
      <TopBar
        onBack={onClose}
        onMyOrders={() => setShowHistoryOverlay(true)}
        showMyOrders={isFlow && step !== "confirmed"}
        onDemoClear={clearOpenOrders}
        title={isRTL ? "طلب الوجبات" : "Meal Ordering"}
        fontFamily={fontFamily}
        isRTL={isRTL}
        BackArrow={BackArrow}
      />

      {/* ─── PATIENT BAR (standalone on landing; inside the card in the flow) ─── */}
      {showPatientBar && !isFlow ? renderPatientBar(false) : null}
      {isFlow && !showPatientBar ? (
        /* Confirmation step has no patient bar — this keeps the card, and so the
           stepper, at the same height as the steps that do. */
        <div className="shrink-0" style={{ height: `${PATIENT_BAR_H}px` }} />
      ) : null}

      {/* ─── MAIN CONTENT (white rounded card: stepper + body + footer nav) ───
          The card is a height-constrained flex column. Its ceiling is not a
          vh calculation — the kiosk scales this whole 1920×1080 canvas with a
          transform, so 100vh would resolve to the browser window rather than
          the canvas. The page is a flex column instead: top bar and patient
          bar are flex: none, this region is flex: 1 with min-height: 0, and
          the card fills exactly what is left of the canvas. ─── */}
      {/* The shared internal-page panel (Patient Services, Feedback, Live TV):
          48 at the sides, 8 under the header, 32 at the bottom — never pb-3,
          where the footer's buttons sat within 12px of the screen edge, the
          hardest band for a patient in bed to see and reach. */}
      <div className={`flex-1 min-h-0 pt-2 relative flex flex-col ${compact ? "px-4 pb-4" : "px-12 pb-8"}`}>
        {isFlow && (
          <div
            className="flex-1 min-h-0 flex flex-col overflow-hidden"
            style={{ backgroundColor: SHEET, borderRadius: theme.radiusXl, boxShadow: SHADOW.xl, border: theme.cardBorder }}
          >
            {showPatientBar ? renderPatientBar(true) : null}
            <Stepper current={stepIndex} fontFamily={fontFamily} isRTL={isRTL} />
            <div className="flex-1 min-h-0 overflow-hidden">
              <AnimatePresence mode="wait">
                {step === "select-type" && (
                  <OrderTypeStep key="t" orderFor={orderFor} onSelect={setOrderFor} fontFamily={fontFamily} isRTL={isRTL} isNpo={isNpo} />
                )}
                {step === "select-meal" && (
                  <ChooseMealStep key="m" meals={meals} selectedMealId={selectedMealId} onSelect={handleSelectMeal} onDeselect={() => setSelectedMealId(null)} fontFamily={fontFamily} isRTL={isRTL}
                    selectedDayOffset={selectedDayOffset}
                    onSelectDay={(offset) => { setSelectedDayOffset(offset); setSelectedMealId(null); }}
                    pendingMealIds={new Set(
                      pendingMeals
                        .filter((e) => e.dayOffset === selectedDayOffset)
                        .map((e) => e.mealId),
                    )}
                    placedMealTimes={new Map(
                      meals
                        .filter((m) => placedAtByKey.has(pendingKey(selectedDayOffset, m.id)))
                        .map((m) => [m.id, placedAtByKey.get(pendingKey(selectedDayOffset, m.id)) ?? null] as const),
                    )}
                    dayOrderStatus={dayOrderStatus}
                    windowState={windowState}
                  />
                )}
                {step === "kids-breakfast-type" && (
                  <KidsBreakfastTypeStep key="kbt" selected={kidsBreakfastType} onSelect={setKidsBreakfastType} fontFamily={fontFamily} isRTL={isRTL} />
                )}
                {step === "build-meal" && currentMeal && (
                  <BuildMealStep key="b" meal={currentMeal} selections={selections} onToggle={handleToggleItem} fontFamily={fontFamily} isRTL={isRTL} dayOffset={selectedDayOffset} />
                )}
                {step === "confirmed" && currentMeal && (
                  <ConfirmStep key="c"
                    orderNumber={lastOrderNumber} meal={currentMeal} selections={selections}
                    orderFor={orderFor}
                    patientName={orderFor === "guest" ? (isRTL ? "مرافق" : "Guest") : (isRTL ? DEMO_PATIENT.name.ar : DEMO_PATIENT.name.en)}
                    room={DEMO_PATIENT.room.replace("Room ", "")}
                    dietLabel={dietDisplayLabel}
                    allergiesLabel={allergiesLabel}
                    meals={meals}
                    orders={ordersForWho}
                    submitted={submittedSummary.map((e) => ({ dayOffset: e.dayOffset, mealId: e.mealId }))}
                    onOrderMeal={(mealId) => {
                      setSelectedMealId(mealId);
                      setSelections(getInitialSelections(meals.find((m) => m.id === mealId)!));
                      setStep("build-meal");
                    }}
                    fontFamily={fontFamily} isRTL={isRTL} />
                )}
              </AnimatePresence>
            </div>

            {/* ─── FOOTER NAV (inside the card) ───
                flex: none — it holds the card's bottom edge while the step
                body above it is the only thing that scrolls. */}
            {bottomBar}
          </div>
        )}

        {/* ─── LANDING PAGE ─── */}
        {step === "landing" && (
          <motion.div
            key="landing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 min-h-0 flex items-center justify-center gap-10 px-8"
          >
            {/* Make a New Order */}
            <button
              onClick={() => { setStep("select-type"); setSelectedMealId(null); setOrderFor("patient"); }}
              className="flex flex-col items-center justify-center gap-8 cursor-pointer transition-transform active:scale-[0.97] hover:scale-[1.02]"
              style={{
                width: "420px", height: "380px",
                backgroundColor: SHEET, borderRadius: "30px",
                boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
                border: CARD_LINE_1,
                outline: "none",
              }}
            >
              <div style={{
                width: 110, height: 110, borderRadius: "50%",
                backgroundColor: TEAL_15, display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Utensils size={48} style={{ color: TEAL_ON }} />
              </div>
              <div style={{ textAlign: "center" }}>
                <p style={{ fontFamily, fontSize: "26px", fontWeight: WEIGHT.bold, color: theme.textHeading }}>
                  {isRTL ? "طلب جديد" : "Make a New Order"}
                </p>
                <p style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.medium, color: theme.textMuted, marginTop: 8 }}>
                  {isRTL ? "اطلب وجبتك الآن" : "Order your meal now"}
                </p>
              </div>
            </button>

            {/* View My Orders */}
            <button
              onClick={() => setShowHistoryOverlay(true)}
              className="flex flex-col items-center justify-center gap-8 cursor-pointer transition-transform active:scale-[0.97] hover:scale-[1.02]"
              style={{
                width: "420px", height: "380px",
                backgroundColor: SHEET, borderRadius: "30px",
                boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
                border: CARD_LINE_1,
                outline: "none",
              }}
            >
              <div style={{
                width: 110, height: 110, borderRadius: "50%",
                backgroundColor: `rgba(var(--fo-secondary-rgb), 0.12)`, display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <ClipboardList size={48} style={{ color: SECONDARY_ON }} />
              </div>
              <div style={{ textAlign: "center" }}>
                <p style={{ fontFamily, fontSize: "26px", fontWeight: WEIGHT.bold, color: theme.textHeading }}>
                  {isRTL ? "طلباتي" : "View My Orders"}
                </p>
                <p style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.medium, color: theme.textMuted, marginTop: 8 }}>
                  {isRTL ? "عرض طلباتك" : "View your orders"}
                </p>
              </div>
            </button>
          </motion.div>
        )}
      </div>

      {/* ─── BOTTOM NAV BAR ───
          On the four stepper steps the nav lives inside the white card (see
          MAIN CONTENT above). Landing and history have no card, so there it
          stays a page-level bar as before. */}
      {!isFlow && bottomBar}

      {/* ─── HISTORY OVERLAY ─── */}
      <AnimatePresence>
        {showHistoryOverlay && (
          <motion.div
            key="history-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-50 flex flex-col"
            style={{ backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
          >
            <div
              className={`flex-1 flex flex-col rounded-[28px] overflow-hidden ${compact ? "m-4" : "m-8 mt-4"}`}
              style={{ backgroundColor: SHEET, boxShadow: "0 12px 48px rgba(0,0,0,0.25)" }}
            >
              {/* Overlay header */}
              <div className={`shrink-0 flex items-center justify-between ${compact ? "px-4 py-3" : "px-8 py-5"}`} style={{ borderBottom: CARD_LINE_1 }}>
                <div className="flex items-center gap-3">
                  <div style={{
                    width: 40, height: 40, borderRadius: 10,
                    backgroundColor: TEAL_15,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <ClipboardList size={20} style={{ color: TEAL_ON }} />
                  </div>
                  <span style={{ fontFamily, fontSize: "20px", fontWeight: WEIGHT.bold, color: theme.textHeading }}>
                    {isRTL ? "طلباتي" : "My Orders"}
                  </span>
                </div>
                <button
                  onClick={() => setShowHistoryOverlay(false)}
                  className="flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                  style={{
                    width: compact ? 44 : 40, height: compact ? 44 : 40, borderRadius: 10,
                    backgroundColor: theme.tileInactiveBg, border: "none", outline: "none",
                    color: theme.textMuted, fontSize: "20px",
                  }}
                >
                  ✕
                </button>
              </div>
              {/* Overlay content — a flex column, not a scroller: the tabs row
                  stays put and only HistoryView's own list scrolls. */}
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <HistoryView
                  activeOrders={activeOrders}
                  pastOrders={pastOrders}
                  fontFamily={fontFamily}
                  isRTL={isRTL}
                  meals={meals}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── DIET & ALLERGIES INTERACTIVE MODAL ─── */}
      <DietAllergiesModal
        isOpen={showDietAllergiesModal}
        onClose={() => setShowDietAllergiesModal(false)}
        initialTab={dietAllergiesInitialTab}
        currentDiet={patientDiet}
        currentAllergies={patientAllergies}
        onSelectDiet={(diet) => nurseActions.setPatientDiet(diet)}
        onToggleAllergy={(allergy) => {
          if (patientAllergies.includes(allergy)) {
            nurseActions.removeAllergy(allergy);
          } else {
            nurseActions.addAllergy(allergy);
          }
        }}
        onAddCustomAllergy={(allergy) => nurseActions.addAllergy(allergy)}
        onClearAllergies={() => nurseActions.setAllergies([])}
        fontFamily={fontFamily}
        isRTL={isRTL}
      />

      {/* ─── SUBMIT CONFIRMATION ─── */}
      {/* The last point at which the basket can still be changed. Confirming
          sends it to the kitchen; from then on the order is final. */}
      <ConfirmDialog
        visible={showSubmitConfirm}
        title={t("food.submitConfirm.title")}
        message={t("food.submitConfirm.message")}
        /* Named for what it does, because it cannot be undone: "Continue"
           reads like another step in the flow, and this is the last one. */
        confirmLabel={t("food.submitConfirm.confirm")}
        cancelLabel={t("food.submitConfirm.cancel")}
        onConfirm={handleSubmitOrder}
        onCancel={() => setShowSubmitConfirm(false)}
      />
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * TOP BAR
 * ═══════════════════════════════════════════════════════════════════════════ */

function TopBar({ onBack, onMyOrders, showMyOrders, onDemoClear, title, fontFamily, isRTL, BackArrow }: {
  onBack: () => void; onMyOrders: () => void; showMyOrders?: boolean; onDemoClear: () => void;
  title: string; fontFamily: string; isRTL: boolean; BackArrow: any;
}) {
  const [enforceTime, setEnforceTimeLocal] = React.useState(() => getEnforceOrderTime());
  /* Phones: the header row is already full with the title and the demo trio,
     so this page's own actions drop to a row of their own under it. */
  const { compact } = useCanvasSize();

  const iconBtnStyle: React.CSSProperties = {
    display: "flex", alignItems: "center", justifyContent: "center",
    width: compact ? "44px" : "42px", height: compact ? "44px" : "42px",
    backgroundColor: "rgba(255,255,255,0.15)", borderRadius: "10px",
    color: "#fff", border: "1px solid rgba(255,255,255,0.15)", cursor: "pointer",
  };

  const actions = (
        <div style={{ display: "flex", alignItems: "center", gap: "8px", ...(compact ? { justifyContent: "flex-end" } : {}) }}>
          {/* My Orders (leftmost) */}
          {showMyOrders && (
            <button onClick={onMyOrders} style={{ 
              display: "flex", alignItems: "center", gap: "8px", 
              ...(compact ? { minHeight: "44px" } : {}),
              backgroundColor: "rgba(255,255,255,0.15)", borderRadius: "12px", padding: "10px 16px",
              color: "#fff", fontFamily, fontWeight: 600, border: "1px solid rgba(255,255,255,0.15)", cursor: "pointer"
            }}>
              <ClipboardList size={20} />
              {isRTL ? "طلباتي" : "My Orders"}
            </button>
          )}
          {/* Time restriction toggle */}
          <button
            onClick={() => {
              const next = !enforceTime;
              setEnforceOrderTime(next);
              setEnforceTimeLocal(next);
            }}
            title={enforceTime ? (isRTL ? "تقييد الوقت مُفعّل" : "Time restriction ON") : (isRTL ? "تقييد الوقت مُعطّل" : "Time restriction OFF")}
            style={{
              ...iconBtnStyle,
              backgroundColor: enforceTime ? "rgba(255,255,255,0.15)" : "rgba(255,200,50,0.35)",
            }}
          >
            <Clock size={20} />
          </button>
          {/* Demo reset button (rightmost) */}
          <button onClick={onDemoClear} title={isRTL ? "إعادة تعيين الطلبات" : "Reset Orders (Demo)"}
            style={iconBtnStyle}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10"/>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
            </svg>
          </button>
        </div>
  );

  return (
    <InternalPageHeader 
      title={title}
      icon={<Utensils size={24} />}
      onClose={onBack}
      rightAction={actions}
    />
  );
}

function PatientBar({
  seamless,
  isKid,
  orderFor,
  name,
  dietLabel,
  allergiesLabel,
  mealName,
  fontFamily,
  isRTL,
  onDietClick,
  onAllergiesClick,
}: {
  seamless: boolean;
  isKid: boolean;
  orderFor: OrderFor;
  name: string;
  dietLabel: string;
  allergiesLabel: string;
  mealName: string | null;
  fontFamily: string;
  isRTL: boolean;
  onDietClick?: () => void;
  onAllergiesClick?: () => void;
}) {
  const isGuest = orderFor === "guest";
  /* Portrait: the chips take their own row under the avatar and name, and
     wrap there instead of running off the card.
     Phones: two rows instead of three — the room moves up beside the name,
     and the chips drop their "Diet:" / "Allergies:" words (the icons say it;
     the editors still name them), so the step below keeps its room. The
     chips still wrap rather than scroll, so every allergy stays in sight. */
  const { portrait, compact } = useCanvasSize();
  const pad = compact ? "10px 16px" : "16px 22px";
  const roomPill = <Pill icon={<RoomSvg />} label={isRTL ? "الغرفة:" : "Room:"} value={DEMO_PATIENT.room.replace("Room ", "")} fontFamily={fontFamily} />;
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`shrink-0 flex items-center justify-center ${compact ? "gap-[12px]" : "gap-[16px]"} ${seamless ? "" : "mx-12 mt-[12px]"}`}
      style={
        seamless
          /* Top section of the card: the card clips the corners and carries the
             shadow, so all this contributes is the divider above the stepper. */
          ? { backgroundColor: SHEET, padding: pad, borderBottom: CARD_LINE_1, ...(portrait ? { flexWrap: "wrap", justifyContent: "flex-start", rowGap: "10px" } : {}) }
          : { backgroundColor: SHEET, borderRadius: "24px", padding: pad, border: CARD_LINE_1 }
      }
    >
      {/* Avatar */}
      <div className="shrink-0" style={{ width: compact ? "36px" : "48px", height: compact ? "36px" : "48px", borderRadius: "50%", backgroundColor: isGuest ? SECONDARY : TEAL, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {isGuest ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        ) : isKid ? <Baby size={24} color="#fff" strokeWidth={2.4} /> : <User size={24} color="#fff" strokeWidth={2.4} />}
      </div>

      {/* Name + Pills row */}
      <div className="flex-1 min-w-0 flex items-center justify-between" style={portrait ? { display: "contents" } : undefined}>
        <span style={{ fontFamily, fontSize: compact ? "18px" : "22px", fontWeight: WEIGHT.bold, color: INK, whiteSpace: "nowrap", ...(compact ? { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" } : {}) }}>
          {name}
        </span>
        {compact && roomPill}
        {/* Portrait: the chips wrap — never a sideways strip, so the
            allergies are always in sight. */}
        <div className="flex items-center gap-[14px]" style={portrait
          ? { flexBasis: "100%", minWidth: 0, flexWrap: "wrap", gap: compact ? "8px" : "10px" }
          : undefined}>
          {mealName && <Pill icon={<MealSvg />} label={isRTL ? "الوجبة:" : "Meal:"} value={mealName} fontFamily={fontFamily} />}
          {!compact && roomPill}
          <Pill
            icon={<DietSvg />}
            label={isRTL ? "الحمية:" : "Diet:"}
            value={dietLabel}
            fontFamily={fontFamily}
            onClick={onDietClick}
            tooltip={isRTL ? "انقر لتغيير الحمية (اختيار واحد فقط)" : "Click to select diet (single selection)"}
            interactive={Boolean(onDietClick)}
          />
          <Pill
            icon={<AlertSvg />}
            label={isRTL ? "الحساسية:" : "Allergies:"}
            value={allergiesLabel}
            fontFamily={fontFamily}
            onClick={onAllergiesClick}
            tooltip={isRTL ? "انقر لتعديل الحساسيات (اختيارات متعددة)" : "Click to edit allergies (multiple selection)"}
            interactive={Boolean(onAllergiesClick)}
          />
        </div>
      </div>
    </motion.div>
  );
}

function Pill({
  icon,
  label,
  value,
  fontFamily,
  onClick,
  tooltip,
  interactive,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  fontFamily: string;
  onClick?: () => void;
  tooltip?: string;
  interactive?: boolean;
}) {
  const isInteractive = Boolean(onClick);
  const Tag = isInteractive ? motion.button : "div";
  const { compact } = useCanvasSize();

  return (
    <Tag
      {...(isInteractive ? { onClick, whileTap: { scale: 0.96 }, title: tooltip } : {})}
      className={`flex items-center ${compact ? "gap-[6px]" : "gap-[8px]"} ${isInteractive ? "cursor-pointer group transition-all" : ""}`}
      style={{
        backgroundColor: isInteractive ? "rgba(var(--fo-primary-rgb), 0.08)" : TINT_BG,
        borderRadius: "10px",
        padding: compact ? "6px 10px" : "9px 15px",
        ...(compact ? { minHeight: "40px", flexShrink: 0 } : {}),
        border: isInteractive ? `1.5px solid ${CARD_LINE}` : "1px solid transparent",
        outline: "none",
      }}
    >
      {icon}
      {/* Phones: the icon names the chip (Room's bed, Diet's bowl, the
          allergy warning), so the word is left out to keep one row. */}
      {!compact && <span style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.semibold, color: INK, whiteSpace: "nowrap", lineHeight: 1.2 }}>{label}</span>}
      <span title={compact ? `${label} ${value}` : undefined} style={{ fontFamily, fontSize: compact ? "14px" : "16px", fontWeight: WEIGHT.semibold, color: isInteractive ? TEAL_ON : INK, whiteSpace: "nowrap", lineHeight: 1.2 }}>{value}</span>
      {isInteractive && (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke={TEAL_ON}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ opacity: 0.8, marginInlineStart: "2px" }}
        >
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      )}
    </Tag>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * DIET & ALLERGIES MODAL (Interactive: Single Diet, Multiple Allergies)
 * ═══════════════════════════════════════════════════════════════════════════ */

interface DietOptionItem {
  id: DietType | "npo";
  label: { en: string; ar: string };
  desc: { en: string; ar: string };
  color: string;
  bg: string;
  icon: LucideIcon;
}

const ALL_DIET_OPTIONS: DietOptionItem[] = [
  {
    id: "regular",
    label: { en: "Regular Diet", ar: "عادي" },
    desc: { en: "Standard balanced hospital meal plan", ar: "خطة وجبات قياسية متوازنة وصحية" },
    color: "#0284C7",
    bg: "#F0F9FF",
    icon: Utensils,
  },
  {
    id: "diabetic",
    label: { en: "Diabetic", ar: "السكري" },
    desc: { en: "Controlled carbohydrates & low sugar", ar: "كربوهيدرات مقننة وسكريات منخفضة" },
    color: "#2563EB",
    bg: "#EFF6FF",
    icon: Droplets,
  },
  {
    id: "low-sodium",
    label: { en: "Low Sodium", ar: "قليل الصوديوم" },
    desc: { en: "Heart-healthy with restricted salt", ar: "صحي للقلب ومقيد الملح" },
    color: ON_OK,
    bg: CHIP_OK,
    icon: Heart,
  },
  {
    id: "low-potassium",
    label: { en: "Low Potassium", ar: "قليل البوتاسيوم" },
    desc: { en: "Kidney-care with low potassium foods", ar: "صحي للكلى بأطعمة منخفضة البوتاسيوم" },
    color: "#DB2777",
    bg: "#FDF2F8",
    icon: Heart,
  },
  {
    id: "soft-diet",
    label: { en: "Soft Diet", ar: "نظام غذائي لين" },
    desc: { en: "Easy to chew and digest meals", ar: "وجبات سهلة المضغ والهضم والبلع" },
    color: ON_WARN,
    bg: CHIP_WARN,
    icon: Soup,
  },
  {
    id: "chemotherapy",
    label: { en: "Chemotherapy", ar: "العلاج الكيميائي" },
    desc: { en: "Nutrient-dense oncology nutrition", ar: "تغذية متكاملة لمرضى العلاج الكيميائي" },
    color: "#7C3AED",
    bg: "#F5F3FF",
    icon: FlaskConical,
  },
  {
    id: "ob",
    label: { en: "OB Patients", ar: "مرضى التوليد" },
    desc: { en: "Maternity & postpartum nutrition", ar: "تغذية للأمهات بعد الولادة وفترة الحمل" },
    color: ON_WARN,
    bg: CHIP_WARN,
    icon: Star,
  },
  {
    id: "kids",
    label: { en: "Kids Menu", ar: "قائمة الأطفال" },
    desc: { en: "Child-friendly meals and fun choices", ar: "وجبات شهية ومناسبة للأطفال" },
    color: ON_OK,
    bg: CHIP_OK,
    icon: Baby,
  },
  {
    id: "npo",
    label: { en: "NPO / Fasting", ar: "صائم (NPO)" },
    desc: { en: "Nothing by mouth (fasting for medical tests/surgery)", ar: "ممنوع تناول الطعام بالفم (صيام للفحوصات/الجراحة)" },
    color: ON_ERR,
    bg: "#FEF2F2",
    icon: AlertTriangle,
  },
];

const PRESET_ALLERGIES: { en: string; ar: string }[] = [
  { en: "Penicillin", ar: "بنسلين" },
  { en: "Latex", ar: "لاتكس" },
  { en: "Shellfish", ar: "المأكولات البحرية" },
  { en: "Peanuts", ar: "الفول السوداني" },
  { en: "Aspirin", ar: "أسبرين" },
  { en: "Sulfonamides", ar: "سلفوناميد" },
  { en: "Morphine", ar: "مورفين" },
  { en: "Eggs", ar: "البيض" },
  { en: "Dairy", ar: "منتجات الألبان" },
  { en: "Gluten", ar: "الجلوتين" },
  { en: "Tree Nuts", ar: "المكسرات" },
  { en: "NSAIDs", ar: "مضادات الالتهاب" },
];

function DietAllergiesModal({
  isOpen,
  onClose,
  initialTab,
  currentDiet,
  currentAllergies,
  onSelectDiet,
  onToggleAllergy,
  onAddCustomAllergy,
  onClearAllergies,
  fontFamily,
  isRTL,
}: {
  isOpen: boolean;
  onClose: () => void;
  initialTab: "diet" | "allergies";
  currentDiet: string;
  currentAllergies: string[];
  onSelectDiet: (diet: string) => void;
  onToggleAllergy: (allergy: string) => void;
  onAddCustomAllergy: (allergy: string) => void;
  onClearAllergies: () => void;
  fontFamily: string;
  isRTL: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"diet" | "allergies">(initialTab);
  const [customAllergyInput, setCustomAllergyInput] = useState("");
  const { compact } = useCanvasSize();
  const px = compact ? "px-4" : "px-8";

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setCustomAllergyInput("");
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const loc = (v: { en: string; ar: string }) => (isRTL ? v.ar : v.en);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customAllergyInput.trim();
    if (trimmed) {
      onAddCustomAllergy(trimmed);
      setCustomAllergyInput("");
    }
  };

  // Combine preset and any existing custom allergies in a single deduplicated list
  const allKnownAllergies = Array.from(
    new Set([...PRESET_ALLERGIES.map((a) => a.en), ...currentAllergies])
  );

  return (
    <AnimatePresence>
      <div
        className={`fixed inset-0 z-[100] flex items-center justify-center ${compact ? "p-4" : "p-6"}`}
        style={{ backgroundColor: "rgba(0, 0, 0, 0.55)", backdropFilter: "blur(6px)" }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[840px] max-h-[90vh] flex flex-col rounded-[28px] overflow-hidden"
          style={{
            backgroundColor: SHEET,
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.25)",
            fontFamily,
          }}
        >
          {/* ── Header ── */}
          <div
            className={`shrink-0 flex items-center justify-between gap-3 ${px} ${compact ? "py-4" : "py-5"}`}
            style={{ borderBottom: CARD_LINE_1, backgroundColor: TINT_BG }}
          >
            <div className="flex items-center gap-3.5">
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "12px",
                  backgroundColor: "rgba(var(--fo-primary-rgb), 0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <SlidersHorizontal size={22} color={TEAL_ON} />
              </div>
              <div className="min-w-0">
                <h3 style={{ fontSize: compact ? "18px" : "20px", fontWeight: WEIGHT.bold, color: INK, margin: 0 }}>
                  {isRTL ? "الحمية والحساسية للمريض" : "Patient Diet & Allergies"}
                </h3>
                <p style={{ fontSize: "13px", fontWeight: WEIGHT.medium, color: INK_2, margin: 0, marginTop: "2px" }}>
                  {isRTL ? "اضبط الحمية الغذائية وسجل الحساسيات النشطة" : "Configure patient meal diet and allergy precautions"}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              style={{
                width: compact ? 44 : 38,
                height: compact ? 44 : 38,
                flexShrink: 0,
                borderRadius: "50%",
                backgroundColor: TINT_BG,
                border: "none",
                outline: "none",
                color: INK_2,
              }}
            >
              <X size={20} />
            </button>
          </div>

          {/* ── Tabs (Diet vs Allergies) ── */}
          <div
            className={`shrink-0 flex items-center gap-3 ${px} pt-4 pb-2`}
            style={{ borderBottom: CARD_LINE_1 }}
          >
            <button
              onClick={() => setActiveTab("diet")}
              className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-bold cursor-pointer transition-all active:scale-98"
              style={{
                backgroundColor: activeTab === "diet" ? TEAL : TINT_BG,
                color: activeTab === "diet" ? "#FFFFFF" : INK_2,
                fontSize: "15px",
                border: "none",
                outline: "none",
              }}
            >
              <Utensils size={18} />
              <span>{isRTL ? "الحمية الغذائية" : "Diet"}</span>
              <span
                style={{
                  fontSize: "12px",
                  padding: "2px 8px",
                  borderRadius: "100px",
                  backgroundColor: activeTab === "diet" ? "rgba(255,255,255,0.25)" : TINT_BG,
                  color: activeTab === "diet" ? "#FFFFFF" : INK_2,
                }}
              >
                1
              </span>
            </button>

            <button
              onClick={() => setActiveTab("allergies")}
              className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-bold cursor-pointer transition-all active:scale-98"
              style={{
                backgroundColor: activeTab === "allergies" ? "#E11D48" : TINT_BG,
                color: activeTab === "allergies" ? "#FFFFFF" : INK_2,
                fontSize: "15px",
                border: "none",
                outline: "none",
              }}
            >
              <AlertTriangle size={18} />
              <span>{isRTL ? "الحساسية" : "Allergies"}</span>
              <span
                style={{
                  fontSize: "12px",
                  padding: "2px 8px",
                  borderRadius: "100px",
                  backgroundColor: activeTab === "allergies" ? "rgba(255,255,255,0.25)" : TINT_BG,
                  color: activeTab === "allergies" ? "#FFFFFF" : INK_2,
                }}
              >
                {currentAllergies.length}
              </span>
            </button>
          </div>

          {/* ── Content Body ── */}
          <div className={`flex-1 min-h-0 overflow-y-auto ${px} py-5 fo-scroll`}>
            {activeTab === "diet" ? (
              <div className="flex flex-col gap-4">
                {/* Diets Grid (Single Selection) */}
                <div className={`grid gap-3.5 ${compact ? "grid-cols-1" : "grid-cols-2"}`}>
                  {ALL_DIET_OPTIONS.map((d) => {
                    const isSelected = currentDiet === d.id;
                    const Icon = d.icon;
                    return (
                      <motion.button
                        key={d.id}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onSelectDiet(d.id)}
                        className="flex items-start gap-3.5 p-4 rounded-2xl text-left cursor-pointer transition-all"
                        style={{
                          backgroundColor: isSelected ? d.bg : SHEET,
                          border: isSelected ? `2px solid ${d.color}` : CARD_LINE_1,
                          boxShadow: isSelected ? `0 4px 16px ${d.color}25` : "none",
                          outline: "none",
                          textAlign: isRTL ? "right" : "left",
                        }}
                      >
                        {/* Diet Icon */}
                        <div
                          style={{
                            width: "44px",
                            height: "44px",
                            borderRadius: "12px",
                            backgroundColor: isSelected ? d.color : TINT_BG,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <Icon size={22} color={isSelected ? "#FFFFFF" : d.color} />
                        </div>

                        {/* Label & Description */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span style={{ fontSize: "16px", fontWeight: WEIGHT.bold, color: isSelected ? d.color : INK }}>
                              {loc(d.label)}
                            </span>
                            {/* Single selection Radio indicator */}
                            <div
                              style={{
                                width: 22,
                                height: 22,
                                borderRadius: "50%",
                                border: isSelected ? `6px solid ${d.color}` : `2px solid ${CARD_LINE}`,
                                backgroundColor: SHEET,
                                flexShrink: 0,
                                transition: "all 0.2s ease",
                              }}
                            />
                          </div>
                          <p style={{ fontSize: "12.5px", fontWeight: WEIGHT.medium, color: INK_2, margin: 0, marginTop: "4px", lineHeight: 1.4 }}>
                            {loc(d.desc)}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* NPO Informational Alert */}
                {currentDiet === "npo" && (
                  <div
                    className="flex items-start gap-3.5 p-4 rounded-2xl mt-2"
                    style={{ backgroundColor: CHIP_ERR, border: "1.5px solid #FECACA" }}
                  >
                    <AlertTriangle size={22} color={ON_ERR} className="shrink-0 mt-0.5" />
                    <div>
                      <p style={{ fontSize: "14px", fontWeight: WEIGHT.bold, color: ON_ERR, margin: 0 }}>
                        {isRTL ? "تنبيه الصيام (NPO)" : "NPO Fasting Status"}
                      </p>
                      <p style={{ fontSize: "13px", fontWeight: WEIGHT.medium, color: ON_ERR, margin: 0, marginTop: "2px", lineHeight: 1.4 }}>
                        {isRTL
                          ? "عند تفعيل وضع الصيام، سيتم تعطيل طلب الوجبات للمريض مع إمكانية طلب المرافقين."
                          : "When NPO is active, patient meal ordering is disabled while guest meal orders remain allowed."}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* ── Allergies Section (Multiple Selection) ── */
              <div className="flex flex-col gap-5">
                {/* Header info & clear button */}
                <div className={`flex items-center justify-between pb-1 ${compact ? "flex-wrap gap-2" : ""}`}>
                  <div>
                    <span style={{ fontSize: "14px", fontWeight: WEIGHT.bold, color: INK_2 }}>
                      {isRTL ? "الحساسيات المحددة:" : "Selected Allergies:"}
                    </span>
                  </div>

                  <button
                    onClick={onClearAllergies}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all active:scale-95"
                    style={{
                      backgroundColor: currentAllergies.length === 0 ? "#E0F2FE" : CHIP_ERR,
                      color: currentAllergies.length === 0 ? "#0369A1" : ON_ERR,
                      border: "none",
                      outline: "none",
                    }}
                  >
                    <Trash2 size={13} />
                    <span>{isRTL ? "لا توجد حساسية (مسح الكل)" : "No Known Allergies (Clear)"}</span>
                  </button>
                </div>

                {/* Active Allergies Chips */}
                <div className="flex flex-wrap gap-2.5">
                  {allKnownAllergies.map((allergyName) => {
                    const isSelected = currentAllergies.includes(allergyName);
                    const preset = PRESET_ALLERGIES.find((p) => p.en.toLowerCase() === allergyName.toLowerCase());
                    const arLabel = preset ? preset.ar : allergyName;
                    const enLabel = preset ? preset.en : allergyName;
                    const label = isRTL ? arLabel : enLabel;

                    return (
                      <motion.button
                        key={allergyName}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onToggleAllergy(allergyName)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold cursor-pointer transition-all"
                        style={{
                          backgroundColor: isSelected ? "#FEE2E2" : SHEET_2,
                          border: isSelected ? "1.5px solid #EF4444" : CARD_LINE_1,
                          color: isSelected ? "#991B1B" : INK_2,
                          fontSize: "14px",
                          outline: "none",
                          boxShadow: isSelected ? "0 2px 8px rgba(239, 68, 68, 0.18)" : "none",
                        }}
                      >
                        {isSelected ? (
                          <div
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: "50%",
                              backgroundColor: "#EF4444",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Check size={12} color="#FFFFFF" strokeWidth={3} />
                          </div>
                        ) : (
                          <div
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: "50%",
                              border: CARD_LINE_1,
                            }}
                          />
                        )}
                        <span>{label}</span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Add Custom Allergy Input */}
                <form
                  onSubmit={handleAddCustom}
                  className="flex items-center gap-2 p-3 rounded-2xl mt-2"
                  style={{ backgroundColor: SHEET_2, border: "1.5px dashed #D1D5DB" }}
                >
                  <Plus size={20} color={INK_2} className="shrink-0" />
                  <input
                    type="text"
                    value={customAllergyInput}
                    onChange={(e) => setCustomAllergyInput(e.target.value)}
                    placeholder={isRTL ? "إضافة حساسية أخرى مخصصة..." : "Add other custom allergy..."}
                    style={{
                      flex: 1,
                      backgroundColor: "transparent",
                      border: "none",
                      outline: "none",
                      fontFamily,
                      fontSize: "14px",
                      color: INK,
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!customAllergyInput.trim()}
                    className="px-4 py-2 rounded-xl text-xs font-bold transition-all"
                    style={{
                      backgroundColor: customAllergyInput.trim() ? TEAL : TINT_BG,
                      color: customAllergyInput.trim() ? "#FFFFFF" : INK_3,
                      border: "none",
                      outline: "none",
                      cursor: customAllergyInput.trim() ? "pointer" : "default",
                    }}
                  >
                    {isRTL ? "إضافة" : "Add"}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* ── Footer ── */}
          <div
            className={`shrink-0 flex items-center justify-end ${px} py-4`}
            style={{ borderTop: CARD_LINE_1, backgroundColor: TINT_BG }}
          >
            <button
              onClick={onClose}
              className="px-8 py-2.5 rounded-xl font-bold cursor-pointer transition-transform active:scale-95"
              style={{
                backgroundColor: TEAL,
                color: "#FFFFFF",
                fontSize: "15px",
                border: "none",
                outline: "none",
                boxShadow: "0 4px 14px rgba(var(--fo-primary-rgb), 0.3)",
              }}
            >
              {isRTL ? "تم / تطبيق" : "Done / Apply"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

// Inline SVG icons matching the imported Frame
const MealSvg = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
    <path d="M11 2C7.13 2 4 5.13 4 9c0 2.76 1.61 5.14 4 6.25V20h6v-4.75c2.39-1.11 4-3.49 4-6.25 0-3.87-3.13-7-7-7zm-1 16v-3.06A4.99 4.99 0 0 1 6 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 2.4-1.69 4.4-3.94 4.94V18h-2z" fill="#FF76A2" />
  </svg>
);
const RoomSvg = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M7 14a2 2 0 0 0 0-4 2 2 0 0 0 0 4zm12-4h-8v6h-6V6H3v13h2v-2h14v2h2v-7a2 2 0 0 0-2-2z" fill="#FE7D06" />
  </svg>
);
const DietSvg = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <ellipse cx="12" cy="15.5" rx="9" ry="3" stroke={ON_OK} strokeWidth="1.2" fill="none" />
    <path d="M10 9c1.5 2 2 4 2 6M8 14c-1-2-0.5-4 0.5-5 1.5-1.4 4-0.5 5-3 0.4-1 0.2-2-1-2.5-1.4-0.5-3 0.4-4 2-0.4 0.7-0.5 1.4-0.4 2M18 12c0-2-1.5-3.5-3.5-3.5S11 10 11 12" stroke={ON_OK} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);
const AlertSvg = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="#DF202E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

/* ═══════════════════════════════════════════════════════════════════════════
 * STEPPER
 * ═══════════════════════════════════════════════════════════════════════════ */

const STEP_LABELS = [
  { en: "Order For",   ar: "الطلب لـ"      },
  { en: "Choose Meal", ar: "اختر الوجبة"   },
  { en: "Place Order", ar: "تأكيد الطلب"   },
  { en: "Confirmation",ar: "التأكيد"       },
];

function Stepper({ current, fontFamily, isRTL }: { current: 1 | 2 | 3 | 4; fontFamily: string; isRTL: boolean }) {
  /* Portrait narrower than the bedside screen: every step keeps its number,
     only the current one keeps its name — four names do not fit. */
  const { width, portrait, compact } = useCanvasSize();
  const labelsAll = !portrait || width >= 1000;
  const dot = compact ? 34 : 40;
  return (
    <div className={`shrink-0 flex items-center justify-center ${!portrait ? "px-[60px] pt-[18px] pb-[18px]" : compact ? "px-[16px] py-[12px]" : "px-[32px] py-[18px]"}`} style={{ borderBottom: CARD_LINE_1 }}>
      <div className="flex items-center" style={{ width: "100%", maxWidth: "1200px" }}>
        {STEP_LABELS.map((s, i) => {
          const num = i + 1;
          const isLast = num === STEP_LABELS.length;
          const done = num < current;
          const active = num === current;
          // Final step renders as filled-green-with-tick when it's the active step (nothing left to complete)
          const filledTick = done || (active && isLast);
          const showLabel = labelsAll || active;
          return (
            <React.Fragment key={i}>
              <div className={`flex items-center shrink-0 ${compact ? "gap-[8px]" : "gap-[12px]"}`}>
                <motion.div
                  initial={false}
                  animate={{
                    backgroundColor: filledTick ? GREEN : SHEET,
                    borderColor: filledTick ? GREEN : active ? GREEN : CARD_LINE,
                  }}
                  transition={{ duration: 0.3 }}
                  style={{
                    width: `${dot}px`, height: `${dot}px`, borderRadius: "50%",
                    border: "2.5px solid",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >
                  {filledTick
                    ? <Check size={20} color="#fff" strokeWidth={2.8} />
                    : <span style={{ fontFamily, fontSize: "17px", fontWeight: WEIGHT.bold, color: active ? GREEN : INK_3 }}>{num}</span>}
                </motion.div>
                {showLabel && (
                  <span style={{ fontFamily, fontSize: compact ? "16px" : "18px", fontWeight: active || done ? WEIGHT.bold : WEIGHT.medium, color: active || done ? INK : INK_3, whiteSpace: "nowrap" }}>
                    {isRTL ? s.ar : s.en}
                  </span>
                )}
              </div>
              {i < STEP_LABELS.length - 1 && (
                <div style={{ flex: 1, height: "4px", margin: compact ? "0 8px" : "0 16px", borderRadius: "2px", backgroundColor: done ? GREEN : "rgba(118,118,118,0.15)", transition: "background-color 0.3s" }} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * STEP 1: ORDER FOR
 * ═══════════════════════════════════════════════════════════════════════════ */

/** Order For and Breakfast Type share one card. In portrait the pair stacks
 *  and each card shares the height left over (never taller than the
 *  landscape 400); on phones the card's contents shrink to suit. */
function useChoiceCardLayout() {
  const { portrait, compact } = useCanvasSize();
  return {
    portrait, compact,
    root: portrait ? (compact ? "px-[16px] pt-[16px] pb-[16px] overflow-y-auto" : "px-[24px] pt-[24px] pb-[16px] overflow-y-auto") : "px-[40px] pt-[32px] pb-[16px]",
    heading: compact ? "22px" : "28px",
    /* Fills the step while the cards fit; once they don't, it keeps its
       height and the step scrolls rather than the cards riding up over the
       heading. */
    wrap: portrait ? { minHeight: "auto", width: "100%" } : undefined,
    row: portrait ? { flexDirection: "column" as const, width: "100%", flex: "1 1 auto", minHeight: 0, gap: compact ? "12px" : "20px" } : undefined,
    /* Phones: each choice is a row — icon, label, tick — so both fit on the
       screen with the patient's details above them. */
    card: compact
      ? { width: "100%", height: "88px", flex: "0 0 auto", flexDirection: "row" as const, justifyContent: "flex-start", padding: "0 20px", gap: "16px" }
      : portrait ? { width: "100%", maxWidth: "560px", height: "auto", flex: "1 1 0", maxHeight: "400px", minHeight: "220px", gap: "36px" } : {},
    badge: compact ? { top: "50%", right: "auto", insetInlineEnd: "20px", transform: "translateY(-50%)", width: "36px", height: "36px" } : {},
    badgeTick: compact ? 20 : 32,
    iconBox: compact ? { width: "56px", height: "56px" } : {},
    label: compact ? "22px" : "32px",
  };
}

function OrderTypeStep({ orderFor, onSelect, fontFamily, isRTL, isNpo }: {
  orderFor: OrderFor; onSelect: (v: OrderFor) => void; fontFamily: string; isRTL: boolean; isNpo?: boolean;
}) {
  const showNpoBlock = isNpo && orderFor === "patient";
  const L = useChoiceCardLayout();
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
      className={`h-full flex flex-col ${L.root} gap-[16px]`}>
      {/* Centered heading — matches Choose Meal placement */}
      <div className="shrink-0 text-center">
        <h2 style={{ fontFamily, fontSize: L.heading, fontWeight: WEIGHT.bold, color: INK, letterSpacing: "0.4px", textTransform: "uppercase" }}>
          {isRTL ? "الطلب لـ" : "Order For"}
        </h2>
        <p style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.medium, color: INK_2, marginTop: "6px" }}>
          {isRTL ? "حدد من سيتم الطلب له" : "Please select who you will order for"}
        </p>
      </div>

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-[20px]" style={L.wrap}>
        <div className="flex items-center justify-center gap-[30px]" style={L.row}>
          {(["patient", "guest"] as OrderFor[]).map((type) => {
            const selected = orderFor === type;
            return (
              <motion.button key={type} onClick={() => onSelect(type)} whileTap={{ scale: 0.97 }}
                style={{
                  width: "560px", height: "400px", borderRadius: "26px",
                  backgroundColor: selected ? (type === "patient" ? TEAL : SECONDARY) : SHEET,
                  border: selected ? "none" : CARD_LINE_1,
                  position: "relative", cursor: "pointer", outline: "none",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "36px",
                  transition: "all 0.22s ease",
                  ...L.card,
                }}>
                {/* Checkmark badge */}
                <div className="absolute" style={{ top: "32px", right: "32px",
                  width: "68px", height: "68px", borderRadius: "50%",
                  backgroundColor: selected ? TICK_GREEN : SHEET,
                  border: selected ? "none" : `2px solid ${CARD_LINE}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: selected ? "0 4px 6.5px rgba(var(--fo-primary-rgb), 0.38)" : "none",
                  ...L.badge,
                }}>
                  {selected && <Check size={L.badgeTick} color="#fff" strokeWidth={2.5} />}
                </div>

                {/* Icon circle */}
                <div style={{
                  width: "120px", height: "120px", borderRadius: "60px",
                  backgroundColor: selected ? "#fff" : TINT_BG,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  ...L.iconBox,
                }}>
                  {type === "patient"
                    ? <User size={L.compact ? 32 : 60} color={selected ? TEAL : TEAL} strokeWidth={1.8} />
                    : <svg width={L.compact ? 32 : 60} height={L.compact ? 32 : 60} viewBox="0 0 24 24" fill="none" stroke={SECONDARY_ON} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                      </svg>}
                </div>

                {/* Label */}
                <span style={{ fontFamily, fontSize: L.label, fontWeight: WEIGHT.bold, color: selected ? "#fff" : INK }}>
                  {type === "patient" ? (isRTL ? "المريض" : "Patient") : (isRTL ? "المرافق" : "Guest")}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* NPO / Fasting blocking message */}
        {showNpoBlock && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex items-center gap-4 rounded-2xl ${L.compact ? "px-4 py-4" : "px-8 py-5"}`}
            style={{ backgroundColor: CHIP_ERR, border: "1.5px solid #FECACA", maxWidth: "700px" }}
          >
            <div className="shrink-0 w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: CHIP_ERR }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={ON_ERR} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
              </svg>
            </div>
            <p style={{ fontFamily, fontSize: "17px", fontWeight: 600, color: ON_ERR, lineHeight: 1.5 }}>
              {isRTL
                ? "طلب الوجبات للمريض غير متاح حالياً لأنك صائم حسب تعليمات فريق الرعاية الخاص بك."
                : "Patient meal ordering is currently unavailable because you are fasting as instructed by your care team."}
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * STEP 2: CHOOSE MEALS (rolling three-day window)
 * ═══════════════════════════════════════════════════════════════════════════ */

function ChooseMealStep({ meals, selectedMealId, onSelect, onDeselect, fontFamily, isRTL, selectedDayOffset, onSelectDay, pendingMealIds, placedMealTimes, dayOrderStatus, windowState }: {
  meals: MealPeriod[]; selectedMealId: MealId | null; onSelect: (id: MealId) => void;
  /** Open a meal's menu to read on a day that cannot be ordered yet. */
  onDeselect?: () => void; fontFamily: string; isRTL: boolean;
  /** Which day of the run is on screen. Only ORDERABLE_DAY_OFFSET can be bought. */
  selectedDayOffset: number;
  onSelectDay: (offset: number) => void;
  /** Meals already in the basket for the selected day. */
  pendingMealIds: Set<MealId>;
  /** Meals already sent to the kitchen for the selected day, against the time
   *  each was submitted. A member with a null time is still placed — its send
   *  time simply could not be read. */
  placedMealTimes: Map<MealId, Date | null>;
  /** How much of this day — the day on screen, not tomorrow — the PATIENT has
   *  sent. The kitchen posts a standard meal for anything unordered once the
   *  window shuts, and that is not a choice: it lands in `orders` like any
   *  other, so this would call it "your order" if it read `placedMealTimes`. */
  dayOrderStatus: DayOrderStatus;
  /** Where tomorrow's meal stands in today's cycle. */
  windowState: OrderWindowState;
}) {
  const loc = (v: { en: string; ar: string }) => isRTL ? v.ar : v.en;
  const { t, locale } = useLocale();
  const { theme } = useTheme();
  /* Portrait: the three cards share the width; on phones they stack and the
     list scrolls under the day tabs. */
  const { portrait, compact } = useCanvasSize();
  /* The meal whose menu is being read. Reading never leaves this screen: the
     patient is browsing, not part-way through an order, and a full screen with
     a back button would tell them otherwise. */
  const [menuMeal, setMenuMeal] = React.useState<MealPeriod | null>(null);
  const windowStr = orderWindowLabel(isRTL);
  const windowStartStr = formatHour(orderWindowStart(), isRTL, locale);
  const windowEndStr = formatHour(ORDER_WINDOW_END, isRTL, locale);
  const dayOrderable = isOrderableDay(selectedDayOffset);
  /* A meal is choosable only on tomorrow's tab, and only inside the window.
     Outside it the same card opens the same menu to read. */
  const canOrder = dayOrderable && windowState === "open";

  /* ── What the preview note says about the day on screen ───────────────
   * Read off the SELECTED day, never off tomorrow.
   *
   * This used to be a banner across the top of the step. It said the same
   * thing the meal cards already say with their "Opens 4:00 PM" chip, so it
   * was a second voice for one fact. It now appears only where it adds
   * something: inside a menu opened on a day that cannot be ordered yet,
   * where the patient is reading a menu and may wonder why they cannot pick.
   *
   * A day the run cannot buy yet opens on the evening before it — that is the
   * whole rule, so the day it opens is simply the day before this one. */
  const dayName = formatDayWeekday(selectedDayOffset, isRTL, locale);
  const previewNote =
    !dayOrderable
      ? t("food.notice.previewDay", dayName,
          formatDayWeekday(selectedDayOffset - 1, isRTL, locale), windowStartStr)
      : windowState === "before"
        ? t("food.notice.opensToday", dayName, windowStartStr)
        : null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
      className={`h-full flex flex-col ${!portrait ? "px-[40px] pt-[32px] pb-[20px]" : compact ? "px-[16px] pt-[16px] pb-[16px]" : "px-[24px] pt-[24px] pb-[20px]"} gap-[16px] relative`}>
      {/* Centered heading */}
      <div className="shrink-0 text-center flex flex-col items-center gap-[10px]">
        <h2 style={{ fontFamily, fontSize: compact ? "22px" : "28px", fontWeight: WEIGHT.bold, color: INK, letterSpacing: "0.4px", textTransform: "uppercase" }}>
          {isRTL ? "اختر وجباتك" : "Choose Your Meals"}
        </h2>

        {/* Day tabs — a day and its date, nothing else. Every tab is live:
            switching to one shows that day's menu. Which day can be ordered
            is said by the cards below, on their badge, so the tabs stay a
            plain row of dates rather than saying it twice. */}
        <div className={`flex items-center justify-center ${compact ? "gap-2 w-full" : "gap-3"}`} dir={isRTL ? "rtl" : "ltr"}>
          {ORDER_DAY_OFFSETS.map((offset) => {
            const active = offset === selectedDayOffset;
            const orderable = isOrderableDay(offset);
            const name = orderable
              ? (isRTL ? "غداً" : "Tomorrow")
              : formatDayWeekday(offset, isRTL);
            return (
              <button
                key={offset}
                onClick={() => onSelectDay(offset)}
                data-fo-day={offset}
                data-fo-day-orderable={orderable ? "true" : "false"}
                className="active:scale-[0.97] transition-transform cursor-pointer"
                style={{
                  minWidth: "190px", padding: "10px 20px", borderRadius: "16px",
                  ...(compact ? { minWidth: 0, flex: "1 1 0", padding: "8px 6px" } : {}),
                  backgroundColor: active ? TEAL_15 : SHEET,
                  /* Constant 2px, colour only — otherwise the active tab is
                     two pixels taller than its neighbours and the row of
                     dates stops sitting on one baseline. */
                  border: `2px solid ${active ? CARD_LINE_SEL : CARD_LINE}`,
                  outline: "none",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: "1px",
                }}
              >
                <span style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.bold, color: active ? TEAL_ON : INK }}>
                  {name}
                </span>
                {/* The date lives inside the tab it belongs to, and on the
                    active tab it takes the day name's colour rather than a
                    greyed-down one — it is part of the same answer. */}
                <span style={{ fontFamily, fontSize: "13px", fontWeight: WEIGHT.medium, color: active ? TEAL_ON : INK_2 }}>
                  {formatDayTabDate(offset, isRTL)}
                </span>
              </button>
            );
          })}
        </div>

        {/* The one thing said about the window anywhere on this screen. It
            speaks about the day whose tab is open — not always tomorrow —
            because a notice that says "tomorrow" while Wednesday is selected
            is answering a question nobody asked.

            Never amber, in any state: none of these five is a warning, and an
            alarm colour on a routine cut-off makes it read as something going
            wrong. The icon and accent come from `notice` above. */}
      </div>

      {/* Cards row — narrower, centered with whitespace, photo-led */}
      <div className="flex-1 min-h-0 flex items-center justify-center gap-[28px]" dir={isRTL ? "rtl" : "ltr"}
        style={portrait
          /* Portrait: the three meals stack as rows. They share the height
             there is, up to a cap, and what is left over is split above and
             below them (the auto margins on the first and last card) — so a
             tall screen never leaves the stack stranded at the top. */
          ? { flexDirection: "column", alignItems: "stretch", justifyContent: "flex-start", gap: compact ? "12px" : "16px", overflowY: "auto", margin: compact ? "0 -16px" : 0, padding: compact ? "0 16px 4px" : "0 0 4px" }
          : undefined}>
        {meals.map((meal, mealIdx) => {
          /* In the basket for the day on screen — not sent to the kitchen. */
          const inOrder = pendingMealIds.has(meal.id);
          const placed = dayOrderable && placedMealTimes.has(meal.id);
          const placedAt = placed ? placedMealTimes.get(meal.id) : null;
          const selected = dayOrderable && selectedMealId === meal.id;
          const chosen = dayOrderable && (selected || inOrder);

          const photo = MEAL_CARD_PHOTOS[meal.id];

          /* Tomorrow's cards report what is actually true of the order. Every
             other day gets one badge, the same on all three cards, because on
             those days there is nothing per-meal to report yet. */
          let statusBg = "#F1F5F9";
          let statusColor = "#475569";
          let statusText = isRTL ? "للاطلاع فقط" : "Preview only";
          /* Choosing a meal does NOT restyle the card. The badge keeps saying
             what the day is doing — the window is open, or it opens at four,
             or it has shut — and the tick in the corner is the whole of what
             changes. A card that rewrote its own badge and footer on tap made
             the three cards stop reading as one row of equals. Only an order
             already with the kitchen earns a different badge, because that is
             a different fact about the day, not a selection. */
          /* Both are green — "available" and "done" are both good news — but a
             sent order is tinted and ticked while an open window is an outline
             only, so the fill and the tick still tell them apart at a glance.
             The open green is one fixed value that reads on the white card
             and the dark one alike, whatever the hospital. */
          let statusBorder = "transparent";
          let statusTick = false;
          if (dayOrderable) {
            if (placed) {
              /* Tinted, not filled: white on this green measures ~2.3:1, and
                 successOn is the contrast-checked ink for it. The tick and the
                 green are what set it apart from the outlined teal below. */
              statusBg = theme.successSubtle; statusColor = theme.successOn;
              statusTick = true;
              statusText = isRTL ? "تم إرسال الطلب" : "Order placed";
            } else if (windowState === "open") {
              statusBg = "transparent"; statusColor = OPEN_GREEN; statusBorder = OPEN_GREEN;
              statusText = isRTL ? "متاح للطلب" : "Open for ordering";
            } else if (windowState === "before") {
              statusBg = CHIP_WARN; statusColor = ON_WARN;
              statusText = isRTL ? `يفتح ${windowStartStr}` : `Opens ${windowStartStr}`;
            } else {
              statusText = isRTL ? "انتهى وقت الطلب" : "Ordering closed";
            }
          }

          /* The line under the divider is the card's action, not a button of
             its own: the whole card has always been the tap target. It stays
             put when a meal is chosen — see the note above.

             A placed order has no action left — the kitchen cannot honour a
             change, and it used to offer "Change selection" and then "View
             menu" for want of anything better. It reports when it was sent
             instead, which is the one thing about it still worth reading. */
          const actionLabel = placedAt
            ? t("food.card.submittedAt", formatClock(placedAt, isRTL, locale))
            : (placed || !canOrder)
              ? t("food.card.viewMenu")
              : t("food.card.submitBefore", windowEndStr);
          /* Teal and bold is what "View menu" wears, because it opens
             something. A timestamp opens nothing, so it takes the muted
             weight the deadline line already uses for a plain statement. */
          const actionIsLink = !placedAt && (placed || !canOrder);
          /* The one line on the card that is a deadline reads as one: a cut-off
             the patient can still miss is red, where "View menu" is teal and a
             sent-at timestamp is muted. */
          const actionIsDeadline = !placedAt && !placed && canOrder;

          /* Outside the window the card still opens, to read rather than to
             pick. A sent order opens nothing: its menu is a list of choices
             that can no longer be made, and offering it invites the patient to
             look for a way to change an order the kitchen has already got. */
          const handleClick = () => {
            if (placed) return;
            if (canOrder) onSelect(meal.id); else setMenuMeal(meal);
          };

          return (
            <motion.div key={meal.id}
              role={placed ? undefined : "button"}
              tabIndex={placed ? undefined : 0}
              aria-disabled={placed || undefined}
              onClick={placed ? undefined : handleClick}
              onKeyDown={placed ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleClick(); } }}
              data-fo-meal={meal.id}
              data-fo-placed={placed ? "true" : undefined}
              whileTap={placed ? undefined : { scale: 0.97 }}
              whileHover={placed ? undefined : { y: -2 }}
              dir={isRTL ? "rtl" : "ltr"}
              style={{
                width: portrait ? "100%" : "390px",
                ...(portrait ? {
                  /* The three share the height there is, so all three are on
                     screen at once; never shorter than what the card says
                     (phones) or 180 — past that the list scrolls. */
                  flex: "1 1 0", minHeight: compact ? "min-content" : "180px", maxHeight: compact ? "220px" : "340px",
                  marginTop: mealIdx === 0 ? "auto" : undefined,
                  marginBottom: mealIdx === meals.length - 1 ? "auto" : undefined,
                } : {}),
                borderRadius: "24px",
                backgroundColor: SHEET,
                /* A chosen card is framed as well as ticked. The width is the
                   same 2px in every state and only the colour moves, so the
                   card cannot change size under the patient's finger — the
                   three cards stay on the same baseline whichever is picked.

                   A sent order takes the plain border of the other two: its
                   chip already says it is sent, and a frame around one of
                   three otherwise identical cards read as a selection. */
                border: `2px solid ${chosen && !placed ? CARD_LINE_SEL : CARD_LINE}`,
                boxShadow: "none",
                cursor: placed ? "default" : "pointer", outline: "none",
                transition: "border-color 0.2s, box-shadow 0.2s, transform 0.2s",
                /* Portrait rows: the photo along the start edge, the words beside it. */
                display: "flex", flexDirection: portrait ? "row" : "column", alignItems: portrait ? "stretch" : "center",
                /* No padding: the photograph runs to the card's own edges and
                   the card's radius is what rounds its top corners. */
                padding: 0,
                position: "relative",
                overflow: "hidden",
              }}>
              {/* Chosen. Not shown on a placed order: the tick reads as "this
                  is the one you are picking", and on a card that can no longer
                  be picked it was being mistaken for a live selection. The
                  "Order placed" chip is that card's whole status. */}
              {chosen && !placed && (
                <div className="absolute pop-in" style={{ top: "16px", [isRTL ? "left" : "right"]: "16px", zIndex: 2, width: "36px", height: "36px", borderRadius: "50%", backgroundColor: TICK_GREEN, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 4px 12px ${TICK_GREEN_SHADOW}` }}>
                  <Check size={20} color="#fff" strokeWidth={3} />
                </div>
              )}

              {/* The meal, photographed: full-bleed across the card and flush
                  with its top edge. A fixed height rather than a ratio, so the
                  three cards end on the same baseline whatever the crop does. */}
              <ImageWithFallback
                data-fo-hero={meal.id}
                src={photo.src}
                alt={loc(photo.alt)}
                loading="lazy"
                style={{
                  display: "block", width: portrait ? (compact ? "128px" : "38%") : "100%",
                  height: portrait ? "auto" : "clamp(150px, 14vw, 190px)",
                  minHeight: portrait ? 0 : undefined,
                  objectFit: "cover", objectPosition: "center",
                  flexShrink: 0,
                }}
              />

              {/* Everything the card says, inset from the edges the photo owns */}
              <div className="w-full flex-1 flex flex-col items-center" style={{
                padding: compact ? "14px 12px" : portrait ? "20px 24px" : "18px 28px 24px", gap: compact ? "10px" : "12px", justifyContent: "space-between", minWidth: 0,
              }}>
                {/* Meal name. In a portrait row the name and its status sit
                    in the middle of the space above the action line (this auto
                    margin pairs with the action's own), not pinned to the top. */}
                <span style={{ fontFamily, fontSize: compact ? "26px" : "32px", fontWeight: WEIGHT.bold, color: INK, lineHeight: 1, ...(portrait ? { marginTop: "auto" } : {}) }}>
                  {loc(meal.label)}
                </span>

                {/* Status */}
                <div className="flex items-center gap-2" data-fo-status style={{
                  padding: compact ? "8px 12px" : portrait ? "9px 14px" : "9px 18px", borderRadius: "100px",
                  ...(portrait ? { textAlign: "center" as const } : {}),
                  backgroundColor: statusBg,
                  border: `1.5px solid ${statusBorder}`,
                }}>
                  {statusTick && <Check size={16} color={statusColor} strokeWidth={3} />}
                  <span style={{ fontFamily, fontSize: compact ? "15px" : "16px", fontWeight: WEIGHT.bold, color: statusColor, ...(compact ? { whiteSpace: "nowrap" as const } : {}) }}>
                    {statusText}
                  </span>
                </div>

                {/* Divider + the card's action */}
                <div className="w-full flex flex-col items-center" style={{ marginTop: "auto" }}>
                  <div style={{ width: "100%", height: "1px", backgroundColor: theme.borderDefault, marginBottom: "16px" }} />
                  <div className="flex items-center justify-center gap-2" data-fo-action={meal.id}>
                    {/* The clock belongs to the deadline, not to "View menu".
                        In a portrait row the line may wrap, so the clock rides
                        inside the text (below) and stays beside its first word
                        instead of drifting to the card's edge. */}
                    {canOrder && !placed && !portrait && (
                      <Clock size={15} color={actionIsDeadline ? ON_ERR : INK_2} className="shrink-0" />
                    )}
                    <span style={{
                      fontFamily, fontSize: "16px",
                      fontWeight: actionIsLink || actionIsDeadline ? WEIGHT.bold : WEIGHT.medium,
                      color: actionIsDeadline ? ON_ERR : actionIsLink ? TEAL_ON : INK_2,
                      textAlign: "center", textWrap: "balance",
                    }}>
                      {canOrder && !placed && portrait && (
                        <Clock size={15} color={actionIsDeadline ? ON_ERR : INK_2} style={{ display: "inline", verticalAlign: "-2px", marginInlineEnd: "6px" }} />
                      )}
                      {actionLabel}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ─── Menu reader ───────────────────────────────────────────────────
          Everything on this day's menu for one meal, and no way to act on it.
          There is deliberately no control in here but the close: the card that
          opened it could not be ordered from, and a picker inside a preview
          would be a promise the kitchen cannot keep. */}
      <AnimatePresence>
        {menuMeal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            /* Fixed, not absolute: anchored to the step it would only get
               88% of a ~660px band and the menu would still scroll. The kiosk
               scales the whole app with a transform, so "fixed" resolves to
               that canvas rather than the browser window. */
            className="fixed inset-0 flex items-center justify-center"
            style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 60 }}
            onClick={() => setMenuMeal(null)}
            data-fo-menu-overlay
          >
            <motion.div
              initial={{ scale: 0.94, y: 14 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`${loc(menuMeal.label)} — ${formatDayLong(selectedDayOffset, isRTL)}`}
              data-fo-menu-modal
              dir={isRTL ? "rtl" : "ltr"}
              className="flex flex-col"
              style={{
                /* A day's menu is five groups of two to four dishes with long
                   names. At the old 880px it was a scrollbar with a window
                   around it; this fits most days whole. */
                width: portrait ? "calc(100% - 32px)" : "1240px", maxHeight: "86%",
                backgroundColor: SHEET, borderRadius: "24px",
                boxShadow: "0 16px 48px rgba(0,0,0,0.25)",
                overflow: "hidden",
              }}
            >
              {/* Header — which meal, which day, and the way out */}
              <div className={`shrink-0 flex items-center ${compact ? "gap-3 px-4 py-4" : "gap-5 px-10 py-7"}`} style={{ borderBottom: CARD_LINE_1 }}>
                <div style={{
                  width: "56px", height: "56px", borderRadius: "50%",
                  backgroundColor: menuMeal.id === "breakfast" ? "#FEF3C7" : menuMeal.id === "lunch" ? "#E0F2FE" : "#EDE9FE",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  {(() => {
                    const I = menuMeal.id === "breakfast" ? Sun : menuMeal.id === "lunch" ? Sunrise : Moon;
                    return <I size={28} color={menuMeal.id === "breakfast" ? "#F59E0B" : menuMeal.id === "lunch" ? TEAL : "#7C3AED"} />;
                  })()}
                </div>
                <div className="flex-1 min-w-0" style={{ textAlign: isRTL ? "right" : "left" }}>
                  <p style={{ fontFamily, fontSize: "24px", fontWeight: WEIGHT.bold, color: INK, margin: 0, lineHeight: 1.2 }}>
                    {loc(menuMeal.label)}
                  </p>
                  <p style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.medium, color: INK_2, margin: "3px 0 0" }}>
                    {`${formatDayLong(selectedDayOffset, isRTL)} · ${locTimeRange(menuMeal.timeRange, isRTL)}`}
                  </p>
                  {/* Why this menu cannot be picked from — said here, where
                      the patient is reading it, rather than over the step. */}
                  {previewNote && (
                    <p style={{ fontFamily, fontSize: "14px", fontWeight: WEIGHT.medium, color: TEAL_ON, margin: "6px 0 0", lineHeight: 1.4 }}>
                      {previewNote}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setMenuMeal(null)}
                  aria-label={isRTL ? "إغلاق" : "Close"}
                  data-fo-menu-close
                  className="shrink-0 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                  style={{
                    width: "48px", height: "48px", borderRadius: "14px",
                    backgroundColor: theme.tileInactiveBg, border: "none", outline: "none",
                  }}
                >
                  <X size={24} color={INK_2} strokeWidth={2.5} />
                </button>
              </div>

              {/* The menu itself — read, not chosen */}
              <div className={`flex-1 min-h-0 fo-scroll overflow-y-auto flex flex-col ${compact ? "px-4 py-5 gap-6" : "px-10 py-8 gap-8"}`}>
                {menuMeal.groups.map((g) => (
                  <div key={g.id}>
                    <div className="flex items-center gap-2" style={{ marginBottom: "14px" }}>
                      <span style={{ fontFamily, fontSize: "13px", fontWeight: WEIGHT.bold, color: INK_2, letterSpacing: "0.4px", textTransform: "uppercase" }}>
                        {loc(g.label)}
                      </span>
                      {g.mode === "included" && (
                        <span style={{ fontFamily, fontSize: "12px", fontWeight: WEIGHT.semibold, color: GREEN }}>
                          {isRTL ? "مشمول مع وجبتك" : "Comes with your meal"}
                        </span>
                      )}
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: compact ? "1fr" : "repeat(2, 1fr)", gap: compact ? "10px" : "14px 40px" }}>
                      {g.items.map((it) => (
                        <div key={it.id} className="flex items-center gap-3">
                          <div style={{
                            width: "7px", height: "7px", borderRadius: "50%",
                            backgroundColor: g.mode === "included" ? GREEN : TEAL, flexShrink: 0,
                          }} />
                          <span style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.medium, color: INK, lineHeight: 1.4 }}>
                            {loc(it.name)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Why it can only be read */}
              <div className={`shrink-0 flex items-center gap-3 ${compact ? "px-4 py-4" : "px-10 py-6"}`} style={{ borderTop: CARD_LINE_1, backgroundColor: CHIP_WARN }}>
                <Clock size={20} color={ON_WARN} className="shrink-0" />
                <span style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.medium, color: ON_WARN, lineHeight: 1.45 }}>
                  {/* Named for the day it is, and answering the only question
                      a preview raises: when can I order this? */}
                  {!isOrderableDay(selectedDayOffset)
                    ? (isRTL
                        ? `هذه معاينة لقائمة ${formatDayWeekday(selectedDayOffset, isRTL)}. ستتمكن من الطلب منها في اليوم السابق.`
                        : `This is a preview of ${formatDayWeekday(selectedDayOffset, isRTL)}'s menu. You'll be able to order it the day before.`)
                    : windowState === "before"
                      ? (isRTL
                          ? `هذه معاينة لقائمة الغد. يفتح باب الطلب الساعة ${windowStartStr}.`
                          : `This is a preview of tomorrow's menu. You'll be able to order it from ${windowStartStr}.`)
                      : (isRTL
                          ? "أُغلق باب الطلب لوجبات الغد. اختياراتك نهائية."
                          : "Ordering for tomorrow has closed. Your choices are final.")}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * STEP 2b: KIDS BREAKFAST TYPE (Hot / Cold)
 * ═══════════════════════════════════════════════════════════════════════════ */

function KidsBreakfastTypeStep({ selected, onSelect, fontFamily, isRTL }: {
  selected: KidsBreakfastType;
  onSelect: (t: KidsBreakfastType) => void;
  fontFamily: string;
  isRTL: boolean;
}) {
  const L = useChoiceCardLayout();
  const ks = L.compact ? 32 : 60;
  const options: { id: KidsBreakfastType; icon: React.ReactNode; selectedIcon: React.ReactNode; label: { en: string; ar: string }; desc: { en: string; ar: string }; color: string }[] = [
    {
      id: "hot",
      icon: <Flame size={ks} color={ON_ERR} strokeWidth={1.8} />,
      selectedIcon: <Flame size={ks} color={ON_ERR} strokeWidth={1.8} />,
      label: { en: "Hot Breakfast", ar: "إفطار ساخن" },
      desc: { en: "Eggs, bacon, sausage, toast & more", ar: "بيض، بيكون، سجق، توست والمزيد" },
      color: ON_ERR,
    },
    {
      id: "cold",
      icon: <Snowflake size={ks} color={ON_INFO} strokeWidth={1.8} />,
      selectedIcon: <Snowflake size={ks} color={ON_INFO} strokeWidth={1.8} />,
      label: { en: "Cold Breakfast", ar: "إفطار بارد" },
      desc: { en: "Cold meats, dairy, cheese & more", ar: "لحوم باردة، ألبان، جبنة والمزيد" },
      color: ON_INFO,
    },
  ];
  const loc = (v: { en: string; ar: string }) => isRTL ? v.ar : v.en;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
      className={`h-full flex flex-col ${L.root} gap-[16px]`}
    >
      {/* Centered heading — same as Step 1 */}
      <div className="shrink-0 text-center">
        <h2 style={{ fontFamily, fontSize: L.heading, fontWeight: WEIGHT.bold, color: INK, letterSpacing: "0.4px", textTransform: "uppercase" }}>
          {isRTL ? "نوع الإفطار" : "Breakfast Type"}
        </h2>
        <p style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.medium, color: INK_2, marginTop: "6px" }}>
          {isRTL ? "اختر نوع إفطار طفلك" : "Choose your child's breakfast type"}
        </p>
      </div>

      {/* Cards — same dimensions & style as Patient/Guest */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-[20px]" style={L.wrap}>
        <div className="flex items-center justify-center gap-[30px]" style={L.row}>
          {options.map((opt) => {
            const isActive = selected === opt.id;
            return (
              <motion.button key={opt.id} onClick={() => onSelect(opt.id)} whileTap={{ scale: 0.97 }}
                style={{
                  width: "560px", height: "400px", borderRadius: "26px",
                  backgroundColor: isActive ? TEAL : SHEET,
                  border: isActive ? "none" : CARD_LINE_1,
                  position: "relative", cursor: "pointer", outline: "none",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "36px",
                  transition: "all 0.22s ease",
                  ...L.card,
                }}>
                {/* Checkmark badge */}
                <div className="absolute" style={{ top: "32px", right: "32px",
                  width: "68px", height: "68px", borderRadius: "50%",
                  backgroundColor: isActive ? TICK_GREEN : SHEET,
                  border: isActive ? "none" : "2px solid #DADADA",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: isActive ? "0 4px 6.5px rgba(var(--fo-primary-rgb), 0.38)" : "none",
                  ...L.badge,
                }}>
                  {isActive && <Check size={L.badgeTick} color="#fff" strokeWidth={2.5} />}
                </div>

                {/* Icon circle */}
                <div style={{
                  width: "120px", height: "120px", borderRadius: "60px",
                  backgroundColor: isActive ? "#fff" : TINT_BG,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  ...L.iconBox,
                }}>
                  {isActive ? opt.selectedIcon : opt.icon}
                </div>

                {/* Label */}
                <span style={{ fontFamily, fontSize: L.label, fontWeight: WEIGHT.bold, color: isActive ? "#fff" : INK }}>
                  {loc(opt.label)}
                </span>

                {/* Description */}
                <span style={{ fontFamily, fontSize: L.compact ? "14px" : "17px", fontWeight: WEIGHT.medium, color: isActive ? "rgba(255,255,255,0.75)" : INK_2, textAlign: "center", maxWidth: "320px", ...(L.compact ? { padding: "0 16px" } : {}) }}>
                  {loc(opt.desc)}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * STEP 3: BUILD MEAL
 * ═══════════════════════════════════════════════════════════════════════════ */


function BuildMealStep({ meal, selections, onToggle, fontFamily, isRTL, dayOffset }: {
  meal: MealPeriod;
  selections: Selections;
  onToggle: (gid: string, itemId: string, group: MenuGroup) => void;
  fontFamily: string;
  isRTL: boolean;
  /** Day of the rolling window this build is for. */
  dayOffset: number;
}) {
  const loc = (v: { en: string; ar: string }) => isRTL ? v.ar : v.en;
  const active = isMealActive(meal.hours);
  const requiredGroups = getRequiredGroups(meal);
  const includedGroups = meal.groups.filter((g) => g.mode === "included");
  const totalSelectedReq = requiredGroups.reduce((sum, g) => sum + (selections[g.id] || []).length, 0);

  /* The tray is a running total of an order being built, so it belongs only to
     the day that can actually be ordered. On any other day this screen is a
     menu being read and the groups take the full width. */
  const showTray = isOrderableDay(dayOffset);
  /* Portrait: the tray sits under the menu instead of beside it. Phones have
     no room for two scrollers, so there the menu and the tray scroll as one
     list and the footer stays pinned below it. */
  const { portrait, compact } = useCanvasSize();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
      /* Portrait: menu then tray, one list that scrolls as a whole — so the
         tray sits straight under the last dish whatever the screen's height. */
      className={`fo-build-row h-full flex ${compact ? "px-[12px] pt-[12px] pb-[12px] fo-scroll overflow-y-auto" : portrait ? "px-[20px] pt-[16px] pb-[16px] fo-scroll overflow-y-auto" : "px-[28px] pt-[16px] pb-[16px]"} ${showTray ? (compact ? "gap-[12px]" : "gap-[20px]") : ""}`}
      style={portrait ? { flexDirection: "column" } : undefined}>
      {/* The groups. Full width when there is no tray beside them. */}
      <div className="flex-1 min-w-0 flex flex-col relative" style={{
        borderRadius: "20px",
        border: CARD_LINE_1,
        backgroundColor: SHEET,
        overflow: "hidden",
        ...(portrait ? { flex: "0 0 auto" } : {}),
      }}>
        {/* The menu's header: this meal photographed, with the day it is for
            and the hour it is served written across it. The gradient runs from
            the text's side so the words keep their contrast whatever the photo
            is doing underneath, and the photograph is flipped when it has to be
            so the food sits on the clear side rather than under the words. */}
        {(() => {
          const dateStr = dayForOffset(dayOffset).toLocaleDateString(isRTL ? "ar-SA" : "en-US", { weekday: "long", day: "numeric", month: "long" });
          const photo = MEAL_CARD_PHOTOS[meal.id];
          /* The text, and so the gradient that carries it, takes the leading
             side: the left in English, the right in Arabic. The food wants the
             other one. Where the photograph was not shot that way round it is
             mirrored — the only move available, since cover leaves no horizontal
             slack at this banner's proportions (see MEAL_CARD_PHOTOS). */
          const foodBelongs: "left" | "right" = isRTL ? "left" : "right";
          const mirrored = photo.foodSide !== foodBelongs;
          return (
            <div data-fo-menu-banner={meal.id} className="shrink-0 relative" style={{
              height: compact ? "104px" : "clamp(120px, 13vw, 165px)", overflow: "hidden", backgroundColor: TEAL_DARK,
            }}>
              <ImageWithFallback
                src={photo.src}
                alt={loc(photo.alt)}
                loading="lazy"
                style={{
                  display: "block", width: "100%", height: "100%",
                  objectFit: "cover",
                  objectPosition: `50% ${photo.menuBand}%`,
                  transform: mirrored ? "scaleX(-1)" : undefined,
                }}
              />
              <div className="absolute inset-0" style={{
                background: `linear-gradient(${isRTL ? 270 : 90}deg, rgba(${TEAL_DARK_RGB}, 0.94) 0%, rgba(${TEAL_DARK_RGB}, 0.85) 22%, rgba(${TEAL_DARK_RGB}, 0.45) 42%, rgba(${TEAL_DARK_RGB}, 0) 58%)`,
              }} />
              <div className="absolute inset-0 flex flex-col justify-center gap-1" style={{
                padding: compact ? "0 16px" : "0 28px",
                /* The lines stretch the full width and are placed by text-align:
                   in an RTL subtree a column flex-end resolves to the LEFT, which
                   put the text off the gradient entirely. */
                alignItems: "stretch",
                textAlign: isRTL ? "right" : "left",
              }}>
                <span style={{ fontFamily, fontSize: compact ? "22px" : "28px", fontWeight: WEIGHT.bold, color: TEXT_ON_BRAND, textShadow: PHOTO_TEXT_SHADOW, lineHeight: 1.15 }}>
                  {isRTL ? `قائمة ${loc(meal.label)}` : `${loc(meal.label)} Menu`}
                </span>
                {/* Opacity rather than a white with alpha baked in, so the
                    second line stays a shade of whatever the theme's inverse
                    text is. */}
                <span style={{ fontFamily, fontSize: compact ? "14px" : "16px", fontWeight: WEIGHT.medium, color: TEXT_ON_BRAND, opacity: 0.88, textShadow: PHOTO_TEXT_SHADOW, lineHeight: 1.4, ...(compact ? { maxWidth: "70%" } : {}) }}>
                  {`${dateStr} · ${locTimeRange(meal.timeRange, isRTL)}`}
                </span>
              </div>
            </div>
          );
        })()}

        {/* Groups list */}
        <div className={`flex-1 min-h-0 flex flex-col gap-[12px] ${compact ? "p-[10px]" : portrait ? "p-[14px]" : "fo-scroll-strong overflow-y-auto p-[14px]"}`}>
          {requiredGroups.map((g, idx) => (
            <BuildGroup key={g.id} group={g} index={idx + 1} selections={selections[g.id] || []} onToggle={(itemId) => onToggle(g.id, itemId, g)} fontFamily={fontFamily} isRTL={isRTL} />
          ))}

          {includedGroups.length > 0 && (
            <div style={{ padding: compact ? "12px 14px" : "14px 20px", borderRadius: "20px", border: CARD_LINE_1, backgroundColor: SHEET_2 }}>
              <div className="flex items-center gap-2 mb-2">
                <Check size={18} color={GREEN} />
                <span style={{ fontFamily, fontSize: "13px", fontWeight: WEIGHT.bold, color: INK_2, letterSpacing: "0.3px", textTransform: "uppercase" }}>
                  {isRTL ? "مشمول مع وجبتك" : "Included with Your Meal"}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1.5">
                {includedGroups.flatMap((g) => g.items).map((it) => (
                  <div key={it.id} className="flex items-center gap-2">
                    <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: GREEN }} />
                    <span style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.medium, color: INK_2 }}>
                      {loc(it.name)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {!portrait && <div style={{ height: "16px" }} />}
        </div>
        {/* Bottom fade hint */}
        {!portrait && <div className="pointer-events-none absolute left-0 right-0 bottom-0" style={{ height: "32px", background: `linear-gradient(to bottom, transparent 0%, ${SHEET} 100%)` }} />}
      </div>

      {/* RIGHT: meal tray — only for the day being ordered (see showTray) */}
      {showTray && (
        <div className="fo-build-tray shrink-0 flex flex-col" style={{ width: "440px", borderRadius: "20px", backgroundColor: SHEET, border: CARD_LINE_1, overflow: "hidden",
          ...(portrait ? { width: "100%", flex: "0 0 auto", maxHeight: "none" } : {}) }}>
          {/* Header */}
          <div className="shrink-0 flex items-center gap-3 px-5 py-4" style={{ borderBottom: CARD_LINE_1 }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "50%", backgroundColor: `${CARD_LINE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ChefHat size={22} color={TEAL_ON} />
            </div>
            <span style={{ fontFamily, fontSize: "20px", fontWeight: WEIGHT.bold, color: INK, letterSpacing: "0.3px" }}>
              {isRTL ? "طبقي" : "Your Meal Tray"}
            </span>
            <div className="ml-auto" style={{ padding: "5px 14px", borderRadius: "100px", backgroundColor: totalSelectedReq > 0 ? "#F0FDF4" : TINT_BG }}>
              <span style={{ fontFamily, fontSize: "14px", fontWeight: WEIGHT.bold, color: totalSelectedReq > 0 ? GREEN : INK_2 }}>
                {totalSelectedReq} {isRTL ? "عنصر" : "items"}
              </span>
            </div>
          </div>

          {/* Items list */}
          <div className="flex-1 min-h-0 fo-scroll overflow-y-auto px-5 py-4 flex flex-col gap-4">
            {totalSelectedReq === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3" style={{ minHeight: portrait ? "96px" : "180px" }}>
                <Utensils size={40} color="#D1D5DB" />
                <p style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.medium, color: INK_3 }}>
                  {isRTL ? "لم يتم اختيار أي عنصر" : "No item is selected"}
                </p>
              </div>
            ) : (
              <>
                {requiredGroups.map((g) => {
                  const sel = selections[g.id] || [];
                  const items = g.items.filter((i) => sel.includes(i.id));
                  if (items.length === 0) return null;
                  return (
                    <div key={g.id} className="flex items-start gap-3">
                      <div style={{ width: "28px", height: "28px", borderRadius: "50%", backgroundColor: GREEN, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "2px" }}>
                        <Check size={15} color="#fff" strokeWidth={2.5} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div style={{ fontFamily, fontSize: "13px", fontWeight: WEIGHT.bold, color: INK_2, marginBottom: "3px", letterSpacing: "0.3px", textTransform: "uppercase" }}>
                          {loc(g.label)}
                        </div>
                        {items.map((it) => (
                          <p key={it.id} style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.semibold, color: INK, lineHeight: 1.4 }}>
                            {loc(it.name)}
                          </p>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>

          {/* Included with your meal — pinned to bottom. Not in portrait: the
              menu above already ends with the same list, and the tray's
              short band is better spent on what was picked. */}
          {includedGroups.length > 0 && !portrait && (
            <div className="shrink-0" style={{ borderTop: CARD_LINE_1, backgroundColor: SHEET_2, borderRadius: "0 0 18px 18px", padding: "16px 20px" }}>
              <div className="flex items-center gap-2 mb-2">
                <Check size={18} color={GREEN} />
                <span style={{ fontFamily, fontSize: "13px", fontWeight: WEIGHT.bold, color: INK_2, letterSpacing: "0.3px", textTransform: "uppercase" }}>
                  {isRTL ? "مشمول مع وجبتك" : "Included with Your Meal"}
                </span>
              </div>
              {includedGroups.map((g) => (
                <div key={g.id} style={{ marginBottom: "4px" }}>
                  <div className="flex flex-col gap-1.5">
                    {g.items.map((it) => (
                      <div key={it.id} className="flex items-center gap-2">
                        <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: GREEN }} />
                        <span style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.medium, color: INK_2 }}>
                          {loc(it.name)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

function BuildGroup({ group, index, selections, onToggle, fontFamily, isRTL }: {
  group: MenuGroup; index: number; selections: string[]; onToggle: (id: string) => void; fontFamily: string; isRTL: boolean;
}) {
  const loc = (v: { en: string; ar: string }) => isRTL ? v.ar : v.en;
  const max = group.mode === "choose-2" ? 2 : 1;
  const done = selections.length >= max;
  /* Phones: one dish per row, and the "Choose only" hint may wrap under the
     group name. */
  const { compact } = useCanvasSize();

  return (
    <div style={{ padding: compact ? "14px 12px" : "16px 20px", borderRadius: "20px", border: CARD_LINE_1, backgroundColor: SHEET }}>
      {/* Header: number circle + Item N + Choose only N */}
      <div className="flex items-center gap-3 mb-3" style={compact ? { flexWrap: "wrap", rowGap: "4px" } : undefined}>
        <div style={{ width: "40px", height: "40px", borderRadius: "50%",
          backgroundColor: done ? GREEN : "#E7F1F1",
          display: "flex", alignItems: "center", justifyItems: "center", flexShrink: 0 }}>
          {done
            ? <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center" }}><Check size={20} color="#fff" strokeWidth={2.5} /></div>
            : <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center" }}><span style={{ fontFamily, fontSize: "18px", fontWeight: WEIGHT.bold, color: TEAL_ON }}>{index}</span></div>}
        </div>
        <span style={{ fontFamily, fontSize: "20px", fontWeight: WEIGHT.bold, color: INK }}>
          {loc(group.label)}
        </span>
        <span style={{ fontFamily, fontSize: "14px", fontWeight: WEIGHT.medium, color: INK_3 }}>
          {group.mode === "choose-2"
            ? (isRTL ? `اختر 2 فقط (${selections.length}/2)` : `Choose only 2 (${selections.length}/2)`)
            : (isRTL ? "اختر 1 فقط" : "Choose only 1")}
        </span>
      </div>

      {/* 2-column grid of equal width boxes with wrapped long text */}
      <div
        style={{ display: "grid", gridTemplateColumns: compact ? "1fr" : "repeat(2, 1fr)", gap: compact ? "8px" : "12px", paddingBottom: "4px" }}>
        {group.items.map((item) => {
          const sel = selections.includes(item.id);
          return (
            <button key={item.id} onClick={() => onToggle(item.id)}
              className="flex items-center gap-3 w-full active:scale-95 transition-transform"
              style={{
                padding: "14px 18px",
                minHeight: "56px",
                borderRadius: "14px",
                backgroundColor: SHEET,
                border: sel ? `2px solid ${TEAL}` : CARD_LINE_1,
                boxShadow: sel ? `0 2px 8px ${CARD_LINE}` : "none",
                cursor: "pointer", outline: "none",
                transition: "border 0.15s, box-shadow 0.15s",
                textAlign: isRTL ? "right" : "left",
              }}>
              <div style={{
                width: "20px", height: "20px", borderRadius: "5px",
                backgroundColor: sel ? TEAL : SHEET,
                border: sel ? "none" : "1.8px solid #D1D5DB",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                {sel && <Check size={14} color="#fff" strokeWidth={3} />}
              </div>
              <span style={{
                fontFamily,
                fontSize: "15px",
                fontWeight: WEIGHT.semibold,
                color: sel ? TEAL_ON : INK,
                whiteSpace: "normal",
                wordBreak: "break-word",
                lineHeight: "1.35",
              }}>
                {loc(item.name)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * STEP 4: CONFIRM
 * ═══════════════════════════════════════════════════════════════════════════ */

function ConfirmStep({ orderNumber, meal, selections, orderFor, patientName, room, dietLabel, allergiesLabel, fontFamily, isRTL, meals, orders, onOrderMeal, submitted }: {
  orderNumber: string; meal: MealPeriod; selections: Selections;
  orderFor: OrderFor; patientName: string; room: string | null; dietLabel: string; allergiesLabel: string;
  fontFamily: string; isRTL: boolean;
  meals?: MealPeriod[]; orders?: any[]; onOrderMeal?: (mealId: MealId) => void;
  /** Everything sent in this submission, across the rolling window. */
  submitted?: { dayOffset: number; mealId: MealId }[];
}) {
  const { theme } = useTheme();
  const isGuest = orderFor === "guest";
  const loc = (v: { en: string; ar: string }) => isRTL ? v.ar : v.en;
  const required = getRequiredGroups(meal);
  const included = meal.groups.filter((g) => g.mode === "included");

  const selectedItems = required.flatMap((g) => {
    const sel = selections[g.id] || [];
    return g.items.filter((i) => sel.includes(i.id)).map((i) => loc(i.name));
  });
  const includedItems = included.flatMap((g) => g.items).map((i) => loc(i.name));

  // The headline meal is the last one built; the summary below lists them all.
  const summary = submitted && submitted.length ? submitted : [];
  const headlineOffset = summary.find((e) => e.mealId === meal.id)?.dayOffset ?? ORDER_DAY_OFFSETS[0];
  const deliveryDate = formatDayLong(headlineOffset, isRTL);
  const dayCount = new Set(summary.map((e) => e.dayOffset)).size;
  /* Portrait: the success message sits above the details instead of beside
     them, and the card centres only while it fits (margin: auto) so a tall
     one scrolls from its top instead of being cut. */
  const { portrait, compact } = useCanvasSize();
  /* Phones: each detail row puts its values under its label rather than in
     a narrow column beside it. */
  const detailRow: React.CSSProperties = compact ? { flexDirection: "column", gap: "6px" } : {};
  const detailValue: React.CSSProperties | undefined = compact ? { alignItems: "flex-start", paddingInlineStart: "42px", width: "100%" } : undefined;

  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
      className={`h-full flex items-center justify-center overflow-y-auto fo-scroll ${compact ? "px-[12px] py-[12px]" : portrait ? "px-[24px] py-[24px]" : "px-[40px] py-[24px]"}`}
      style={portrait ? { alignItems: "flex-start" } : undefined}>
      {/* Single seamless card */}
      <div style={{
        width: "100%", maxWidth: "1080px",
        borderRadius: "24px", backgroundColor: SHEET,
        border: CARD_LINE_1,
        display: "grid", gridTemplateColumns: "1fr 1fr",
        overflow: "hidden",
        ...(portrait ? { gridTemplateColumns: "1fr", maxWidth: "640px", margin: "auto", flexShrink: 0 } : {}),
      }}>

        {/* ── LEFT — Success message ── */}
        <div style={{ padding: compact ? "24px 16px 8px" : "36px 32px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "18px" }}>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
            style={{ width: "72px", height: "72px", borderRadius: "50%", backgroundColor: theme.success, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: SHADOW.md }}>
            <Check size={38} color={theme.textInverse} strokeWidth={3} />
          </motion.div>
          <div className="text-center">
            <h2 style={{ fontFamily, fontSize: "28px", fontWeight: WEIGHT.bold, color: INK, lineHeight: 1.2 }}>
              {isRTL ? "تم تأكيد طلب الوجبة" : "Meal Order Confirmed"}
            </h2>
            <p style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.medium, color: INK_2, lineHeight: 1.5, marginTop: "12px", maxWidth: "360px" }}>
              {isGuest
                ? (isRTL
                    ? `تم إرسال طلب المرافق إلى المطبخ وسيتم توصيله في الوقت المحدد.`
                    : `The guest's order has been sent to the kitchen and will be delivered during the scheduled time.`)
                : (isRTL
                    ? `تم إرسال طلبك إلى المطبخ وسيتم توصيله في الوقت المحدد.`
                    : `Your order has been sent to the kitchen and will be delivered during the scheduled time.`)}
            </p>
          </div>

          {/* ── What was sent, across the rolling window ── */}
          {summary.length > 0 && meals && meals.length > 0 && (
            <div style={{ marginTop: "8px", width: "100%", maxWidth: "360px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <p style={{ fontFamily, fontSize: "13px", fontWeight: WEIGHT.bold, color: INK_3, textTransform: "uppercase", letterSpacing: "0.5px", textAlign: "center", marginBottom: "2px" }}>
                {isRTL
                  ? `${isGuest ? "وجبات المرافق المطلوبة" : "وجباتك المطلوبة"} (${summary.length}) · ${dayCount} ${dayCount === 1 ? "يوم" : "أيام"}`
                  : `Meals In This Order (${summary.length}) · ${dayCount} ${dayCount === 1 ? "day" : "days"}`}
              </p>
              {summary.map((entry) => {
                const m = meals.find((mm) => mm.id === entry.mealId);
                if (!m) return null;
                const MealIcon = m.icon;
                return (
                  <div
                    key={`${entry.dayOffset}-${entry.mealId}`}
                    style={{
                      width: "100%", padding: "12px 16px", borderRadius: "14px",
                      backgroundColor: theme.successSubtle, border: CARD_LINE_1,
                      display: "flex", alignItems: "center", gap: "14px",
                    }}
                  >
                    <div style={{
                      width: "38px", height: "38px", borderRadius: "12px",
                      backgroundColor: theme.successSubtle,
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    }}>
                      <MealIcon size={19} color={theme.successOn} />
                    </div>
                    <div style={{ flex: 1, textAlign: isRTL ? "right" : "left" }}>
                      <p style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.bold, color: INK, lineHeight: 1.2 }}>
                        {loc(m.label)}
                      </p>
                      <p style={{ fontFamily, fontSize: "13px", fontWeight: WEIGHT.medium, color: INK_2, marginTop: "2px" }}>
                        {`${formatDayWeekday(entry.dayOffset, isRTL)} · ${locTimeRange(m.timeRange, isRTL)}`}
                      </p>
                    </div>
                    <Check size={18} color={theme.successOn} strokeWidth={3} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── RIGHT — bordered details box with patient + details ── */}
        <div style={{ padding: compact ? "16px" : "24px 28px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {/* Bordered container */}
          <div style={{
            border: CARD_LINE_1, borderRadius: "16px",
            overflow: "hidden",
            display: "flex", flexDirection: "column",
          }}>
            {/* Patient / Guest row — flush to container edges */}
            <div className="flex items-center gap-3" style={{
              padding: compact ? "12px 14px" : "14px 20px",
              backgroundColor: isGuest ? "rgba(var(--fo-secondary-rgb), 0.08)" : TEAL_15,
              ...(compact ? { flexWrap: "wrap" as const, rowGap: "8px" } : {}),
            }}>
              <div style={{ width: "38px", height: "38px", borderRadius: "50%", backgroundColor: isGuest ? SECONDARY : TEAL, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <User size={19} color="#fff" strokeWidth={2.5} />
              </div>
              <div className="flex-1 min-w-0">
                <p style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.bold, color: INK, lineHeight: 1.2 }}>
                  {isRTL ? "لـ" : "For "}{patientName}
                  {room && (
                    <span style={{ fontFamily, fontSize: "13px", fontWeight: WEIGHT.semibold, color: INK_2, marginLeft: "8px" }}>
                      · {isRTL ? "غرفة" : "Room"} {room}
                    </span>
                  )}
                </p>
                <p style={{ fontFamily, fontSize: "12px", fontWeight: WEIGHT.medium, color: INK_2, lineHeight: 1.4, marginTop: "3px" }}>
                  {isRTL ? `الحمية: ${dietLabel} · الحساسية: ${allergiesLabel}` : `Diet: ${dietLabel} · Allergies: ${allergiesLabel}`}
                </p>
              </div>
              <span style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.bold, color: isGuest ? SECONDARY_ON : TEAL_ON, whiteSpace: "nowrap", flexShrink: 0 }}>
                {isRTL ? "رقم الطلب:" : "Order ID:"} {orderRef(orderNumber)}
              </span>
            </div>

            {/* Details area */}
            <div style={{ padding: compact ? "12px 14px" : "16px 20px", display: "flex", flexDirection: "column" }}>
            {/* Delivery Time */}
            <div className="flex items-start justify-between gap-4" style={{ padding: "10px 0", ...detailRow }}>
              <div className="flex items-center gap-2.5 shrink-0">
                <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: TEAL_15, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Clock size={16} color={TEAL_ON} />
                </div>
                <span style={{ fontFamily, fontSize: "12px", fontWeight: WEIGHT.bold, color: INK_2, letterSpacing: "0.5px", textTransform: "uppercase" as const }}>
                  {isRTL ? "وقت التوصيل" : "Delivery Time"}
                </span>
              </div>
              <div className="flex-1 min-w-0 flex flex-col items-end" style={detailValue}>
                <p style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.bold, color: TEAL_ON }}>
                  {loc(meal.label)} ({locTimeRange(meal.timeRange, isRTL)})
                </p>
                <p style={{ fontFamily, fontSize: "13px", fontWeight: WEIGHT.medium, color: INK_2, marginTop: "2px" }}>
                  {deliveryDate}
                </p>
              </div>
            </div>

            <RowDivider />

            {/* Your Meal Items */}
            <div className="flex items-start justify-between gap-4" style={{ padding: "10px 0", ...detailRow }}>
              <div className="flex items-center gap-2.5 shrink-0" style={{ marginTop: "2px" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: TEAL_15, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Utensils size={16} color={TEAL_ON} />
                </div>
                <span style={{ fontFamily, fontSize: "12px", fontWeight: WEIGHT.bold, color: INK_2, letterSpacing: "0.5px", textTransform: "uppercase" as const }}>
                  {isGuest
                    ? (isRTL ? "عناصر وجبة المرافق" : "Guest's Meal Items")
                    : (isRTL ? "عناصر وجبتك" : "Your Meal Items")}
                </span>
              </div>
              <div className="flex-1 min-w-0 flex flex-col items-end" style={detailValue}>
                <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column" as const, gap: "4px", textAlign: compact ? "start" as const : "right" as const }}>
                  {selectedItems.map((name, i) => (
                    <li key={i} style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.semibold, color: INK, lineHeight: 1.4 }}>{name}</li>
                  ))}
                </ul>
              </div>
            </div>

            {includedItems.length > 0 && (
              <>
                <RowDivider />
                <div className="flex items-start justify-between gap-4" style={{ padding: "10px 0", ...detailRow }}>
                  <div className="flex items-center gap-2.5 shrink-0" style={{ marginTop: "2px" }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: `${GREEN}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Check size={16} color={GREEN} />
                    </div>
                    <span style={{ fontFamily, fontSize: "12px", fontWeight: WEIGHT.bold, color: INK_2, letterSpacing: "0.5px", textTransform: "uppercase" as const }}>
                      {isGuest
                        ? (isRTL ? "مشمول مع وجبة المرافق" : "Comes With the Guest's Meal")
                        : (isRTL ? "مشمول مع وجبتك" : "Comes With Your Meal")}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col items-end" style={detailValue}>
                    <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column" as const, gap: "4px", textAlign: compact ? "start" as const : "right" as const }}>
                      {includedItems.map((name, i) => (
                        <li key={i} style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.semibold, color: INK, lineHeight: 1.4 }}>{name}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function RowDivider() {
  const { theme } = useTheme();
  return <div style={{ height: "1px", backgroundColor: theme.borderDefault }} />;
}

function ConfirmRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3" style={{ padding: "12px 14px", borderRadius: "12px", backgroundColor: SHEET_2 }}>
      <div className="shrink-0" style={{ marginTop: "1px" }}>{icon}</div>
      <div className="flex-1 min-w-0 flex flex-col">
        <span style={{ fontFamily: "inherit", fontSize: "12px", fontWeight: WEIGHT.bold, color: INK_2, letterSpacing: "0.4px", textTransform: "uppercase", marginBottom: "4px" }}>
          {label}
        </span>
        <div className="flex flex-col">{children}</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * BOTTOM BAR
 * ═══════════════════════════════════════════════════════════════════════════ */

function BottomBar({ step, canContinue, onBack, showBack, onContinue, leftAction, secondaryAction, backLabel, continueLabel, fontFamily, isRTL, inCard }: {
  step: Step; canContinue: boolean; onBack: () => void; showBack?: boolean; onContinue: () => void;
  leftAction?: { label: string; onClick: () => void };
  secondaryAction?: { label: string; onClick: () => void };
  backLabel: string; continueLabel: string;
  fontFamily: string; isRTL: boolean; BackArrow: any; ForwardArrow: any;
  /** Rendered as the white card's footer row rather than as a bar on the
   *  dark page: adds the card's own divider above it and an opaque band. */
  inCard?: boolean;
}) {
  const ChevBack = isRTL ? ChevronRight : ChevronLeft;
  const ChevForward = isRTL ? ChevronLeft : ChevronRight;
  const continueEnabled = canContinue || step === "confirmed";
  /* Phones: shorter buttons and tighter padding; when three actions do not
     fit on one line (the confirmation) they wrap, each filling its row. */
  const { compact } = useCanvasSize();
  const h = compact ? "52px" : "60px";
  const fit: React.CSSProperties = compact ? { flex: "1 1 auto", justifyContent: "center", padding: "0 18px" } : {};
  return (
    <div
      data-fo-footer={inCard ? "card" : "page"}
      className={`fo-footer shrink-0 flex items-center justify-between relative z-10 ${compact ? "gap-[8px] px-[12px] py-[12px]" : "gap-[12px] px-[40px] py-[20px]"}`}
      style={{
        ...(inCard ? {
        /* flex: none — never absorbed by, and never scrolled with, the body */
        flex: "0 0 auto",
        /* The card's own white, so nothing can show through the band, and the
           same hairline the Stepper draws under the card's header. */
        backgroundColor: SHEET,
        borderTop: CARD_LINE_1,
        } : {}),
        ...(compact ? { flexWrap: "wrap" as const, paddingLeft: "12px", paddingRight: "12px" } : {}),
      }}
    >
      {showBack !== false ? (
        <button onClick={onBack} className="active:scale-95 transition-transform cursor-pointer"
          style={{
            height: h, padding: compact ? "0 18px" : "0 32px", borderRadius: "16px",
            backgroundColor: SHEET,
            display: "flex", alignItems: "center", gap: compact ? "6px" : "10px",
            border: `1.5px solid ${TEAL}`,
            outline: "none",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          }}>
          {backLabel === "Exit" || backLabel === "خروج" ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={TEAL_ON} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          ) : (
            <ChevBack size={22} color={TEAL_ON} strokeWidth={2.5} />
          )}
          <span style={{ fontFamily, fontSize: compact ? "18px" : "22px", fontWeight: WEIGHT.semibold, color: TEAL_ON }}>
            {backLabel}
          </span>
        </button>
      ) : leftAction ? (
        <button onClick={leftAction.onClick} className="active:scale-95 transition-transform cursor-pointer"
          style={{
            height: h, padding: "0 28px", borderRadius: "16px",
            backgroundColor: SHEET,
            display: "flex", alignItems: "center", gap: "10px",
            border: `1.5px solid ${TEAL}`,
            outline: "none",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            ...fit,
          }}>
          <span style={{ fontFamily, fontSize: compact ? "18px" : "20px", fontWeight: WEIGHT.semibold, color: TEAL_ON }}>
            {leftAction.label}
          </span>
        </button>
      ) : <div />}

      {/* Right-side cluster: optional secondary + primary */}
      <div className="flex items-center gap-3" style={compact ? { flex: "1 1 auto", justifyContent: "flex-end", flexWrap: "wrap", gap: "8px" } : undefined}>
        {secondaryAction && (
          <button onClick={secondaryAction.onClick} className="active:scale-95 transition-transform cursor-pointer"
            style={{
              height: h, padding: "0 28px", borderRadius: "16px",
              backgroundColor: SHEET,
              display: "flex", alignItems: "center", gap: "10px",
              border: `1.5px solid ${TEAL}`,
              outline: "none",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              ...fit,
            }}>
            <span style={{ fontFamily, fontSize: compact ? "18px" : "20px", fontWeight: WEIGHT.semibold, color: TEAL_ON }}>
              {secondaryAction.label}
            </span>
          </button>
        )}
        <motion.button
          onClick={continueEnabled ? onContinue : undefined}
          whileTap={continueEnabled ? { scale: 0.97 } : {}}
          style={{
            height: h, padding: compact ? "0 20px" : "0 32px", borderRadius: "16px",
            ...(compact ? { justifyContent: "center" } : {}),
            backgroundColor: continueEnabled ? TEAL : SHEET,
            display: "flex", alignItems: "center", gap: "10px",
            border: `1px solid ${continueEnabled ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.3)"}`,
            outline: "none",
            cursor: continueEnabled ? "pointer" : "not-allowed",
            boxShadow: continueEnabled ? `0 4px 16px ${TEAL_50}` : "0 2px 8px rgba(0,0,0,0.08)",
            transition: "all 0.25s",
            opacity: continueEnabled ? 1 : 0.5,
          }}>
          {(continueLabel === "Exit" || continueLabel === "خروج") && (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          )}
          <span style={{ fontFamily, fontSize: compact ? "18px" : "22px", fontWeight: WEIGHT.bold, color: continueEnabled ? "#fff" : TEAL_ON }}>
            {continueLabel}
          </span>
          {step !== "confirmed" && (
            <ChevForward size={22} color={continueEnabled ? "#fff" : TEAL} strokeWidth={2.5} />
          )}
        </motion.button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * HISTORY VIEW
 * ═══════════════════════════════════════════════════════════════════════════ */

/** Returns a short scheduled-for string for an order: e.g. "Lunch · Today" or "Breakfast · Yesterday" or "Dinner · Jun 27" */
function scheduledFor(order: any, isRTL: boolean): string {
  const d: Date = order.placedAt instanceof Date ? order.placedAt : new Date(order.placedAt);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  let dayLabel: string;
  if (d.toDateString() === today.toDateString()) dayLabel = isRTL ? "اليوم" : "Today";
  else if (d.toDateString() === yesterday.toDateString()) dayLabel = isRTL ? "أمس" : "Yesterday";
  else dayLabel = d.toLocaleDateString(isRTL ? "ar-SA" : "en-US", { weekday: "short", month: "short", day: "numeric" });
  return dayLabel;
}

function HistoryView({ activeOrders, pastOrders, fontFamily, isRTL, meals }: {
  activeOrders: any[]; pastOrders: any[]; fontFamily: string; isRTL: boolean;
  meals?: MealPeriod[];
}) {
  const [tab, setTab] = useState<"all" | "patient" | "companion">("all");
  const all = [...activeOrders, ...pastOrders];
  const patientOrders = all.filter((o) => o.orderFor !== "guest");
  const companionOrders = all.filter((o) => o.orderFor === "guest");
  const display = tab === "all" ? all : tab === "patient" ? patientOrders : companionOrders;
  const { compact } = useCanvasSize();

  const formatDate = (d: Date) => {
    const today = new Date();
    const isToday = d.toDateString() === today.toDateString();
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
    const isYesterday = d.toDateString() === yesterday.toDateString();
    let time = d.toLocaleTimeString(isRTL ? "ar-SA" : "en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    if (isRTL) {
      time = time.replace("ص", "صباحًا").replace("م", "مساءً").replace(/am/ig, "صباحًا").replace(/pm/ig, "مساءً");
    }
    if (isToday) return `${isRTL ? "اليوم" : "Today"}، ${time}`;
    if (isYesterday) return `${isRTL ? "أمس" : "Yesterday"}، ${time}`;
    return d.toLocaleDateString(isRTL ? "ar-SA" : "en-US", { month: "short", day: "numeric" }) + `، ${time}`;
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col" style={{ overflow: "hidden" }}>
      {/* Tabs row */}
      <div className={`shrink-0 flex items-center justify-between ${compact ? "px-[16px] pt-[16px] pb-[12px] flex-wrap gap-2" : "px-[30px] pt-[28px] pb-[20px]"}`}>
        <div className={`flex items-center flex-wrap ${compact ? "gap-2" : "gap-3"}`}>
          <HistoryTab active={tab === "all"} onClick={() => setTab("all")} label={isRTL ? "جميع الطلبات" : "All Orders"} count={all.length} fontFamily={fontFamily} />
          <HistoryTab active={tab === "patient"} onClick={() => setTab("patient")} label={isRTL ? "للمريض" : "Patient"} count={patientOrders.length} fontFamily={fontFamily} />
          <HistoryTab active={tab === "companion"} onClick={() => setTab("companion")} label={isRTL ? "للمرافق" : "Guest"} count={companionOrders.length} fontFamily={fontFamily} />
        </div>
        <span style={{ fontFamily, fontSize: compact ? "16px" : "22px", fontWeight: WEIGHT.semibold, color: INK_2 }}>
          {display.length} {isRTL ? (display.length > 1 ? "طلبات" : "طلب") : "Orders"}
        </span>
      </div>

      {/* List */}
      <div className={`flex-1 min-h-0 fo-scroll-strong overflow-y-auto flex flex-col ${compact ? "px-[16px] pb-[16px] gap-[12px]" : "pl-[30px] pr-[18px] pb-[24px] gap-[18px]"}`}>
        {display.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 min-h-[300px]">
            <ClipboardList size={56} color="#D1D5DB" />
            <p style={{ fontFamily, fontSize: "18px", fontWeight: WEIGHT.medium, color: INK_3 }}>
              {isRTL ? "لا توجد طلبات" : "No orders to show"}
            </p>
          </div>
        ) : (
          display.map((order) => {
            const mealId = order.mealId || order.mealType?.toLowerCase();
            const mealDef = meals?.find((m) => m.id === mealId);

            return (
              <OrderCard key={order.id} order={order} fontFamily={fontFamily} isRTL={isRTL} formatDate={formatDate}
                mealDef={mealDef} />
            );
          })
        )}
      </div>
    </div>
  );
}

function OrderCard({ order, fontFamily, isRTL, formatDate, mealDef }: {
  order: any; fontFamily: string; isRTL: boolean; formatDate: (d: Date) => string;
  mealDef?: MealPeriod;
}) {
  const loc = (v: { en: string; ar: string }) => isRTL ? v.ar : v.en;
  const [open, setOpen] = useState(false);
  const isGuest = order.orderFor === "guest";
  /* Phones: the "For Patient / Guest" tag moves under the order's details
     instead of taking a fixed 185px beside them. Portrait: the details may
     wrap, so they are spaced by a gap, not by dots that end up closing a line. */
  const { compact, portrait } = useCanvasSize();
  const forTag = (
        <div className="flex items-center justify-center gap-2 shrink-0" style={{
          width: compact ? "auto" : "185px", padding: compact ? "6px 12px" : "8px 16px", borderRadius: "10px",
          backgroundColor: isGuest ? `rgba(var(--fo-secondary-rgb),0.08)` : TEAL_BG_TINT,
          border: `1px solid ${isGuest ? `rgba(var(--fo-secondary-rgb),0.25)` : `${CARD_LINE}`}`,
        }}>
          <User size={16} color={isGuest ? SECONDARY : TEAL} />
          <span style={{ fontFamily, fontSize: compact ? "14px" : "15px", fontWeight: WEIGHT.semibold, color: isGuest ? SECONDARY_ON : TEAL_ON, whiteSpace: "nowrap" }}>
            {isGuest ? (isRTL ? "للمرافق" : "For Guest") : (isRTL ? "للمريض" : "For Patient")}
          </span>
        </div>
  );
  const ChevronIcon = open ? ChevronDown : (isRTL ? ChevronLeft : ChevronRight);
  // Resolve meal label from mealId (language-independent) rather than stored mealType string
  const MEAL_LABELS: Record<string, { en: string; ar: string }> = {
    breakfast: { en: "Breakfast", ar: "الفطور" },
    lunch: { en: "Lunch", ar: "الغداء" },
    dinner: { en: "Dinner", ar: "العشاء" },
  };
  const resolvedMealId = order.mealId || order.mealType?.toLowerCase();
  const translatedMealType = mealDef
    ? loc(mealDef.label)
    : (MEAL_LABELS[resolvedMealId] ? loc(MEAL_LABELS[resolvedMealId]) : order.mealType);

  // Resolve comesWith: use order data, or fall back to meal definition's included groups
  const comesWith = (order.comesWith && order.comesWith.length > 0)
    ? order.comesWith
    : (mealDef ? mealDef.groups.filter((g: any) => g.mode === "included").flatMap((g: any) => g.items.map((it: any) => it.name)) : []);

  return (
    <div style={{
      borderRadius: "20px", backgroundColor: SHEET, border: CARD_LINE_1,
    }}>
      {/* Header row — clickable */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center active:scale-[0.995] transition-transform"
        style={{
          padding: compact ? "14px 14px" : "20px 26px", gap: compact ? "12px" : "20px",
          ...(compact ? { alignItems: "flex-start" } : {}),
          backgroundColor: "transparent", border: "none", outline: "none", cursor: "pointer",
          textAlign: isRTL ? "right" : "left",
        }}
      >
        <div style={{ width: compact ? "44px" : "60px", height: compact ? "44px" : "60px", borderRadius: "50%", backgroundColor: isGuest ? "rgba(var(--fo-secondary-rgb,217,119,6),0.1)" : TEAL_15, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Utensils size={compact ? 22 : 28} color={isGuest ? SECONDARY : TEAL} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3" style={compact ? { flexWrap: "wrap", rowGap: "2px" } : undefined}>
            <span style={{ fontFamily, fontSize: compact ? "19px" : "22px", fontWeight: WEIGHT.bold, color: INK }}>
              {translatedMealType}
            </span>
            <span style={{ fontFamily, fontSize: "16px", fontWeight: WEIGHT.normal, color: INK_2 }}>
              {orderRef(order.orderNumber)}
            </span>
          </div>
          <div className={`flex mt-1.5 flex-wrap ${compact ? "flex-col items-start gap-1" : portrait ? "items-center gap-x-5 gap-y-1" : "items-center gap-3"}`}>
            <div className="flex items-center gap-1.5">
              <Clock size={14} color={INK_3} />
              <span style={{ fontFamily, fontSize: "14px", fontWeight: WEIGHT.medium, color: INK_2 }}>
                {isRTL ? "أُرسل" : "Placed"} {formatDate(order.placedAt)}
              </span>
            </div>
            {order.mealWindow && (
              <>
                {!portrait && <span style={{ color: INK_3 }}>·</span>}
                <div className="flex items-center gap-1.5">
                  <Utensils size={14} color={INK_3} />
                  <span style={{ fontFamily, fontSize: "14px", fontWeight: WEIGHT.medium, color: INK_2 }}>
                    {isRTL ? "التوصيل" : "Delivery"} {locTimeRange(order.mealWindow, isRTL)}
                  </span>
                </div>
                {!portrait && <span style={{ color: INK_3 }}>·</span>}
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} color={INK_3} />
                  <span style={{ fontFamily, fontSize: "14px", fontWeight: WEIGHT.medium, color: INK_2 }}>
                    {(() => {
                      // Orders span a three-day window; fall back to tomorrow
                      // only for records placed before deliveryDate existed.
                      const d = order.deliveryDate ? new Date(order.deliveryDate) : dayForOffset(1);
                      return d.toLocaleDateString(isRTL ? "ar-SA" : "en-US", { weekday: "long", day: "numeric", month: "long" });
                    })()}
                  </span>
                </div>
              </>
            )}
          </div>
          {compact && <div className="flex mt-2">{forTag}</div>}
        </div>
        {!compact && forTag}
        <div className="shrink-0 flex items-center justify-center" style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: TINT_BG }}>
          <ChevronIcon size={18} color={INK_2} />
        </div>
      </button>

      {/* Expanded details — render unconditionally so siblings get natural layout */}
      {open && (
        <div>
          <div style={{ padding: compact ? "0 14px 14px" : "0 26px 22px", borderTop: CARD_LINE_1 }}>
              <div className={`grid gap-4 ${compact ? "grid-cols-1" : "grid-cols-2"}`} style={{ paddingTop: compact ? "14px" : "18px" }}>
                {/* Your meal items — dedupe against comesWith so auto-included items never appear twice */}
                {(() => {
                  const includedSet = new Set((comesWith || []).map((it: any) => `${it.en}|${it.ar}`));
                  const mealItems = (order.items || []).filter((item: any) => !includedSet.has(`${item.name.en}|${item.name.ar}`));
                  return (
                    <DetailBlock icon={<Utensils size={18} color={TEAL_ON} />} label={isRTL ? "عناصر وجبتك" : "Your Meal Items"} count={mealItems.length} isRTL={isRTL} fontFamily={fontFamily} accentColor={TEAL} badgeBg={TEAL_15}>
                      <ul style={{ margin: 0, padding: 0, paddingLeft: "6px", listStyle: "none", display: "flex", flexDirection: "column", gap: "6px" }}>
                        {mealItems.map((item: any, i: number) => (
                          <li key={i} className="flex items-center gap-2.5">
                            <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: TEAL, flexShrink: 0 }} />
                            <span style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.semibold, color: INK }}>
                              {item.quantity > 1 ? `${item.quantity}× ` : ""}{loc(item.name)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </DetailBlock>
                  );
                })()}

                {/* Included with your meal */}
                {comesWith && comesWith.length > 0 && (
                  <DetailBlock icon={<Check size={18} color={GREEN} />} label={isRTL ? "مشمول مع وجبتك" : "Included with Your Meal"} count={comesWith.length} isRTL={isRTL} fontFamily={fontFamily} accentColor={GREEN} badgeBg={`${GREEN}20`}>
                    <ul style={{ margin: 0, padding: 0, paddingLeft: "6px", listStyle: "none", display: "flex", flexDirection: "column", gap: "6px" }}>
                      {comesWith.map((it: any, i: number) => (
                        <li key={i} className="flex items-center gap-2.5">
                          <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: GREEN, flexShrink: 0 }} />
                          <span style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.semibold, color: INK }}>
                            {loc(it)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </DetailBlock>
                )}
              </div>


            </div>
        </div>
      )}
    </div>
  );
}

function DetailBlock({ icon, label, count, isRTL, fontFamily, children, accentColor, badgeBg }: { icon: React.ReactNode; label: string; count?: number; isRTL?: boolean; fontFamily: string; children: React.ReactNode; accentColor?: string; badgeBg?: string }) {
  const badgeColor = accentColor || TEAL;
  return (
    <div style={{ padding: "14px 18px", borderRadius: "12px", backgroundColor: SHEET_2 }}>
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <span style={{ fontFamily, fontSize: "13px", fontWeight: WEIGHT.bold, color: INK_2, letterSpacing: "0.4px", textTransform: "uppercase" }}>
          {label}
        </span>
        {count !== undefined && (
          <div style={{
            marginLeft: "auto", flexShrink: 0, whiteSpace: "nowrap",
            padding: "3px 10px",
            borderRadius: "100px",
            backgroundColor: badgeBg || TEAL_15,
            display: "flex", alignItems: "center", justifyContent: "center", gap: "4px",
          }}>
            <span style={{ fontFamily, fontSize: "13px", fontWeight: WEIGHT.bold, color: badgeColor }}>
              {count} {isRTL ? "عنصر" : (count === 1 ? "Item" : "Items")}
            </span>
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

function HistoryTab({ active, onClick, label, count, fontFamily, primary }: {
  active: boolean; onClick: () => void; label: string; count: number; fontFamily: string; primary?: boolean;
}) {
  const { compact } = useCanvasSize();
  return (
    <button onClick={onClick} className={`flex items-center active:scale-95 transition-transform ${compact ? "gap-2" : "gap-3"}`}
      style={{
        padding: compact ? "8px 14px" : "13px 22px", borderRadius: "30px",
        ...(compact ? { minHeight: "44px" } : {}),
        backgroundColor: active ? TEAL : SHEET,
        border: active ? "none" : CARD_LINE_1,
        outline: "none", cursor: "pointer",
      }}>
      <span style={{ fontFamily, fontSize: compact ? "15px" : "17px", fontWeight: WEIGHT.semibold, color: active ? "#fff" : INK_2 }}>
        {label}
      </span>
      <div style={{
        minWidth: "28px", height: "28px", padding: "0 8px", borderRadius: "100px",
        backgroundColor: active ? "rgba(255,255,255,0.15)" : TINT_BG,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <span style={{ fontFamily, fontSize: "15px", fontWeight: WEIGHT.semibold, color: active ? "#fff" : "#464646" }}>
          {count}
        </span>
      </div>
    </button>
  );
}
