import { useState, useRef, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { ChevronLeft, ChevronRight, Eye, EyeOff, Globe } from "lucide-react";
import { translateWithLocale, type Locale } from "./i18n";

/* ═══════════════════════════════════════════════════════════════════════════
 * PASSWORD GATE — the login screen, rendered before ThemeProvider mounts
 *
 * Two layouts, chosen by whether this device is linked to a hospital:
 *
 *   HospitalGate — a hospital listed in GATE_BRANDS (Burjeel and Fakeeh today)
 *                  gets its own building under its own shade, with the form on
 *                  the inline-start side.
 *   CareInnGate  — no hospital linked: a fresh kiosk, a wipe, or a brand with
 *                  no wallpaper of its own. CareInn's split screen — form on
 *                  one side, corridor photograph on the other.
 *
 * Neither can call useTheme()/useLocale(): the gate stands above ThemeProvider.
 * Brand colours are therefore literals here rather than theme tokens, and the
 * locale is read straight out of localStorage under the key ThemeContext uses.
 * ═══════════════════════════════════════════════════════════════════════════ */

import fakeehLoginBg from "../../assets/bg/login-background-fakeeh.webp";
import burjeelLoginBg from "../../assets/bg/wp-2.jpg";
import burjeelGateLogo from "../../assets/logos/burjeel-logo.png";
import fakeehGateLogo from "../../assets/logos/fakeeh-logo-light.webp";
import careinnWallpaper from "../../assets/bg/wallpaper.webp";
import careinnLogo from "../../assets/logos/careinn-logo-lockup.webp";
import { useReloadHold } from "../lib/reloadSafety";
import { AttractPanel } from "./attract/AttractPanel";

/* ── CareInn brand, plus the neutrals both gates share ── */
const CARD_INK = "#1F2937";   // type inside a white card, on any brand
const NAVY = "#16274D";       // headings and primary text
const BLUE = "#4EBEE3";       // Sign in button and accents
const BLUE_ON = NAVY;         // type on BLUE — 6.9:1; white would be 2.1:1
const PAGE = "#EEF3F8";       // the ground the rounded split card sits on
const FIELD_BG = "#F4F7FA";
const LINE = "#E2E8F0";       // subtle gray borders
const MUTED = "#5B6B84";      // readable secondary text
const DANGER = "#DC2626";

/* ── Hospital gate palettes ──
 * One layout, one palette per hospital. The gate stands above ThemeProvider so
 * it cannot read theme.*; these are the gate's own copy of each brand.
 *   shadeDeep/shadeMid  the wash laid over the photograph, as "r,g,b" so the
 *                       gradient can vary its own alpha across the width.
 *   primary/onPrimary   the heading ink and the filled action on the card.
 * Burjeel's primary mirrors BURJEEL_CORE in ThemeContext (#871C55). Fakeeh
 * keeps the navy it shipped with rather than its config teal. */
type GateBrand = {
  wallpaper: string;
  /** Drawn at the head of the white card, so the card is the hospital's own. */
  logo: string;
  shadeDeep: string;
  shadeMid: string;
  primary: string;
  onPrimary: string;
  font: string;
  /** The hospital's Arabic face, the one the demo itself sets — a Latin font
      has no Arabic glyphs, so without this the gate falls back to whatever
      the WebView happens to ship. */
  fontAr: string;
};

/* The last signed-in hospital is remembered in localStorage, which is enough to
   pick a brand without the theme. null means no hospital is linked to this
   device — the CareInn screen answers for that case. */
const GATE_BRANDS: Record<string, GateBrand> = {
  burjeel: {
    wallpaper: burjeelLoginBg,
    logo: burjeelGateLogo,
    shadeDeep: "58, 10, 36",
    shadeMid: "135, 28, 85",
    primary: "#871C55",
    onPrimary: "#FFFFFF",
    font: "'Montserrat', sans-serif",
    fontAr: "'Almarai', sans-serif",
  },
  dsfh: {
    wallpaper: fakeehLoginBg,
    logo: fakeehGateLogo,
    shadeDeep: "11, 22, 45",
    shadeMid: "27, 47, 91",
    primary: "#1B2F5B",
    onPrimary: "#FFFFFF",
    font: "'Mulish', sans-serif",
    fontAr: "'Almarai', sans-serif",
  },
};

/* The reel's scenes are chosen per hospital, and the gate has no ThemeProvider
   to ask. Same source the wallpaper uses, for the same reason. */
function activeHospitalId(): string {
  try {
    return localStorage.getItem("active-hospital-id") || "careinn";
  } catch {
    return "careinn";
  }
}

function gateBrand(): GateBrand | null {
  try {
    return GATE_BRANDS[localStorage.getItem("active-hospital-id") || ""] ?? null;
  } catch {
    return null;
  }
}

/* ═══════════════════ LOCALE ═══════════════════
 * Same storage key ThemeContext reads, so a language picked at the gate is the
 * one the app comes up in. A plain toggle rather than a menu: the gate offers
 * English and Arabic only, and the label names the one a tap away. Urdu is
 * still a locale inside the app — it is just not offered here. A device left
 * on Urdu reads as Arabic for the purpose of the toggle, so the button always
 * has somewhere to go. */
const LOCALE_KEY = "active-locale";
/* The pill shows the code of the language it switches to, not that language's
   own name: two Latin letters keep the control one width in every locale. */
const LOCALE_CODE: Record<Locale, string> = { en: "EN", ar: "AR", ur: "UR" };

function readLocale(): Locale {
  try {
    const v = localStorage.getItem(LOCALE_KEY);
    return v === "ar" || v === "ur" ? v : "en";
  } catch {
    return "en";
  }
}

function useGateLocale() {
  const [locale, setLocale] = useState<Locale>(readLocale);

  // Urdu is not in the toggle, so it counts as "not English" and hands the
  // button English to offer.
  const nextLocale: Locale = locale === "en" ? "ar" : "en";

  const cycleLocale = useCallback(() => {
    setLocale((current) => {
      const next: Locale = current === "en" ? "ar" : "en";
      try {
        localStorage.setItem(LOCALE_KEY, next);
      } catch {
        /* private mode — the gate still switches, the app just won't remember */
      }
      return next;
    });
  }, []);

  const isRTL = locale === "ar" || locale === "ur";

  /* translateWithLocale has no argument interpolation; createT (which does) is
     not exported, and only the footer year needs it. */
  const t = useCallback(
    (key: string, ...args: (string | number)[]) => {
      let str = translateWithLocale(key, locale);
      args.forEach((arg, i) => {
        str = str.replace("{" + i + "}", String(arg));
      });
      return str;
    },
    [locale]
  );

  return {
    locale,
    nextLocale,
    cycleLocale,
    isRTL,
    dir: (isRTL ? "rtl" : "ltr") as "rtl" | "ltr",
    fontFamily: isRTL ? "'Almarai', sans-serif" : "'Mulish', 'Inter', sans-serif",
    t,
  };
}

/* ═══════════════════ KEYBOARD-AWARE VIEWPORT ═══════════════════
 * window.visualViewport reports the region actually visible to the user, and it
 * does so under BOTH Android soft-input modes:
 *   adjustResize — layout viewport shrinks too; height shrinks, offsetTop 0.
 *   adjustPan    — layout viewport is unchanged, so only the visual viewport
 *                  shrinks, and offsetTop moves as the window pans.
 * Driving the content area from it therefore keeps the field and both buttons
 * on screen without depending on how the native kiosk is configured.
 * Falls back to window.innerWidth / 100% when the API is missing (pre-Chrome-61
 * WebViews), which still gets the responsive split right. */
function useVisibleViewport() {
  const [viewport, setViewport] = useState<{ height: number; offsetTop: number } | null>(null);
  const [width, setWidth] = useState(() =>
    typeof window === "undefined" ? 1920 : window.innerWidth
  );

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      // Coalesce the resize+scroll bursts Android emits while the keyboard animates.
      frame = requestAnimationFrame(() =>
        setViewport({ height: vv.height, offsetTop: vv.offsetTop })
      );
    };

    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      cancelAnimationFrame(frame);
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  const visibleH = viewport?.height ?? null;

  return {
    viewport,
    visibleH,
    width,
    /* The roomy spacing needs ~432px of card plus breathing room. Below that
       both layouts switch to a tighter rhythm rather than pushing controls off
       screen — which is what an open soft keyboard leaves behind. */
    compact: visibleH !== null && visibleH < 560,
    /* Below this the wallpaper is dropped and the form takes the screen. */
    narrow: width < 900,
  };
}

