/**
 * Patient Services from the dashboard (CareSuite Manager), and this bed's requests, live.
 *
 * A tablet registered to a site gets the services its hospital made in the dashboard and sends real requests. The list
 * is the bed's: what was asked on the TV of the same bed shows here too, and every status staff set. A tablet that is
 * not registered, or whose site has no services on the server, stays on the demo (`live` is false).
 *
 * Server: supabase/sql/service_requests.sql in the dashboard repo. It asks again when the site's channel says this bed
 * changed (lib/tabletLink), when the patient changes, when Patient Services opens, and once a minute meanwhile.
 * Never sent to a screen: the patient's name, MRN or note. The notes typed here are kept on this tablet only.
 */
import { useEffect, useSyncExternalStore } from "react";
import { deviceSerial, getLinkedSite, getSiteKey, REQUESTS_EVENT, rpc } from "./tabletLink";

const URL_ = import.meta.env.VITE_POC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_POC_SUPABASE_ANON_KEY as string | undefined;
const CACHE = "careinn-services";
const NOTES = "careinn-service-notes";

export interface ServiceItem {
  id: string; name_en: string; name_ar: string; image: string; icon: string; icon_svg: string;
  type: "Amenity" | "Service"; priority: string; groups: string[]; platforms: string[];
}
export interface ServiceCategory {
  id: string; name_en: string; name_ar: string; subheading_en: string; subheading_ar: string; tone: "primary" | "alert";
  card_style: "image" | "icon"; allow_multiple: boolean; icon: string; icon_svg: string; items: ServiceItem[];
}
export interface ServiceMenu { categories: ServiceCategory[]; workflow: { id: string; status: string; status_ar: string }[] }
export interface ServiceRequest {
  id: string; items: { id: string; name_en: string; name_ar: string; category_id: string }[]; source: "bedside" | "tv";
  status: string; step: number; steps: number; created_at: string; status_at: string;
}
interface Answer { site: string; ref: string; menu_at: string | null; requests: ServiceRequest[] }
interface State { live: boolean; menu: ServiceMenu | null; requests: ServiceRequest[]; notes: Record<string, string> }

const read = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } };

/** The services last read, so a tablet that starts without a connection still shows its own. */
let menuOf = read<{ site: string; at: string; menu: ServiceMenu } | null>(CACHE, null);
const OFF: State = { live: false, menu: null, requests: [], notes: {} };
const linked = () => !!getSiteKey() && menuOf?.site === getLinkedSite();
let state: State = linked() ? { live: true, menu: menuOf!.menu, requests: [], notes: read(NOTES, {}) } : OFF;
let ref = "";
const listeners = new Set<() => void>();
const set = (s: State) => { state = s; listeners.forEach((l) => l()); };

let patient: { mrn: string | null; room: string; bed: string } = { mrn: null, room: "", bed: "" };
/** What the hospital system says about this bed. "" = the bed is empty: the last patient's requests leave the screen.
 *  Until it has answered the MRN stays null (not known), and the server goes by the room and bed. */
export function setServicePatient(mrn: string, room = "", bed = "") {
  const next = { mrn: mrn.trim(), room, bed };
  if (JSON.stringify(next) === JSON.stringify(patient)) return;
  patient = next;
  void refresh();
}

const args = () => ({ p_key: getSiteKey(), p_serial: deviceSerial(), p_mrn: patient.mrn, p_room: patient.room || null, p_bed: patient.bed || null });

let asked = 0, shown = 0;
/** Runs a call and shows its answer, unless a later call has already answered. */
async function ask(fn: string, extra: Record<string, unknown> = {}) {
  const n = ++asked, site = getLinkedSite();
  const a = await rpc<Answer>(fn, { ...args(), ...extra });
  if (a.site === site && a.menu_at && (menuOf?.site !== site || menuOf.at !== a.menu_at)) {
    try {
      const r = await fetch(`${URL_}/rest/v1/services_published?site=eq.${encodeURIComponent(site)}&select=menu`, { headers: { apikey: KEY!, Authorization: `Bearer ${KEY}` } });
      const menu = r.ok ? (await r.json())[0]?.menu as ServiceMenu | undefined : undefined;
      if (menu) { menuOf = { site, at: a.menu_at, menu }; write(CACHE, menuOf); }
    } catch { /* lost the connection: the services read before stay, and are asked again next time */ }
    if (!linked()) return;
  }
  if (n < shown || a.site !== getLinkedSite()) return;
  shown = n;
  if (!a.menu_at) { off(); return; }
  ref = a.ref;
  // Notes of requests that are gone (another patient) go too.
  const kept = Object.entries(read<Record<string, string>>(NOTES, {})).filter(([id]) => id === extra.p_id || a.requests.some((q) => q.id === id));
  const notes = Object.fromEntries(kept);
  write(NOTES, notes);
  set({ live: true, menu: menuOf!.menu, requests: a.requests, notes });
}
function off() {
  menuOf = null; ref = "";
  localStorage.removeItem(CACHE); localStorage.removeItem(NOTES);
  if (state.live) set(OFF);
}

let busy = false, again = false;
async function refresh() {
  if (!getSiteKey() || !getLinkedSite()) { if (state.live) off(); return; }
  if (busy) { again = true; return; }
  busy = true;
  try { await ask("service_requests_list"); }
  catch (e) {
    // Not a registered tablet any more, or a server without service requests: back to the demo. Anything else is a lost connection.
    if (/not registered|unknown tablet key|could not find the function/i.test(String((e as Error)?.message))) off();
  } finally {
    busy = false;
    if (again) { again = false; void refresh(); }
  }
}

/** An id for a request, made here so that sending again after a lost answer never makes a second one. */
function newRequestId(): string {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
  return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? "-" : "") + x.toString(16).padStart(2, "0")).join("");
}

let last: { what: string; id: string; at: number } | null = null;
/**
 * Sends one request. Throws when it did not reach the server; the same thing sent again soon after keeps its id.
 * `note` is for staff, `own` the same in the patient's words.
 */
export async function sendServiceRequest(items: string[], note: string, own: string): Promise<void> {
  const what = JSON.stringify([items, note, patient]);
  if (last?.what !== what || Date.now() - last.at > 5 * 60_000) last = { what, id: newRequestId(), at: Date.now() };
  const { id } = last;
  if (own) write(NOTES, { ...read<Record<string, string>>(NOTES, {}), [id]: own });
  try { await ask("service_request_create", { p_id: id, p_items: items, p_source: "bedside", p_note: note }); last = null; }
  catch (e) { void refresh(); throw e; }
}

let started = false;
/** Start at app start, with the tablet link. */
export function startServiceRequests() {
  if (started || !URL_ || !KEY) return;
  started = true;
  window.addEventListener("careinn-site-linked", () => void refresh());
  window.addEventListener(REQUESTS_EVENT, (e) => {
    const p = (e as CustomEvent<{ ref?: string; menu?: boolean } | undefined>).detail;
    if (!p || p.menu || !ref || p.ref === ref) void refresh();
  });
  window.addEventListener("online", () => void refresh());
  window.setInterval(() => void refresh(), 5 * 60_000);
  void refresh();
}

/** Keeps the list fresh while the screen is open. */
export function useServiceRequests(): State {
  useEffect(() => {
    void refresh();
    const t = window.setInterval(() => void refresh(), 60_000);
    return () => clearInterval(t);
  }, []);
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state);
}
