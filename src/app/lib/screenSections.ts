/**
 * Which sections this screen shows. Each is switched in the dashboard, on the page that owns it, and arrives with the
 * site's moments (`settings.sections_hidden`). The list holds only what is OFF, by device type; this screen is "bedside":
 *   { "meal-ordering": ["bedside"], "careme.about.mrn": ["bedside", "tv"] }
 * A key hides everything under it. Nothing received = everything is shown.
 */
import { useCallback, useEffect, useRef } from "react";
import { getMomentsFeed, useMomentsFeed } from "./momentsFeed";

/** live-tv | patient-services | meal-ordering | about-hospital | education | feedback | careme[.category[.detail]] */
export type Shown = (key: string) => boolean;

export function isShown(key: string, hidden = getMomentsFeed()?.settings?.sections_hidden): boolean {
  const parts = key.split(".");
  return !parts.some((_, i) => hidden?.[parts.slice(0, i + 1).join(".")]?.includes("bedside"));
}

export function useShown(): Shown {
  const hidden = useMomentsFeed()?.settings?.sections_hidden;
  return useCallback((key: string) => isShown(key, hidden ?? {}), [hidden]);
}

/** For a section's own page: closes it when the section is switched off, whichever way it was opened. */
export function useCloseWhenHidden(key: string, onClose: () => void): void {
  const off = !useShown()(key);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => { if (off) close.current(); }, [off]);
}

/** CareMe card → the details on it, as they are named in the dashboard's CareMe section. */
const CAREME_DETAILS: Record<string, string[]> = {
  profile: ["about.name", "about.mrn", "about.age", "about.dob", "about.gender", "about.insurance", "about.room", "about.contact"],
  overview: ["team.doctor", "team.nurse", "details.diet", "details.fall", "details.alerts", "details.allergies"],
  preferences: ["preferences.goal", "preferences.choices", "preferences.partner", "preferences.questions"],
  plan: ["plan.admitted", "plan.steps"],
  observations: ["vitals.bp", "vitals.hr", "vitals.temp", "vitals.spo2", "vitals.resp", "vitals.pain"],
  tests: ["tests.labs", "tests.imaging", "tests.procedures"],
  discharge: ["discharge.date", "discharge.steps"],
};

/** A CareMe card goes once none of its details is shown. */
export const careMeCardShown = (card: string, shown: Shown): boolean =>
  CAREME_DETAILS[card].some((d) => shown(`careme.${d}`));

/** False once CareMe is switched off, or everything in it is. */
export const careMeShown = (shown: Shown): boolean => Object.keys(CAREME_DETAILS).some((c) => careMeCardShown(c, shown));

/** Whether a moment's button may open this service (the keys above, plus call, weather … which cannot be switched off). */
export const serviceShown = (key: string): boolean => (key === "careme" ? careMeShown(isShown) : isShown(key));