/* ═══════════════════ SHARED FORM STATE ═══════════════════
 * Both layouts submit the same way: the same login(), the same guest entry, the
 * same shake-and-clear on a bad code. Only the chrome around them differs. */
function useLoginForm() {
  const { login, loginAsGuest } = useAuth();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  /* The attract reel stands down the moment the patient reaches for the form,
     and stays down until they have been still for a while — nothing should be
     moving beside the field while someone is typing a number off a wristband.
     Driven by pointerdown and keydown, never by focus: the gate focuses this
     field itself 500ms after mount, and that is the kiosk, not a patient. */
  const [interacting, setInteracting] = useState(false);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const markInteraction = useCallback(() => {
    setInteracting(true);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setInteracting(false), 20000);
  }, []);

  useEffect(
    () => () => {
      if (idleTimer.current) clearTimeout(idleTimer.current);
    },
    []
  );

  // A request already sent, whose answer would be thrown away by a reload.
  useReloadHold(submitting, "sign-in", "sign-in in progress");

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 500);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      // login() can reach the network for an MRN lookup, so the second submit
      // of a double-tap has to be dropped rather than queued behind the first.
      if (!password.trim() || submitting) return;

      setSubmitting(true);
      let valid = false;
      try {
        valid = await login(password);
      } finally {
        setSubmitting(false);
      }

      if (!valid) {
        setError(true);
        setShaking(true);
        setTimeout(() => setShaking(false), 600);
        setTimeout(() => setError(false), 3000);
      } else {
        setSuccess(true);
      }
    },
    [password, submitting, login]
  );

  const handleGuest = useCallback(() => {
    loginAsGuest();
    setSuccess(true);
  }, [loginAsGuest]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setPassword(e.target.value);
      if (error) setError(false);
    },
    [error]
  );

  /* Backing out of the field: nothing half-typed is carried into the next try. */
  const reset = useCallback(() => {
    setPassword("");
    setError(false);
    setShowPassword(false);
  }, []);

  return {
    password,
    showPassword,
    setShowPassword,
    error,
    shaking,
    submitting,
    success,
    isFocused,
    setIsFocused,
    inputRef,
    interacting,
    markInteraction,
    handleSubmit,
    handleGuest,
    handleChange,
    reset,
  };
}

