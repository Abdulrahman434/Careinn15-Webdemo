import type React from "react";
import { useState, useEffect, useRef } from "react";
import { fetchPatientForDevice } from "../lib/hospitalApi";
import { isAndroidApp, getDeviceInfo } from "../utils/androidBridge";
import { useTheme, WEIGHT, SHADOW, TEXT_STYLE, SPACE, LEADING } from "./ThemeContext";
import { useLocale } from "./i18n";
import { useRipple } from "./useRipple";
import { HelpCircle, LogOut, User } from "lucide-react";
import { AutoCarousel } from "./AutoCarousel";
import { useNurseStore } from "./NurseDataStore";
import { ConfirmDialog } from "./ConfirmDialog";
import { DialogFrame, DialogTitleBar, DialogActions, DialogButton } from "./dialogKit";
import { useGuestMode } from "../lib/guestMode";
import { useAuth } from "./AuthContext";
import svgPaths from "../../imports/svg-ca68x68c4i";
import { getSavedHeroImage, isSlideshowEnabled } from "../lib/backgroundPrefs";
import { usePatientInfo } from "../lib/usePatientInfo";
import { clearAllDataAndReload } from "../lib/clearAllData";

function AboutUsIcon({ color }: { color?: string }) {
  const { theme } = useTheme();
  const iconColor = color || theme.primary;
  return (
    <div className="relative shrink-0 size-[20px]">
      <svg className="block size-full" fill="none" viewBox="0 0 20 20">
        <g clipPath="url(#clip_about_greeting)">
          <path d={svgPaths.p14d24500} stroke={iconColor} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d="M10 13.3333V10" stroke={iconColor} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
          <path d="M10 6.66667H10.0083" stroke={iconColor} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
        </g>
        <defs>
          <clipPath id="clip_about_greeting">
            <rect fill="white" height="20" width="20" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

/* Cleaning brush for Clear My Data — the "clean up" mark cleaners use
   (Material's cleaning_services, the CCleaner-style brush) instead of a
   trash can, which reads as deleting something of the patient's.
   Lucide "brush-cleaning" (ISC), inlined: it is newer than the
   lucide-react version this project pins. */
export function BrushCleaningIcon({ size = 20, style }: { size?: number; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, ...style }} aria-hidden>
      <path d="m16 22-1-4" />
      <path d="M19 14a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v1a1 1 0 0 0 1 1" />
      <path d="M19 14H5l-1.973 6.767A1 1 0 0 0 4 22h16a1 1 0 0 0 .973-1.233z" />
      <path d="m8 22 1-4" />
    </svg>
  );
}

