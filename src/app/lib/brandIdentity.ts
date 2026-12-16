/**
 * The hospital's own name, logos, background and fonts, from the dashboard's Identity
 * Settings (published with the Moments feed as settings.identity). Only fields the
 * hospital set itself arrive; the rest stays as the built-in preset.
 *
 * Only the CareInn brand follows it for now. Tablets of other hospitals read the CareInn
 * feed too while they are samples, so the check is on the brand this screen shows.
 */
import type { HospitalCoreConfig } from "../components/ThemeContext";

export interface FeedFont { name: string; files?: { url: string; weight: string; style: "normal" | "italic" }[] }
export interface FeedIdentity {
  name?: string; name_ar?: string;
  logo?: string; logo_dark?: string; background?: string;
  font_en?: FeedFont; font_ar?: FeedFont;
}

const loaded = new Set<string>();
/** Loads a hospital font once: its own files, else Google Fonts. Until it arrives, and offline, the preset's font shows. */
function loadFont(f: FeedFont): void {
  const key = `${f.name}|${f.files?.map((x) => x.url).join("|") ?? ""}`;
  if (loaded.has(key)) return;
  loaded.add(key);
  if (f.files?.length) {
    for (const x of f.files) {
      const face = new FontFace(f.name, `url("${x.url}")`, { weight: x.weight, style: x.style, display: "swap" });
      document.fonts.add(face);
      face.load().catch(() => { document.fonts.delete(face); loaded.delete(key); });
    }
    return;
  }
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.name)}:wght@300;400;500;600;700;800&display=swap`;
  link.onerror = () => { link.remove(); loaded.delete(key); };
  document.head.appendChild(link);
}

export function loadIdentityFonts(id: FeedIdentity | undefined): void {
  if (id?.font_en) loadFont(id.font_en);
  if (id?.font_ar) loadFont(id.font_ar);
}

export const followsIdentity = (configId: string): boolean => configId === "careinn";

const stack = (f: FeedFont | undefined, preset: string) => (f ? `"${f.name.replace(/["\\]/g, "")}", ${preset}` : preset);

/** The preset with the hospital's own choices over it. */
export function withIdentity(core: HospitalCoreConfig, id: FeedIdentity | undefined, arabic: boolean): HospitalCoreConfig {
  if (!id) return core;
  return {
    ...core,
    hospitalName: (arabic && id.name_ar) || id.name || core.hospitalName,
    logoUrl: id.logo || core.logoUrl,
    logoUrlDark: id.logo_dark || core.logoUrlDark,
    ...(id.background ? { heroImageUrl: id.background, heroImageUrls: undefined } : {}),
    fontFamily: stack(id.font_en, core.fontFamily),
    fontFamilyAr: stack(id.font_ar, core.fontFamilyAr),
  };
}