export function PasswordGate() {
  const brand = gateBrand();
  return brand ? <HospitalGate brand={brand} /> : <CareInnGate />;
}

/* ═══════════════════════════════════════════════════════════════════════════
 * CAREINN GATE — no hospital linked
 * Split screen: form on the inline-start side, photograph on the other. Both
 * sides live inside one rounded card inset from a pale ground, so nothing is
 * laid over the photograph and it keeps its own brightness.
 * ═══════════════════════════════════════════════════════════════════════════ */
function CareInnGate() {
  const f = useLoginForm();
  const { locale, nextLocale, cycleLocale, dir, fontFamily, t } = useGateLocale();
  const { viewport, visibleH, compact, narrow } = useVisibleViewport();
  /* Read once: a device does not change hospital while the gate is on screen. */
  const [hospitalId] = useState(activeHospitalId);

  // The inset and its matching corner radius collapse once vertical space is
  // tight (an open keyboard), buying the gutter back for the controls.
  const gutter = compact ? 0 : 16;
  const control = compact ? 48 : 56;

  const fieldBorder = f.error ? DANGER : f.isFocused ? BLUE : LINE;

  return (
    <div
      dir={dir}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: PAGE,
        fontFamily,
        overflow: "hidden",
        opacity: f.success ? 0 : 1,
        transition: "opacity 0.5s ease",
      }}
    >
      <div
        style={{
          position: "absolute",
          // Pinned to the band the user can actually see rather than the full
          // (possibly keyboard-occluded) viewport.
          top: viewport ? `${viewport.offsetTop + gutter}px` : `${gutter}px`,
          left: `${gutter}px`,
          right: `${gutter}px`,
          height:
            visibleH !== null
              ? `${visibleH - gutter * 2}px`
              : `calc(100% - ${gutter * 2}px)`,
          display: "flex",
          // `row` follows dir, so RTL mirrors the split without row-reverse.
          flexDirection: "row",
          background: "#FFFFFF",
          borderRadius: gutter ? "24px" : "0px",
          overflow: "hidden",
          boxShadow: gutter ? "0 1px 4px rgba(22, 39, 77, 0.07)" : "none",
        }}
      >
        {/* ─── FORM SIDE ─── */}
        <div
          onPointerDown={f.markInteraction}
          onKeyDown={f.markInteraction}
          style={{
            flex: narrow ? "1 1 100%" : "0 0 42%",
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            padding: compact ? "20px 28px" : "clamp(28px, 3.4vw, 56px)",
            overflowY: "auto",
          }}
        >
          {/* Logo + language switch */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
              flexShrink: 0,
            }}
          >
            <img
              src={careinnLogo}
              alt="CareInn"
              style={{ height: compact ? "26px" : "36px", width: "auto", display: "block" }}
            />
            <button
              type="button"
              className="gate-focusable"
              onClick={cycleLocale}
              lang={nextLocale}
              aria-label={t("gate.language")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "none",
                border: "none",
                padding: "8px",
                margin: "-8px",
                borderRadius: "8px",
                cursor: "pointer",
                color: NAVY,
                fontFamily: "'Mulish', 'Inter', sans-serif",
                fontSize: "15px",
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              <Globe size={19} strokeWidth={1.8} />
              <span>{LOCALE_CODE[nextLocale]}</span>
            </button>
          </div>

          {/* Form block — optically centred in whatever height is left over */}
          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: compact ? "18px 0" : "28px 0",
            }}
          >
            <div
              style={{
                width: "100%",
                maxWidth: "420px",
                // Hugs the inline-start edge, level with the logo above it.
                marginInlineEnd: "auto",
                animation: f.shaking
                  ? "gateShake 0.5s ease-in-out"
                  : "gateFadeUp 0.5s ease-out both",
              }}
            >
              <h1
                style={{
                  color: NAVY,
                  fontSize: compact ? "32px" : "clamp(32px, 2.6vw, 50px)",
                  fontWeight: 800,
                  letterSpacing: "-0.5px",
                  lineHeight: 1.1,
                  margin: 0,
                }}
              >
                {t("gate.welcome")}
              </h1>

              <p
                style={{
                  color: MUTED,
                  fontSize: compact ? "15px" : "clamp(15px, 1vw, 18px)",
                  fontWeight: 500,
                  lineHeight: 1.5,
                  margin: "10px 0 0",
                }}
              >
                {t("gate.subtitle")}
              </p>

              <form onSubmit={f.handleSubmit} style={{ marginTop: compact ? "22px" : "38px" }}>
                <label
                  htmlFor="gate-access-code"
                  style={{
                    display: "block",
                    color: NAVY,
                    fontSize: "15px",
                    fontWeight: 700,
                    marginBottom: "10px",
                  }}
                >
                  {t("gate.fieldLabel")}
                </label>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    height: `${control}px`,
                    background: f.error ? "#FEF2F2" : FIELD_BG,
                    border: `1.5px solid ${fieldBorder}`,
                    borderRadius: "12px",
                    transition:
                      "border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease",
                    boxShadow: f.error
                      ? `0 0 0 3px ${DANGER}26`
                      : f.isFocused
                      ? `0 0 0 3px ${BLUE}40`
                      : "none",
                  }}
                >
                  <input
                    id="gate-access-code"
                    ref={f.inputRef}
                    className="gate-password-input"
                    type={f.showPassword ? "text" : "password"}
                    value={f.password}
                    onChange={f.handleChange}
                    onFocus={() => f.setIsFocused(true)}
                    onBlur={() => f.setIsFocused(false)}
                    placeholder={t("gate.placeholder")}
                    autoComplete="off"
                    aria-invalid={f.error}
                    aria-describedby={f.error ? "gate-access-error" : undefined}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      height: "100%",
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      color: NAVY,
                      fontSize: "16px",
                      fontWeight: 500,
                      fontFamily: "inherit",
                      paddingInlineStart: "18px",
                      paddingInlineEnd: "4px",
                      // Only track the masked dots — tracking the placeholder
                      // too would crowd it.
                      letterSpacing: f.password && !f.showPassword ? "2px" : "0px",
                    }}
                  />
                  {/* Single visibility toggle — EyeOff = hidden, Eye = visible */}
                  <button
                    type="button"
                    className="gate-focusable"
                    onClick={() => f.setShowPassword(!f.showPassword)}
                    aria-label={f.showPassword ? t("gate.hideCode") : t("gate.showCode")}
                    aria-pressed={f.showPassword}
                    title={f.showPassword ? t("gate.hideCode") : t("gate.showCode")}
                    style={{
                      flexShrink: 0,
                      width: "46px",
                      height: "46px",
                      marginInlineEnd: "5px",
                      padding: 0,
                      background: "none",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: MUTED,
                    }}
                  >
                    {f.showPassword ? <Eye size={19} /> : <EyeOff size={19} />}
                  </button>
                </div>

                {/* Always-reserved slot, so the buttons below never shift when
                    an error appears. */}
                <div style={{ minHeight: "22px", paddingTop: "6px" }}>
                  {f.error && (
                    <p
                      id="gate-access-error"
                      role="alert"
                      style={{
                        color: DANGER,
                        fontSize: "13px",
                        fontWeight: 600,
                        margin: 0,
                        animation: "gateFadeIn 0.3s ease",
                      }}
                    >
                      {t("gate.error")}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="gate-focusable"
                  disabled={f.submitting}
                  style={{
                    width: "100%",
                    height: `${control}px`,
                    marginTop: compact ? "6px" : "10px",
                    border: "none",
                    borderRadius: "12px",
                    background: BLUE,
                    color: BLUE_ON,
                    fontSize: "17px",
                    fontWeight: 800,
                    fontFamily: "inherit",
                    letterSpacing: "0.2px",
                    cursor: f.submitting ? "progress" : "pointer",
                    opacity: f.submitting ? 0.65 : 1,
                    transition: "opacity 0.2s ease, filter 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!f.submitting) e.currentTarget.style.filter = "brightness(1.06)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.filter = "none";
                  }}
                >
                  {f.submitting ? t("gate.signingIn") : t("gate.signIn")}
                </button>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "14px",
                    margin: compact ? "14px 0" : "20px 0",
                  }}
                >
                  <span style={{ flex: 1, height: "1px", background: LINE }} />
                  <span style={{ color: MUTED, fontSize: "14px", fontWeight: 500 }}>
                    {t("gate.or")}
                  </span>
                  <span style={{ flex: 1, height: "1px", background: LINE }} />
                </div>

                <button
                  type="button"
                  className="gate-focusable"
                  onClick={f.handleGuest}
                  style={{
                    width: "100%",
                    height: `${control}px`,
                    background: "transparent",
                    border: `1.5px solid ${LINE}`,
                    borderRadius: "12px",
                    color: NAVY,
                    fontSize: "17px",
                    fontWeight: 700,
                    fontFamily: "inherit",
                    cursor: "pointer",
                    transition: "background 0.2s ease, border-color 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = FIELD_BG;
                    e.currentTarget.style.borderColor = "#CBD5E1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.borderColor = LINE;
                  }}
                >
                  {t("lock.guest.button")}
                </button>
              </form>
            </div>
          </div>

          <div
            style={{
              flexShrink: 0,
              color: MUTED,
              fontSize: "13px",
              fontWeight: 500,
              opacity: compact ? 0 : 0.85,
              transition: "opacity 0.2s ease",
            }}
          >
            {t("gate.footer", new Date().getFullYear())}
          </div>
        </div>

        {/* ─── ATTRACT SIDE ───
            Was a still photograph. This screen is on all day showing the login
            page, so it is in practice the hospital's poster in every room — and
            it now teaches the two things a patient has to know before anything
            else works: that the screen comes to them, and that the number is on
            their wristband.

            Dropped in `narrow` as the photograph always was. In `compact` —
            an open soft keyboard — the reel gives way to the still photograph
            rather than the column disappearing: nothing should be moving beside
            the field while someone is typing, but emptying 58% of the card to
            bare white at that exact moment is worse than either. */}
        {!narrow && (
          <div style={{ flex: "1 1 58%", minWidth: 0 }}>
            {compact ? (
              <img
                src={careinnWallpaper}
                alt=""
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center",
                  display: "block",
                }}
              />
            ) : (
              <AttractPanel
                hospitalId={hospitalId}
                paused={f.interacting || f.submitting}
                t={t}
                locale={locale}
                dir={dir}
                groundSrc={careinnWallpaper}
              />
            )}
          </div>
        )}
      </div>

      <GateStyles />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
 * HOSPITAL GATE — a hospital that ships its own photograph
 * The brand's own building, washed in the brand's own shade: dense behind the
 * card so it sits on colour, clearing across the far side so the building stays
 * visible. The wash flips with the writing direction, because the card sits on
 * the inline-start edge. One layout for every hospital; only GATE_BRANDS moves.
 *
 * The card opens on the choice, not on a field: Patient Login and Guest Login,
 * same size and weight. The MRN field is only drawn once Patient Login is
 * tapped, so a guest is never asked to read past a number they do not have.
 * ═══════════════════════════════════════════════════════════════════════════ */