export function PatientGreeting({
  onOpenAboutUs, 
  onOpenTour, 
  onOpenReel,
  fillImage,
  showAboutUs = true,
  onImageTap,
  guest = false,
}: { 
  onOpenAboutUs?: () => void; 
  onOpenTour?: () => void; 
  /** The pre-login welcome reel, replayed. When wired, the ? asks which the
   *  patient wants; when it is not, the ? opens the tour as it always did. */
  onOpenReel?: () => void; 
  fillImage?: boolean;
  showAboutUs?: boolean;
  /** Guest session ("Continue as Guest"): the same card, welcoming a guest —
   *  no name or patient details, no Log out, and Patient Login in place of
   *  Clear My Data. */
  guest?: boolean;
  onImageTap?: (url: string, images: string[], index: number, origin?: { x: number; y: number }) => void;
}) {
  /* Two very different things live behind the ?: the short reel that plays on
     the login screen, and the eleven-step tour. Asking is shorter than
     guessing wrong. */
  const [showHelpChoice, setShowHelpChoice] = useState(false);
  /* Where the photo sits on the canvas, as percentages — the gallery grows
     out of that spot, so the first tap teaches that the photo opens. */
  const photoRef = useRef<HTMLDivElement>(null);
  const photoOrigin = () => {
    const el = photoRef.current;
    const canvas = document.getElementById("careinn-canvas");
    if (!el || !canvas) return undefined;
    const r = el.getBoundingClientRect();
    const c = canvas.getBoundingClientRect();
    return {
      x: ((r.left + r.width / 2 - c.left) / c.width) * 100,
      y: ((r.top + r.height / 2 - c.top) / c.height) * 100,
    };
  };
  const [showSignOutAppsConfirm, setShowSignOutAppsConfirm] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { theme, activeConfigId } = useTheme();
  const { t, isRTL, fontFamily } = useLocale();
  const rippleElements = useRipple(theme.primarySubtle).rippleElements;
  const { isGuest } = useGuestMode();
  const { logout } = useAuth();
  // Read below by the name tap, which opens the care team. The import was
  // here and the hook was never called, so tapping the patient's own name
  // threw rather than showing who is looking after them.
  const nurseStore = useNurseStore();

  const {
    patient: p,
    displayName,
    displayMrn,
    displayRoom,
    displayBed,
    displayAdmit,
  } = usePatientInfo();

  // Hero image fallback chain:
  // 1. User-saved image from Backgrounds preferences
  // 2. theme.heroImageUrls (hardcoded per hospital brand)
  const [heroImages, setHeroImages] = useState<string[]>(() => {
    const saved = getSavedHeroImage();
    if (saved && !isSlideshowEnabled()) return [saved];
    return theme.heroImageUrls ?? [];
  });

  // Follow the hospital's photos when the brand changes (e.g. after login).
  const themeHeroKey = (theme.heroImageUrls ?? []).join("|");
  useEffect(() => {
    const saved = getSavedHeroImage();
    setHeroImages(saved && !isSlideshowEnabled() ? [saved] : theme.heroImageUrls ?? []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeHeroKey]);

  useEffect(() => {
    const onHeroChange = (e: Event) => {
      const url = (e as CustomEvent<string | null>).detail;
      if (url) setHeroImages([url]);
      else setHeroImages(theme.heroImageUrls ?? []);
    };
    const onSlideshowChange = (e: Event) => {
      const enabled = (e as CustomEvent<boolean>).detail;
      if (enabled) setHeroImages(theme.heroImageUrls ?? []);
    };
    window.addEventListener("hero-image-changed",  onHeroChange);
    window.addEventListener("slideshow-changed",    onSlideshowChange);
    return () => {
      window.removeEventListener("hero-image-changed",  onHeroChange);
      window.removeEventListener("slideshow-changed",    onSlideshowChange);
    };
  }, [theme.heroImageUrls]);

  /* `danger` marks the way out of the session: it wears the error colour
     here as it does in Settings and in its own confirm dialog. */
  const cardActions: { key: string; icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean }[] = [];
  if (showAboutUs) {
    cardActions.push({
      key: "about",
      icon: <AboutUsIcon color={theme.primaryOn} />,
      label: t("general.aboutUs"),
      onClick: () => onOpenAboutUs?.(),
    });
  }
  cardActions.push({
    key: "help",
    icon: <HelpCircle size={20} strokeWidth={2} />,
    label: t("greeting.action.help"),
    onClick: () => {
      if (onOpenReel) setShowHelpChoice(true);
      else onOpenTour?.();
    },
  });
  if (guest) {
    cardActions.push({
      key: "login",
      icon: <User size={20} strokeWidth={2} />,
      label: t("guest.home.patientLogin"),
      onClick: () => logout(),
    });
  } else {
    cardActions.push({
      key: "clear",
      icon: <BrushCleaningIcon size={20} />,
      label: t("greeting.action.clearData"),
      onClick: () => setShowSignOutAppsConfirm(true),
    });
    if (!isGuest) {
      cardActions.push({
        key: "signout",
        icon: <LogOut size={20} strokeWidth={2} style={{ transform: isRTL ? "scaleX(-1)" : undefined }} />,
        label: t("greeting.action.signOut"),
        onClick: () => setShowLogoutConfirm(true),
        danger: true,
      });
    }
  }

  return (
    <div
      className={`relative overflow-hidden w-full flex flex-col ${fillImage ? "flex-1 min-h-0" : "shrink-0"}`}
      style={{
        textAlign: isRTL ? "right" : "left",
        backgroundColor: theme.engagementSurface,
        backgroundImage: theme.engagementCardGradient,
        borderRadius: theme.radiusCard,
        boxShadow: SHADOW.md,
        border: theme.engagementCardBorder,
      }}
    >
      {rippleElements}

      {/* Hospital photo — full bleed across the top of the card; the card's
          own overflow-hidden rounds its top corners. It takes the card's
          spare height and gives way first (down to 96) so the text and the
          action row below keep their size. */}
      <div
        ref={photoRef}
        className={`overflow-hidden ${fillImage ? "flex-1 min-h-[96px]" : "shrink-0"} ${
          onImageTap ? "cursor-pointer active:scale-[0.99] transition-all duration-200" : ""
        }`}
        style={{
          height: fillImage ? undefined : SPACE[12],
          position: "relative",
        }}
      >
        <AutoCarousel
          images={heroImages}
          objectPosition={theme.welcomeImagePosition || theme.heroCropPosition || "50% 15%"}
          objectFit="cover"
          intervalSeconds={theme.slideshowInterval}
          onImageClick={onImageTap ? (url, i) => onImageTap(url, heroImages, i, photoOrigin()) : undefined}
          showDots={!!onImageTap}
          drift
        />
      </div>

      {/* Who the screen belongs to */}
      <div className="shrink-0" style={{ padding: `${theme.cardPadding} ${theme.cardPadding} ${SPACE[3]} ${theme.cardPadding}` }}>
        <p
          style={{
            fontFamily: fontFamily,
            ...TEXT_STYLE.subtitle,
            fontWeight: WEIGHT.medium,
            color: theme.textMuted,
          }}
        >
          {t("general.hello")}
        </p>
        {!isGuest && !guest && (
          <p
            className="cursor-pointer active:scale-[0.98] transition-transform"
            style={{
              fontFamily: fontFamily,
              ...TEXT_STYLE.display,
              /* One line always — a long name ends in "…" rather than wrap.
                 The clip that makes the "…" also cut Arabic descenders (ح, ع)
                 at display leading, so Arabic/Urdu get room below the line. */
              ...(isRTL && { lineHeight: LEADING.normal, letterSpacing: 0 }),
              fontWeight: WEIGHT.extrabold,
              color: theme.textHeading,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
            onClick={() => {
              const careTeam = nurseStore.careTeam.filter(m => m.visible);
              const staffList = careTeam.map(m => ({
                name: t(m.nameKey),
                role: t(m.roleKey),
                img: m.img,
              }));
              (window as any).__demoRtlsToast?.(staffList.length ? staffList : undefined);
            }}
          >
            {displayName}
          </p>
        )}
        {guest && (
          <p
            style={{
              fontFamily: fontFamily,
              ...TEXT_STYLE.display,
              ...(isRTL && { lineHeight: LEADING.normal, letterSpacing: 0 }),
              fontWeight: WEIGHT.extrabold,
              color: theme.textHeading,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {t("guest.home.welcome")}
          </p>
        )}
        {/* Guest: one chip saying which mode the screen is in, where the
            patient's Room / MRN / Bed would be. */}
        {guest && (
          <div className="flex items-center flex-wrap gap-2" style={{ paddingTop: SPACE[2] }}>
            <div
              className="flex items-center px-3 py-1.5"
              style={{ backgroundColor: theme.primarySubtle, borderRadius: theme.radiusFull }}
            >
              <span style={{ fontFamily: fontFamily, ...TEXT_STYLE.pill, color: theme.primaryOn }}>
                {t("guest.home.modeBadge")}
              </span>
            </div>
          </div>
        )}
        {/* Badges: [Room] [MRN] [Bed]. Burjeel shows no Bed chip: its room
            and bed codes (BUHDR506 / BUHDS506) are too long for three chips
            on one row, and Burjeel asked for one row. */}
        {!isGuest && !guest && (
          <div className="flex items-center flex-wrap gap-2" style={{ paddingTop: SPACE[2] }}>
            <div
              className="flex items-center px-3 py-1.5 cursor-pointer active:scale-95 transition-transform"
              style={{ backgroundColor: theme.primarySubtle, borderRadius: theme.radiusFull }}
              onClick={() => (window as any).__demoMealToast?.()}
            >
              <span
                style={{
                  fontFamily: fontFamily,
                  ...TEXT_STYLE.pill,
                  color: theme.primaryOn,
                }}
              >
                {t("greeting.room", displayRoom)}
              </span>
            </div>
            <div
              className="flex items-center px-3 py-1.5 cursor-pointer active:scale-95 transition-transform"
              style={{ backgroundColor: theme.primarySubtle, borderRadius: theme.radiusFull }}
              onClick={() => (window as any).__demoHkToast?.()}
            >
              <span
                style={{
                  fontFamily: fontFamily,
                  ...TEXT_STYLE.pill,
                  color: theme.primaryOn,
                }}
              >
                {t("greeting.mrn")} {displayMrn}
              </span>
            </div>
            {displayBed && activeConfigId !== "burjeel" && (
              <div
                className="flex items-center px-3 py-1.5"
                style={{
                  backgroundColor: theme.primarySubtle,
                  borderRadius: theme.radiusFull,
                }}
              >
                <span style={{
                  fontFamily,
                  ...TEXT_STYLE.pill,
                  color: theme.primaryOn,
                }}>
                  {t("greeting.bed")} {displayBed}
                </span>
              </div>
            )}

          </div>
        )}
      </div>

      {/* Everything the card can do, as one row under a hairline: About Us,
          Help, and the two ways out. Built from a list so a hidden About Us
          or a guest session drops a column instead of giving this card its
          own arrangement. */}
      <div className="shrink-0" style={{ height: "1px", backgroundColor: theme.borderSubtle }} />
      <div
        className="flex items-start shrink-0"
        style={{ padding: `${SPACE[2]} ${SPACE[1]}` }}
        dir={isRTL ? "rtl" : "ltr"}
      >
        {cardActions.map((a) => (
          <button
            key={a.key}
            data-nav="true"
            className="flex-1 min-w-0 flex flex-col items-center cursor-pointer active:scale-[0.94] active:bg-[var(--greeting-action-press)] transition-[transform,background-color] duration-150"
            style={{
              ["--greeting-action-press" as string]: a.danger ? theme.errorSubtle : theme.primarySubtle,
              gap: SPACE[1],
              paddingTop: SPACE[1],
              paddingBottom: SPACE[1],
              backgroundColor: "transparent",
              border: "none",
              outline: "none",
              borderRadius: theme.radiusMd,
              color: a.danger ? theme.errorOn : theme.primaryOn,
            }}
            onClick={(e) => {
              e.stopPropagation();
              a.onClick();
            }}
            aria-label={a.label}
          >
            {a.icon}
            <span
              className="w-full text-center"
              style={{
                fontFamily: fontFamily,
                ...TEXT_STYLE.caption,
                color: a.danger ? theme.errorOn : theme.textBody,
              }}
            >
              {a.label}
            </span>
          </button>
        ))}
      </div>

      <ConfirmDialog
        visible={showSignOutAppsConfirm}
        title={t("clearData.confirm.title")}
        message={t("settings.clearData.clearMyData.desc")}
        points={["apps", "history", "passwords", "locks", "pin", "language", "login"].map((k) => t(`clearData.point.${k}`))}
        confirmLabel={t("settings.clearData.btn.clearMyData")}
        variant="danger"
        icon={<BrushCleaningIcon size={20} />}
        onConfirm={() => {
          setShowSignOutAppsConfirm(false);
          /* As the popup says: the screen is reset for the next patient and
             goes back to the login screen. */
          clearAllDataAndReload();
        }}
        onCancel={() => setShowSignOutAppsConfirm(false)}
      />

      <ConfirmDialog
        visible={showLogoutConfirm}
        title={t("general.logout")}
        message={t("logout.confirm")}
        confirmLabel={t("general.logout")}
        variant="danger"
        icon={LogOut}
        onConfirm={() => {
          setShowLogoutConfirm(false);
          logout();
        }}
        onCancel={() => setShowLogoutConfirm(false)}
      />

      {/* ─── What the ? offers ───
          Two items, in the order a patient is likely to want them: the short
          reel they may have watched while signing in, then the full tour. */}
      {showHelpChoice && (
        <DialogFrame size="small" position="fixed" zIndex={90} onClose={() => setShowHelpChoice(false)}>
          <DialogTitleBar
            title={t("attract.rewatch.title")}
            icon={HelpCircle}
            onClose={() => setShowHelpChoice(false)}
          />
          <DialogActions>
            <DialogButton
              label={t("attract.rewatch.reel")}
              onClick={() => {
                setShowHelpChoice(false);
                onOpenReel?.();
              }}
            />
            <DialogButton
              label={t("attract.rewatch.tour")}
              kind="outline"
              onClick={() => {
                setShowHelpChoice(false);
                onOpenTour?.();
              }}
            />
          </DialogActions>
        </DialogFrame>
      )}
    </div>
  );
}
