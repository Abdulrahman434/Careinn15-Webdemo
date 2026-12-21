/**
 * The greeting for the time of day, shown on the hospital's background photo in the Moments card when no moment is
 * due and the photo has no message of its own. The same words as the TV and the dashboard (moments/greetings).
 */
import { getPrayerTimes } from "../utils/prayerUtils";
import type { Tri } from "./momentsFeed";

type Greeting = { title: Tri; subtitle: Tri };
const GREETINGS = {
  morning: { title: { en: "Good morning, {patientName}", ar: "صباح الخير {patientName}", ur: "صبح بخیر {patientName}" }, subtitle: { en: "Wishing you a full recovery", ar: "طهور إن شاء الله", ur: "آپ کی مکمل صحت یابی کی دعا ہے" } },
  day: { title: { en: "Have a good day, {patientName}", ar: "طاب يومك {patientName}", ur: "آپ کا دن اچھا گزرے {patientName}" }, subtitle: { en: "We pray for your good health", ar: "نسأل الله لكم تمام الصحة والعافية", ur: "ہم آپ کی اچھی صحت کے لیے دعاگو ہیں" } },
  evening: { title: { en: "Good evening, {patientName}", ar: "مساء الخير {patientName}", ur: "شام بخیر {patientName}" }, subtitle: { en: "Wishing you good health", ar: "أجر وعافية", ur: "آپ کی اچھی صحت کی دعا ہے" } },
  late: { title: { en: "Good night, {patientName}", ar: "ليلة سعيدة {patientName}", ur: "شب بخیر {patientName}" }, subtitle: { en: "Sleep well", ar: "تصبحون على خير", ur: "سکون سے سوئیں" } },
  night: { title: { en: "Sleep well, {patientName}", ar: "نومًا هنيئًا {patientName}", ur: "سکون سے سوئیں {patientName}" }, subtitle: { en: "We're here if you need us", ar: "تصبحون على خير", ur: "ضرورت ہو تو ہم یہاں ہیں" } },
} satisfies Record<string, Greeting>;

const at = (d: Date) => d.getHours() * 60 + d.getMinutes();

/** Morning from Fajr, day from noon, evening from Maghrib, late from 10 PM, night from midnight to Fajr. */
export function greetingNow(now: Date, city: string | undefined): Greeting {
  const p = getPrayerTimes(now, city);
  const m = at(now);
  return GREETINGS[m < at(p.fajr) ? "night" : m < 720 ? "morning" : m < at(p.maghrib) ? "day" : m < 1320 ? "evening" : "late"];
}

/** The words in this language, filled in; empty when nothing is written in it. */
export function fillWords(text: string | undefined, vars: Record<string, string>): string {
  const s = (text ?? "").replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "").replace(/\s{2,}/g, " ").replace(/\s+([،,.!؟?])/g, "$1").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