function HospitalGate({ brand }: { brand: GateBrand }) {
  const f = useLoginForm();
  const { nextLocale, cycleLocale, isRTL, dir, t } = useGateLocale();
  const { viewport, visibleH, width, compact, narrow } = useVisibleViewport();

  /* Drawn only after Patient Login is tapped; until then that button reveals
     the field rather than submitting it. */
  const [askingMrn, setAskingMrn] = useState(false);

  /* The wash stays dense across the card and clears over the building. The card
     takes a larger share of the width on a portrait bedside panel than on the
     1920 kiosk, so the dense stops move out to follow it. */
  const stops = (visibleH ?? 0) > width ? [34, 58, 78, 94] : [20, 42, 64, 86];

  /* Below the narrow breakpoint the photograph has no room to read beside the
     card, so the wash goes flat and the card takes the screen. */
  const shade = narrow
    ? `linear-gradient(180deg, rgba(${brand.shadeDeep}, 0.94) 0%, rgba(${brand.shadeMid}, 0.94) 100%)`
    : `linear-gradient(${isRTL ? 270 : 90}deg, rgba(${brand.shadeDeep}, 0.97) 0%, rgba(${
        brand.shadeDeep
      }, 0.93) ${stops[0]}%, rgba(${brand.shadeMid}, 0.72) ${stops[1]}%, rgba(${
        brand.shadeMid
      }, 0.30) ${stops[2]}%, rgba(${brand.shadeMid}, 0.04) ${stops[3]}%, rgba(${
        brand.shadeMid
      }, 0) 100%)`;

  const control = compact ? 48 : 54;

  const revealMrn = () => {
    setAskingMrn(true);
    setTimeout(() => f.inputRef.current?.focus(), 60);
  };

  const backToChoice = () => {
    setAskingMrn(false);
    f.reset();
  };

  /* Back points the way the reader came from. */
  const BackIcon = isRTL ? ChevronRight : ChevronLeft;

  return (
    <div
      dir={dir}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        overflow: "hidden",
        fontFamily: isRTL ? brand.fontAr : brand.font,
        transition: "opacity 0.5s ease",
        opacity: f.success ? 0 : 1,
        background: `rgb(${brand.shadeDeep})`,
      }}
    >
      <img
        src={brand.wallpaper}
        alt=""
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center",
        }}
      />
      <div style={{ position: "absolute", inset: 0, background: shade }} />

      <button
        type="button"
        className="gate-focusable"
        onClick={cycleLocale}
        aria-label={t("gate.language")}
        style={{
          position: "absolute",
          insetInlineStart: narrow ? "24px" : "calc(24px + clamp(48px, 8vw, 150px))",
          top: "34px",
          zIndex: 4,
          display: "flex",
          alignItems: "center",
          gap: "8px",
          height: "44px",
          padding: "0 18px",
          borderRadius: "999px",
          border: "1px solid rgba(255, 255, 255, 0.34)",
          background: "rgba(255, 255, 255, 0.12)",
          color: "#FFFFFF",
          fontFamily: "inherit",
          fontSize: "15px",
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        <Globe size={17} />
        {LOCALE_CODE[nextLocale]}
      </button>

      {/* Driven by the visible viewport so an open soft keyboard never pushes
          the two actions off screen. */}
      <div
        style={{
          position: "absolute",
          top: viewport ? `${viewport.offsetTop}px` : 0,
          left: 0,
          right: 0,
          zIndex: 3,
          height: visibleH !== null ? `${visibleH}px` : "100%",
          display: "flex",
          justifyContent: narrow ? "center" : "flex-start",
          padding:
            visibleH !== null
              ? `${Math.round(visibleH * (compact ? 0.03 : 0.05))}px 24px ${Math.round(
                  visibleH * (compact ? 0.04 : 0.075)
                )}px`
              : "5vh 24px 7.5vh",
          overflowY: "auto",
        }}
      >
        <div
          style={{
            width: "440px",
            maxWidth: "100%",
            flexShrink: 0,
            margin: "auto",
            marginInlineStart: narrow ? "auto" : "clamp(48px, 8vw, 150px)",
            background: "#FFFFFF",
            borderRadius: "32px",
            textAlign: "center",
            padding: compact ? "28px 30px" : "40px 38px",
            boxShadow: "0 28px 70px rgba(16, 4, 12, 0.38), 0 2px 8px rgba(16, 4, 12, 0.16)",
            animation: f.shaking ? "gateShake 0.5s ease-in-out" : "gateFadeUp 0.6s ease-out both",
          }}
        >
          <img
            src={brand.logo}
            alt=""
            style={{
              display: "block",
              height: compact ? "74px" : "96px",
              width: "auto",
              maxWidth: "60%",
              marginInline: "auto",
              objectFit: "contain",
              marginBottom: compact ? "18px" : "24px",
            }}
          />

          <h1
            style={{
              color: brand.primary,
              fontSize: compact ? "28px" : "34px",
              fontWeight: 700,
              margin: 0,
              letterSpacing: "-0.6px",
            }}
          >
            {askingMrn ? t("gate.patientLogin") : t("gate.welcome")}
          </h1>

          {/* Collapses with the choice it belongs to: once the field is open the
              label above it already names what to type, and saying it twice more
              is the kind of repetition a patient reads as noise. */}
          <div
            className="gate-reveal"
            aria-hidden={askingMrn}
            style={{ maxHeight: askingMrn ? "0px" : "90px", opacity: askingMrn ? 0 : 1 }}
          >
            <p
              style={{
                color: MUTED,
                fontSize: "16px",
                fontWeight: 400,
                lineHeight: 1.45,
                margin: compact ? "8px 0 20px" : "10px 0 28px",
              }}
            >
              {t("gate.chooseAccess")}
            </p>
          </div>

          <form onSubmit={f.handleSubmit}>
            {/* Collapsed rather than unmounted, so the card grows into the field
                instead of jumping. The side padding keeps the focus ring clear
                of the clip. */}
            <div
              className="gate-reveal"
              aria-hidden={!askingMrn}
              style={{
                maxHeight: askingMrn ? "190px" : "0px",
                opacity: askingMrn ? 1 : 0,
                marginTop: askingMrn ? (compact ? "14px" : "20px") : "0px",
              }}
            >
              <label
                htmlFor="gate-mrn"
                style={{
                  display: "block",
                  color: MUTED,
                  fontSize: "16px",
                  fontWeight: 400,
                  lineHeight: 1.45,
                  marginBottom: compact ? "10px" : "14px",
                }}
              >
                {t("gate.subtitle")}
              </label>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: `${control}px`,
                  border: `1.5px solid ${
                    f.error ? DANGER : f.isFocused ? brand.primary : LINE
                  }`,
                  borderRadius: "999px",
                  background: f.error ? "#FEF2F2" : FIELD_BG,
                  transition: "border-color 0.3s ease, box-shadow 0.3s ease",
                  boxShadow: f.isFocused ? `0 0 0 3px ${brand.primary}33` : "none",
                }}
              >
                <input
                  id="gate-mrn"
                  ref={f.inputRef}
                  className="gate-password-input"
                  type={f.showPassword ? "text" : "password"}
                  value={f.password}
                  onChange={f.handleChange}
                  onFocus={() => f.setIsFocused(true)}
                  onBlur={() => f.setIsFocused(false)}
                  autoComplete="off"
                  /* An MRN is digits, so the kiosk opens a number pad rather
                     than the full QWERTY. Still a text field: access codes
                     with letters keep working from a hardware keyboard. */
                  inputMode="numeric"
                  tabIndex={askingMrn ? 0 : -1}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    color: CARD_INK,
                    fontSize: "16px",
                    fontWeight: 500,
                    height: "100%",
                    padding: "0 4px",
                    textAlign: "center",
                    /* Balances the eye button on the other end, so the number
                       sits in the middle of the field and not beside it. */
                    paddingInlineStart: "49px",
                    fontFamily: "inherit",
                    letterSpacing: f.password && !f.showPassword ? "2px" : "0px",
                  }}
                />
                <button
                  type="button"
                  className="gate-focusable"
                  onClick={() => f.setShowPassword(!f.showPassword)}
                  aria-label={f.showPassword ? t("gate.hideCode") : t("gate.showCode")}
                  aria-pressed={f.showPassword}
                  tabIndex={askingMrn ? 0 : -1}
                  style={{
                    flexShrink: 0,
                    width: "44px",
                    height: "44px",
                    marginInlineEnd: "5px",
                    padding: 0,
                    border: "none",
                    borderRadius: "999px",
                    background: "none",
                    color: MUTED,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {f.showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>

              {/* Always reserved inside the revealed block, so the buttons do
                  not jump when an error lands. */}
              <div style={{ minHeight: "24px", paddingTop: "6px" }}>
                {f.error && (
                  <p
                    role="alert"
                    style={{
                      color: DANGER,
                      fontSize: "13px",
                      fontWeight: 500,
                      margin: 0,
                      animation: "gateFadeIn 0.3s ease",
                    }}
                  >
                    {t("gate.error")}
                  </p>
                )}
              </div>
            </div>

            {/* The choice, stated as who is signing in. Before the field is
                asked for, the filled button opens it rather than submitting. */}
            <button
              type={askingMrn ? "submit" : "button"}
              className="gate-focusable gate-press"
              disabled={f.submitting}
              onClick={askingMrn ? undefined : revealMrn}
              style={{
                width: "100%",
                height: `${control}px`,
                marginTop: askingMrn ? "4px" : "0px",
                border: "none",
                borderRadius: "999px",
                background: brand.primary,
                color: brand.onPrimary,
                fontFamily: "inherit",
                fontSize: "16px",
                fontWeight: 700,
                letterSpacing: "0.02em",
                cursor: f.submitting ? "progress" : "pointer",
                opacity: f.submitting ? 0.65 : 1,
                transition: "margin-top 0.35s ease",
              }}
            >
              {f.submitting
                ? t("gate.signingIn")
                : askingMrn
                  ? t("gate.signIn")
                  : t("gate.patientLogin")}
            </button>

            {/* A hairline between the two ways in, so the outlined button reads
                as a separate choice and not as a second step of the first. */}
            <div
              aria-hidden
              style={{
                height: "1px",
                background: LINE,
                margin: compact ? "14px 0" : "18px 0",
              }}
            />

            {/* One slot, two jobs: the other way in while there is still a choice,
                the way back out once the patient has committed to signing in. */}
            {askingMrn ? (
              <button
                type="button"
                className="gate-focusable gate-press"
                onClick={backToChoice}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  width: "100%",
                  height: `${control}px`,
                  borderRadius: "999px",
                  border: `1.5px solid ${LINE}`,
                  background: "transparent",
                  color: MUTED,
                  fontFamily: "inherit",
                  fontSize: "16px",
                  fontWeight: 700,
                  letterSpacing: "0.02em",
                  cursor: "pointer",
                }}
              >
                <BackIcon size={18} />
                {t("gate.back")}
              </button>
            ) : (
              <button
                type="button"
                className="gate-focusable gate-press"
                onClick={f.handleGuest}
                style={{
                  width: "100%",
                  height: `${control}px`,
                  borderRadius: "999px",
                  border: `1.5px solid ${brand.primary}`,
                  background: "transparent",
                  color: brand.primary,
                  fontFamily: "inherit",
                  fontSize: "16px",
                  fontWeight: 700,
                  letterSpacing: "0.02em",
                  cursor: "pointer",
                }}
              >
                {t("gate.guestLogin")}
              </button>
            )}
          </form>
        </div>
      </div>

      {/* Anchored to the bottom of the VISIBLE band, and dropped in compact mode
          so it can never crowd the card when space is tight. */}
      <div
        style={{
          position: "absolute",
          top:
            viewport && visibleH !== null ? `${viewport.offsetTop + visibleH - 33}px` : undefined,
          bottom: viewport && visibleH !== null ? undefined : "20px",
          left: 0,
          right: 0,
          textAlign: "center",
          color: "rgba(255, 255, 255, 0.55)",
          fontSize: "13px",
          zIndex: 3,
          pointerEvents: "none",
          opacity: compact ? 0 : 1,
          transition: "opacity 0.2s ease",
        }}
      >
        {t("gate.footer", new Date().getFullYear())}
      </div>

      <GateStyles />
    </div>
  );
}

