/**
 * Visitor log (proof of concept) — records one row per browser session in the Supabase
 * "visits" table so the admin portal can count visitors and see where they come from.
 *
 * Location comes from the visitor's public IP via ipwho.is (free, no key, HTTPS):
 * country, city and network/ISP. Rows are insert-only for the public key; the admin portal
 * reads only totals (visit_summary), and full rows are visible in the Supabase dashboard.
 *
 * Off unless VITE_POC_SUPABASE_URL / VITE_POC_SUPABASE_ANON_KEY are set, and never on localhost.
 * Note: storing visitor IPs is personal data — publish a short privacy notice on the site.
 */
import { isAndroidApp } from "../utils/androidBridge";

const URL_ = import.meta.env.VITE_POC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_POC_SUPABASE_ANON_KEY as string | undefined;
const SESSION_KEY = "careinn-visit-logged";

export async function logVisit(): Promise<void> {
  if (!URL_ || !KEY) return;
  if (/^(localhost|127\.|\[::1\]|192\.168\.|10\.)/.test(location.hostname) && !new URLSearchParams(location.search).has("visit-test")) return;
  if (sessionStorage.getItem(SESSION_KEY)) return;
  sessionStorage.setItem(SESSION_KEY, "1");

  let geo: { ip?: string; country?: string; city?: string; connection?: { org?: string; isp?: string } } = {};
  try {
    const r = await fetch("https://ipwho.is/?fields=ip,country,city,connection", { cache: "no-store" });
    if (r.ok) geo = await r.json();
  } catch { /* location optional */ }

  const session = crypto.randomUUID?.() ?? String(Math.random()).slice(2);
  try {
    await fetch(`${URL_}/rest/v1/visits`, {
      method: "POST",
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({
        session, source: isAndroidApp() ? "apk" : "web", path: location.pathname, referrer: document.referrer || null,
        ua: navigator.userAgent, lang: navigator.language, tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        screen: `${screen.width}x${screen.height}`, ip: geo.ip ?? null, country: geo.country ?? null, city: geo.city ?? null,
        org: geo.connection?.org || geo.connection?.isp || null,
      }),
    });
  } catch { /* never break the app for analytics */ }
}