function GateStyles() {
  return (
    <style>{`
      /* Suppress Edge/Chromium's native password reveal + clear buttons —
         we render our own single eye toggle, and the built-ins duplicate it. */
      .gate-password-input::-ms-reveal,
      .gate-password-input::-ms-clear {
        display: none;
      }

      /* The MRN field is collapsed until Patient Login asks for it. Side
         padding (pulled back by the negative margin) keeps the field's focus
         ring clear of the clip once it is open. */
      .gate-reveal {
        overflow: hidden;
        padding: 0 6px;
        margin: 0 -6px;
        transition: max-height 0.35s ease, opacity 0.28s ease;
      }

      /* Tap feedback, not hover: the kiosk has no pointer. */
      .gate-press:active {
        transform: scale(0.97);
      }

      /* Keyboard focus stays visible on every control; pointer focus draws no
         ring, so touch use is unchanged. */
      .gate-focusable:focus-visible,
      .gate-password-input:focus-visible {
        outline: 3px solid rgba(78, 190, 227, 0.65);
        outline-offset: 2px;
      }

      @keyframes gateFadeUp {
        from { opacity: 0; transform: translateY(24px); }
        to   { opacity: 1; transform: translateY(0); }
      }

      @keyframes gateShake {
        0%, 100% { transform: translateX(0); }
        15% { transform: translateX(-8px); }
        30% { transform: translateX(6px); }
        45% { transform: translateX(-5px); }
        60% { transform: translateX(3px); }
        75% { transform: translateX(-2px); }
      }

      @keyframes gateFadeIn {
        from { opacity: 0; transform: translateY(-4px); }
        to   { opacity: 1; transform: translateY(0); }
      }
    `}</style>
  );
}
