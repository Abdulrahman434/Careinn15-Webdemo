import { useState } from "react";
import { ApiImage } from "./ApiImage";
import { useTheme, TYPE_SCALE, WEIGHT, SHADOW, TEXT_STYLE, SPACE, LEADING } from "./ThemeContext";
import { SERVICES_GRID } from "./homeLayout";
import { useCoversHome } from "../lib/coversHome";
import { useLocale, translateWithLocale } from "./i18n";
import { recordLaunch } from "../lib/continueActivity";
import { useCanvasSize } from "../lib/canvasSize";
import { useRipple } from "./useRipple";
import svgPaths from "../../imports/svg-ca68x68c4i";
import { type LucideIcon, BookMarked, Stethoscope, BookOpenText, MessageSquareMore, Utensils, LayoutGrid, X, MonitorPlay, GraduationCap, ChevronRight, ChevronLeft, Tv } from "lucide-react";
import roomControlIcon from "@/assets/screens/room-control-2-alpha.webp";
import mirrorIcon from "@/assets/0ab7565691ddb8401a21da44af1864e8f4058536.webp";
import mirrorGlyph from "@/assets/screens/mirror-alpha.webp";
import podcastIcon from "@/assets/5513479d879a8c3fcdd1f6832dd30ce350c81789.webp";
import caremedicalicon from "@/assets/caremedicalicon.webp";
import dallahPodcastIcon from "@/assets/dallah-podcast.webp";
import patientPortalIcon from "@/assets/patient-portal.webp";
import burjeelLogo from "@/assets/c8626cd3ed1ce90e9b3bab4a5f97a7315203f204.webp";
import careinnAdminPortalIcon from "@/assets/careinn-admin-icon.webp";
import whatsappIcon from "@/assets/7583d2073e01dcd488456b25bc53248baf8547e8.webp";
import teamsIcon from "@/assets/1ac7892907f2161179b2b2d788a241b1b3d30e2c.webp";
import zoomIcon from "@/assets/12632c3f9bb8c4baff556d00098b0a9ee6fcca9e.webp";
import meetIcon from "@/assets/9203106d98b7787c9ddb7620fde397d13b7d3929.webp";
import youtubeIcon from "@/assets/910e8eb5a121f2bbb217c5d1ed740eeb1ce01ca5.webp";
import translatorIcon from "@/assets/0ffb58a0f7bbdbc1f2367e04b7accc575718f6d4.webp";
import { Lock } from "lucide-react";
import { followsIdentity } from "../lib/brandIdentity";
import { useLockedApps } from "../lib/lockedApps";
import { useShown } from "../lib/screenSections";
import { useLongPress } from "../lib/useLongPress";
import { AppLockMenu } from "./AppLockMenu";
import { LockBadge } from "./LockBadge";
import { GuestLoginPrompt } from "./GuestHome";
import { useGuestMode } from "../lib/guestMode";
import { hasSeenAppLockTutorial } from "../lib/appLockTutorialStore";
import { AppLockTutorialOverlay, TargetTileInfo } from "./AppLockTutorialOverlay";
import { AppLockSetupModal } from "./AppLockSetupModal";

export interface SectionVisibility {
  show_iptv: boolean;
  show_care_plan: boolean;
  show_about_us: boolean;
  show_prayer_times: boolean;
  show_food_menu: boolean;
  show_resources: boolean;
  show_care_team: boolean;
}

const DEFAULT_VISIBILITY: SectionVisibility = {
  show_iptv: true,
  show_care_plan: true,
  show_about_us: true,
  show_prayer_times: true,
  show_food_menu: true,
  show_resources: true,
  show_care_team: true,
};

export interface ShortcutItem {
  labelKey: string;
  icon: string;
  url: string;
  /** Rendered in a brand-tinted square instead of `icon` when the tile has no artwork. */
  lucideIcon?: LucideIcon;
  /** `icon` is a white glyph on transparency: drawn in a brand-tinted square, in that colour's own ink. */
  glyph?: boolean;
}

/** One glyph for a brand-tinted square, painted in the colour that reads on it. */
function TileGlyph({ src, label, color }: { src: string; label: string; color: string }) {
  const mask = `url("${src}") center / contain no-repeat`;
  return <span role="img" aria-label={label} style={{ width: "100%", height: "100%", backgroundColor: color, WebkitMask: mask, mask }} />;
}

export const getShortcutItems = (hospitalId: string, patientGuidePdf?: string): ShortcutItem[] => {
  // Brands that follow the dashboard's Identity Settings: these tiles take the hospital's colours too.
  const branded = followsIdentity(hospitalId);
  let podcastData: ShortcutItem | null;
  if (hospitalId === "qumc" || hospitalId === "ksumc") {
    // No podcast of their own, and the fallback below is Fakeeh's.
    podcastData = null;
  } else if (hospitalId === "careinn") {
    podcastData = { labelKey: "shortcut.adminPortal", icon: careinnAdminPortalIcon, url: "https://dashboard.careinn.com" };
  } else if (hospitalId === "caremed") {
    podcastData = { labelKey: "shortcut.podcast", icon: caremedicalicon, url: "https://www.youtube.com/playlist?list=PLbWY8VfHuoBSK7XeJJtutBSTeY_e7Kut3" };
  } else if (hospitalId === "dallah") {
    podcastData = { labelKey: "shortcut.dallahPodcast", icon: dallahPodcastIcon, url: "https://www.youtube.com/watch?v=FTacFGIn8aA&list=PLptiCCjrXsQt5lExxVzvUx61Hd65Tsefg" };
  } else if (hospitalId === "burjeel") {
    podcastData = { labelKey: "shortcut.burjeelPodcast", icon: burjeelLogo, url: "https://www.youtube.com/watch?v=OH71A4YxCG4&list=PL6o7wstkQMs50lz5esnwetX5fbgP7G8im" };
  } else {
    podcastData = { labelKey: "shortcut.podcast", icon: podcastIcon, url: "https://www.youtube.com/watch?v=1WKyerFH34U&list=PL_JVZV-KlG7oFe-fUAMnbYsWyTU9k8ljF" };
  }

  const items: (ShortcutItem | null)[] = [
    { labelKey: "shortcut.roomControl", icon: roomControlIcon, url: "roomcontrol", glyph: branded },
    hospitalId === "burjeel"
      ? { labelKey: "shortcut.patientPortal", icon: patientPortalIcon, url: "https://patientportal.vpshealth.com/home/login" }
      // Quran is replaced by IPTV on every site for now.
      : { labelKey: "shortcut.iptv", icon: "", url: "iptv", lucideIcon: Tv },
    hospitalId === "caremed"
      ? { labelKey: "shortcut.academy", icon: caremedicalicon, url: "https://care.classera.com/explore/courses?lang=en" }
      : hospitalId === "dallah"
      ? { labelKey: "shortcut.patientPortal", icon: patientPortalIcon, url: "https://www.dallah-hospital.com/arabic/book-an-appointment/home" }
      : { labelKey: "shortcut.mirror", icon: branded ? mirrorGlyph : mirrorIcon, url: "", glyph: branded },
    // The rail holds four tiles. A brand that ships a guide PDF gets it in the
    // podcast slot rather than as a fifth tile, which would overflow the rail.
    patientGuidePdf
      ? { labelKey: "shortcut.patientGuide", icon: "", url: "patientguide", lucideIcon: BookMarked }
      : podcastData,
    // CareInn is the showcase: its longer list demonstrates the More panel.
    ...(hospitalId === "careinn" ? [
      { labelKey: "shortcut.whatsapp", icon: whatsappIcon, url: "https://web.whatsapp.com" },
      { labelKey: "shortcut.teams", icon: teamsIcon, url: "https://teams.microsoft.com" },
      { labelKey: "shortcut.zoom", icon: zoomIcon, url: "https://zoom.us" },
      { labelKey: "shortcut.meet", icon: meetIcon, url: "https://meet.google.com" },
      { labelKey: "shortcut.youtube", icon: youtubeIcon, url: "https://www.youtube.com" },
      { labelKey: "shortcut.translator", icon: translatorIcon, url: "https://translate.google.com" },
    ] : []),
  ];
  return items.filter((item): item is ShortcutItem => item !== null);
};

/** The Room Control tile's shade on brands with a built-in look. Named rather
 *  than inline because it is the background of a piece of artwork. The CareInn
 *  brand follows Identity Settings instead (`glyph`). */
const ROOM_CONTROL_TILE = "#3DAA9F";

/* ─── Hub item SVG icon paths from Figma ─── */
const hubSvgIcons: Record<string, { paths: { d: string; clipId?: string }[]; viewBox?: string }> = {
  Media: { paths: [{ d: svgPaths.p262abc00 }] },
  Reading: { paths: [{ d: "M10 5.83333V17.5" }, { d: svgPaths.p25713000 }] },
  Social: { paths: [{ d: svgPaths.p245c2480 }, { d: svgPaths.p1b9ecd80 }, { d: svgPaths.p30483c80 }, { d: svgPaths.p37f93a00 }, { d: svgPaths.p26fdf80 }] },
  Games: { paths: [{ d: "M5 9.16667H8.33333" }, { d: "M6.66667 7.5V10.8333" }, { d: "M12.5 10H12.5083" }, { d: "M15 8.33333H15.0083" }, { d: svgPaths.p3fcc8f00 }] },
  Meeting: { paths: [{ d: svgPaths.p24bc3d00 }, { d: svgPaths.p3e238c80 }] },
  Internet: { paths: [{ d: svgPaths.p14d24500, clipId: "clip_internet" }, { d: svgPaths.p17212180 }, { d: "M1.66667 10H18.3333" }] },
  Tools: { paths: [{ d: svgPaths.p794da00 }] },
  Education: { paths: [{ d: svgPaths.p462d500 }, { d: "M22 10V16" }, { d: svgPaths.p2b645f80 }], viewBox: "0 0 24 24" },
  "About Us": { paths: [{ d: svgPaths.p14d24500, clipId: "clip_about" }, { d: "M10 13.3333V10" }, { d: "M10 6.66667H10.0083" }] },
};

const hubItems = [
  { label: "Media", labelKey: "hub.media", desc: "hub.media.desc" },
  { label: "Reading", labelKey: "hub.reading", desc: "hub.reading.desc" },
  { label: "Social", labelKey: "hub.social", desc: "hub.social.desc" },
  { label: "Games", labelKey: "hub.games", desc: "hub.games.desc" },
  { label: "Meeting", labelKey: "hub.meeting", desc: "hub.meeting.desc" },
  { label: "Internet", labelKey: "hub.internet", desc: "hub.internet.desc" },
  { label: "Tools", labelKey: "hub.tools", desc: "hub.tools.desc" },
  { label: "Education", labelKey: "hub.education", desc: "hub.education.desc" },
];

const serviceItems = [
  { label: "Consultation", labelKey: "service.consultation", svgPaths: [] as string[], lucideIcon: Stethoscope },
  { label: "Housekeeping", labelKey: "service.housekeeping", svgPaths: [svgPaths.p24941500, "M16.6667 2.5V5.83333", "M18.3333 4.16667H15", "M3.33333 14.1667V15.8333", "M4.16667 15H2.5"], clipId: "clip_house" },
  { label: "Order Food", labelKey: "service.orderFood", svgPaths: [] as string[], lucideIcon: Utensils },
  { label: "Call", labelKey: "service.call", svgPaths: [svgPaths.p1a7ce800], clipId: "clip_call" },
];

/* Guest sessions keep every service tile in its usual place, but these three
 * are the patient's own — they show locked, and a tap asks for patient login.
 * Call stays open. */
const GUEST_LOCKED_SERVICES = new Set(["Consultation", "Housekeeping", "Order Food"]);

/* Tiles the hospital can switch off for this screen in its dashboard (lib/screenSections). */
const TILE_SECTION: Record<string, string> = { Education: "education", "Order Food": "meal-ordering", Housekeeping: "patient-services" };
const SHORTCUT_SECTION: Record<string, string> = { iptv: "live-tv", patientguide: "education" };

const surveyItem = {
  label: "Survey",
  svgPaths: [
    "M9 11L12 14L22 4",
    "M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16",
  ],
};

/* ─── Hub Icon (32px rendered inside viewBox for scale) ─── */
function openShortcutUrl(item: { labelKey: string; url?: string; icon?: string }) {
  if (!item.url) return;
  recordLaunch({
    kind: "url",
    id: item.url,
    name: translateWithLocale(item.labelKey, "en"),
    nameAr: translateWithLocale(item.labelKey, "ar"),
    icon: item.icon || undefined,
    lockId: item.labelKey,
  });
  window.open(item.url, "_blank", "noopener,noreferrer");
}

function HubIcon({ label, color, size }: { label: string; color?: string; size?: number }) {
  const { theme } = useTheme();
  const iconColor = color || theme.primary;
  const box = size ?? SPACE[5];

  /* Education uses lucide BookOpenText instead of SVG paths */
  if (label === "Education") {
    return (
      <div className="relative shrink-0" style={{ width: box, height: box }}>
        <BookOpenText size={size ?? 40} color={iconColor} strokeWidth={1.5} />
      </div>
    );
  }

  const config = hubSvgIcons[label];
  if (!config) return null;
  const vb = config.viewBox || "0 0 20 20";
  const sw = vb === "0 0 24 24" ? "2" : "1.66667";
  return (
    <div className="relative shrink-0" style={{ width: box, height: box }}>
      <svg className="block size-full" fill="none" viewBox={vb}>
        {config.paths[0]?.clipId ? (
          <g clipPath={`url(#${config.paths[0].clipId})`}>
            {config.paths.map((p, i) => (
              <path key={i} d={p.d} stroke={iconColor} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw} />
            ))}
          </g>
        ) : (
          <g>
            {config.paths.map((p, i) => (
              <path key={i} d={p.d} stroke={iconColor} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw} />
            ))}
          </g>
        )}
        {config.paths[0]?.clipId && (
          <defs>
            <clipPath id={config.paths[0].clipId}>
              <rect fill="white" height={vb === "0 0 24 24" ? "24" : "20"} width={vb === "0 0 24 24" ? "24" : "20"} />
            </clipPath>
          </defs>
        )}
      </svg>
    </div>
  );
}

/* ─── Engagement Hub Card — square-ish tile for touchscreen ─── */
function HubCard({
  item,
  onTap,
  contained,
  compact,
  onLongPress,
  isLocked
}: {
  item: (typeof hubItems)[0];
  onTap: (e?: React.MouseEvent<HTMLElement>) => void;
  contained?: boolean;
  compact?: boolean;
  onLongPress: () => void;
  isLocked: boolean;
}) {
  const { theme } = useTheme();
  const { t, fontFamily } = useLocale();
  const { onPointerDown, rippleElements } = useRipple("rgba(255,255,255,0.12)");
  const [pressed, setPressed] = useState(false);

  const iconBoxSize = compact ? "48px" : "72px";
  const iconRadius = compact ? theme.radiusMd : theme.radiusLg;

  const { handlers, handleClick } = useLongPress(onLongPress, 1000);

  return (
    <button
      data-nav="true"
      onPointerDown={(e) => { onPointerDown(e); handlers.onPointerDown(); setPressed(true); }}
      onPointerUp={() => { handlers.onPointerUp(); setPressed(false); }}
      onPointerLeave={() => { handlers.onPointerLeave(); setPressed(false); }}
      onClick={(e) => handleClick(() => onTap(e))}
      className={`relative overflow-hidden flex flex-col items-center justify-center ${compact ? "gap-1.5" : "gap-3"} transition-transform duration-100 ease-out cursor-pointer h-full w-full`}
      style={{
        backgroundColor: pressed ? theme.primary : theme.engagementSurface,
        backgroundImage: pressed ? "none" : theme.engagementCardGradient,
        borderRadius: theme.radiusCard,
        boxShadow: pressed
          ? `0px 2px 8px 0px ${theme.primarySubtle}`
          : contained
          ? "none"
          : SHADOW.md,
        outline: "none",
        transform: pressed ? "scale(0.96)" : "scale(1)",
        border: pressed ? "none" : theme.engagementCardBorder,
      }}
      aria-label={`${t(item.labelKey)}: ${t(item.desc)}`}
    >
      {rippleElements}
      {isLocked && <LockBadge />}
      <div
        className="flex items-center justify-center shrink-0"
        style={{
          width: iconBoxSize,
          height: iconBoxSize,
          borderRadius: iconRadius,
          backgroundColor: pressed ? "rgba(255,255,255,0.2)" : theme.engagementIconBg,
          border: `1px solid ${pressed ? "transparent" : theme.engagementIconStroke}`,
          transition: "background-color 0.1s ease-out",
        }}
      >
        <HubIcon label={item.label} color={pressed ? theme.textInverse : theme.engagementIconColor} size={compact ? 26 : undefined} />
      </div>
      {/* Label */}
      <span
        style={{
          fontFamily: fontFamily,
          fontSize: compact ? TYPE_SCALE.sm : TEXT_STYLE.pageTitle.fontSize,
          fontWeight: WEIGHT.semibold,
          color: pressed ? theme.textInverse : theme.textHeading,
          lineHeight: compact ? "18px" : "26px",
          textAlign: "center",
          transition: "color 0.1s ease-out",
        }}
      >
        {t(item.labelKey)}
      </span>
    </button>
  );
}

/* ─── Service Card — CareMe / Call / Education ─── */
function ServiceCard({ item, onTap, square, contained, compact, onLongPress, isLocked, guestLocked }: { item: (typeof serviceItems)[0] & { viewBox?: string }; onTap?: (e?: React.MouseEvent<HTMLElement>) => void; square?: boolean; contained?: boolean; compact?: boolean; onLongPress: () => void; isLocked: boolean; /** Guest session: the patient's own service — dimmed, with a padlock. */ guestLocked?: boolean }) {
  const { theme } = useTheme();
  const { t, fontFamily } = useLocale();
  const { onPointerDown, rippleElements } = useRipple("rgba(255,255,255,0.12)");
  const [pressed, setPressed] = useState(false);

  const { compact: phone } = useCanvasSize();
  const iconBoxSize = compact ? "48px" : "72px";
  const iconSize = compact ? 28 : 40;
  const iconRadius = compact ? theme.radiusMd : theme.radiusLg;
  const gapSize = compact ? 2 : 3;

  const { handlers, handleClick } = useLongPress(onLongPress, 1000);

  return (
    <button
      data-nav="true"
      onPointerDown={(e) => { onPointerDown(e); handlers.onPointerDown(); setPressed(true); }}
      onPointerUp={() => { handlers.onPointerUp(); setPressed(false); }}
      onPointerLeave={() => { handlers.onPointerLeave(); setPressed(false); }}
      onClick={(e) => handleClick(() => onTap?.(e))}
      className={`relative overflow-hidden flex flex-col items-center justify-center gap-${gapSize} transition-transform duration-100 ease-out cursor-pointer${square ? " flex-1 w-full" : " w-full h-full"}`}
      style={{
        height: square ? undefined : undefined,
        padding: square ? "0 28px 0 18px" : "0",
        backgroundColor: pressed ? theme.primary : theme.engagementSurface,
        backgroundImage: pressed ? "none" : theme.engagementCardGradientShort,
        borderRadius: compact ? theme.radiusXl : theme.radiusCard,
        boxShadow: pressed
          ? `0px 2px 8px 0px ${theme.primarySubtle}`
          : contained
          ? "none"
          : SHADOW.md,
        outline: "none",
        transform: pressed ? "scale(0.97)" : "scale(1)",
        border: pressed ? "none" : theme.engagementCardBorder,
      }}
      aria-label={item.label}
    >
      {rippleElements}
      {isLocked && <LockBadge />}
      {guestLocked && (
        <Lock
          size={compact ? 16 : 20}
          strokeWidth={2.2}
          className="absolute"
          style={{ top: compact ? SPACE[1] : SPACE[2], insetInlineEnd: compact ? SPACE[1] : SPACE[2], color: pressed ? theme.textInverse : theme.primaryOn }}
        />
      )}
      {/* Icon */}
      <div
        className="flex items-center justify-center shrink-0"
        style={{
          width: iconBoxSize,
          height: iconBoxSize,
          borderRadius: iconRadius,
          backgroundColor: pressed ? "rgba(255,255,255,0.2)" : theme.engagementFill,
          transition: "background-color 0.1s ease-out",
          opacity: guestLocked && !pressed ? 0.5 : 1,
        }}
      >
        {item.lucideIcon ? (
          <item.lucideIcon size={iconSize} color={theme.engagementOnFill} />
        ) : (
          <svg width={iconSize} height={iconSize} viewBox={item.viewBox || "0 0 20 20"} fill="none">
            {item.clipId ? (
              <g clipPath={`url(#${item.clipId})`}>
                {item.svgPaths.map((d, i) => (
                  <path key={i} d={d} stroke={theme.engagementOnFill} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                ))}
              </g>
            ) : (
              <g>
                {item.svgPaths.map((d, i) => (
                  <path key={i} d={d} stroke={theme.engagementOnFill} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.66667" />
                ))}
              </g>
            )}
            {item.clipId && (
              <defs>
                <clipPath id={item.clipId}>
                  <rect fill="white" height="20" width="20" />
                </clipPath>
              </defs>
            )}
          </svg>
        )}
      </div>
      {/* Label */}
      <span
        style={{
          fontFamily: fontFamily,
          /* Phones: the same small label as the hub and shortcut tiles. */
          fontSize: phone ? TYPE_SCALE.sm : compact ? "12px" : TEXT_STYLE.button.fontSize,
          fontWeight: WEIGHT.semibold,
          color: pressed ? theme.textInverse : theme.textHeading,
          textAlign: "center",
          lineHeight: compact ? "14px" : undefined,
          transition: "color 0.1s ease-out",
          opacity: guestLocked && !pressed ? 0.6 : 1,
        }}
      >
        {t(item.labelKey)}
      </span>
    </button>
  );
}

/* ─── Survey Card — filled version for ShortcutsColumn ─── */
function SurveyCardFilled({ onOpen, compact, small, onLongPress, isLocked, guestLocked }: { onOpen: (e?: React.MouseEvent<HTMLElement>) => void; compact?: boolean;
  /** Phones: the small label size, matching the shortcut labels beside it. */ small?: boolean; onLongPress: () => void; isLocked: boolean; /** Guest session: feedback is the patient's — dimmed, with a padlock. */ guestLocked?: boolean }) {
  const { theme } = useTheme();
  const { t, fontFamily } = useLocale();
  const { onPointerDown, rippleElements } = useRipple("rgba(255,255,255,0.12)");
  const [pressed, setPressed] = useState(false);

  const iconBoxSize = compact ? "44px" : "72px";
  const iconSize = compact ? 24 : 40;
  const iconRadius = compact ? theme.radiusMd : theme.radiusLg;

  const { handlers, handleClick } = useLongPress(onLongPress, 600);

  return (
    <button
      data-nav="true"
      onPointerDown={(e) => { onPointerDown(e); handlers.onPointerDown(); setPressed(true); }}
      onPointerUp={() => { handlers.onPointerUp(); setPressed(false); }}
      onPointerLeave={() => { handlers.onPointerLeave(); setPressed(false); }}
      onClick={(e) => handleClick(() => onOpen(e))}
      className={`relative overflow-hidden flex flex-col items-center justify-center ${compact ? "gap-1.5" : "gap-3"} w-full h-full transition-transform duration-150 cursor-pointer`}
      style={{
        backgroundColor: pressed ? theme.accent : theme.engagementSurface,
        backgroundImage: pressed ? "none" : theme.engagementCardGradientShort,
        borderRadius: theme.radiusCard,
        boxShadow: pressed
          ? `0px 2px 8px 0px ${theme.accentSubtle}`
          : SHADOW.md,
        outline: "none",
        transform: pressed ? "scale(0.96)" : "scale(1)",
        border: pressed ? "none" : theme.engagementCardBorder,
      }}
      aria-label="Survey"
    >
      {rippleElements}
      {guestLocked && (
        <Lock
          size={compact ? 16 : 20}
          strokeWidth={2.2}
          className="absolute"
          style={{ top: compact ? SPACE[1] : SPACE[2], insetInlineEnd: compact ? SPACE[1] : SPACE[2], color: pressed ? theme.textInverse : theme.primaryOn }}
        />
      )}
      <div
        className="flex items-center justify-center shrink-0"
        style={{
          width: iconBoxSize,
          height: iconBoxSize,
          borderRadius: iconRadius,
          backgroundColor: pressed ? "rgba(255,255,255,0.2)" : theme.accent,
          transition: "background-color 0.15s",
          opacity: guestLocked && !pressed ? 0.5 : 1,
        }}
      >
        <MessageSquareMore size={iconSize} color={pressed ? theme.textInverse : theme.brandOnAccent} strokeWidth={1.5} />
      </div>
      <span
        style={{
          fontFamily: fontFamily,
          ...TEXT_STYLE.button,
          /* Phones: the small label every home tile uses there. Elsewhere the
             label stays the landscape size even when the tile is compact. */
          ...(small && { fontSize: TYPE_SCALE.sm, lineHeight: LEADING.tight, textAlign: "center" as const }),
          fontWeight: WEIGHT.semibold,
          color: pressed ? theme.textInverse : theme.textHeading,
          transition: "color 0.15s",
          opacity: guestLocked && !pressed ? 0.6 : 1,
        }}
      >{t("service.shareFeedback")}</span>
    </button>
  );
}

/* ─── Survey Card — outline version for QuickActionsRow ─── */
function SurveyCard({ square, contained, onOpen, onLongPress, isLocked }: { square?: boolean; contained?: boolean; onOpen: (e?: React.MouseEvent<HTMLElement>) => void; onLongPress: () => void; isLocked: boolean }) {
  const { theme } = useTheme();
  const { t } = useLocale();
  const { onPointerDown, rippleElements } = useRipple("rgba(255,255,255,0.12)");
  const [pressed, setPressed] = useState(false);

  const { handlers, handleClick } = useLongPress(onLongPress, 600);

  return (
    <button
      onPointerDown={(e) => { onPointerDown(e); handlers.onPointerDown(); setPressed(true); }}
      onPointerUp={() => { handlers.onPointerUp(); setPressed(false); }}
      onPointerLeave={() => { handlers.onPointerLeave(); setPressed(false); }}
      onClick={(e) => handleClick(() => onOpen(e))}
      className={`relative overflow-hidden flex flex-col items-center justify-center gap-3 w-full transition-transform duration-150 cursor-pointer${square ? " flex-1" : ""}`}
      style={{
        backgroundColor: pressed ? theme.accent : contained ? theme.accentSubtle : theme.surface,
        borderRadius: theme.radiusCard,
        boxShadow: pressed
          ? `0px 2px 8px 0px ${theme.accentSubtle}`
          : contained
          ? "none"
          : SHADOW.md,
        outline: "none",
        transform: pressed ? "scale(0.96)" : "scale(1)",
        border: pressed ? "none" : theme.cardBorder,
      }}
      aria-label="Survey"
    >
      {rippleElements}
      <div
        className="flex items-center justify-center shrink-0"
        style={{
          width: "72px",
          height: "72px",
          borderRadius: theme.radiusLg,
          backgroundColor: pressed ? "rgba(255,255,255,0.2)" : theme.accentSubtle,
          transition: "background-color 0.15s",
        }}
      >
        <MessageSquareMore size={40} color={pressed ? theme.textInverse : theme.accentOn} strokeWidth={1.5} />
      </div>
      <span
        style={{
          fontFamily: theme.fontFamily,
          ...TEXT_STYLE.pageTitle,
          fontWeight: WEIGHT.semibold,
          color: pressed ? theme.textInverse : theme.accentOn,
          lineHeight: "26px",
          textAlign: "center",
          transition: "color 0.15s",
        }}
      >
        {t("service.survey")}
      </span>
    </button>
  );
}

function ShortcutTile({ item, contained, onTap, onLongPress, isLocked }: { item: ShortcutItem; contained?: boolean; onTap: (e?: React.MouseEvent<HTMLElement>) => void; onLongPress: () => void; isLocked: boolean }) {
  const { theme } = useTheme();
  const { t, fontFamily } = useLocale();
  const [pressed, setPressed] = useState(false);

  // handleTap removed, using onTap from props

  const { handlers, handleClick } = useLongPress(onLongPress, 600);

  return (
    <button
      onPointerDown={() => { handlers.onPointerDown(); setPressed(true); }}
      onPointerUp={() => { handlers.onPointerUp(); setPressed(false); }}
      onPointerLeave={() => { handlers.onPointerLeave(); setPressed(false); }}
      onClick={(e) => handleClick(() => onTap(e))}
      className="relative overflow-hidden flex flex-col items-center justify-center gap-2 transition-transform duration-150 cursor-pointer w-full h-full"
      style={{
        borderRadius: theme.radiusCard,
        backgroundColor: pressed ? theme.primary : contained ? theme.surfaceElevated : theme.surface,
        boxShadow: pressed
          ? `0px 2px 8px 0px ${theme.primarySubtle}`
          : contained
          ? "none"
          : SHADOW.md,
        outline: "none",
        transform: pressed ? "scale(0.96)" : "scale(1)",
        border: contained && !pressed ? `1px solid ${theme.primarySubtle}` : "none",
      }}
      aria-label={t(item.labelKey)}
    >
      {isLocked && <LockBadge />}
      {item.lucideIcon || item.glyph ? (
        <div
          style={{
            width: SPACE[12],
            height: SPACE[12],
            backgroundColor: theme.primary,
            borderRadius: theme.radiusXl,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {item.lucideIcon
            ? <item.lucideIcon size={48} color={theme.brandOnPrimary} strokeWidth={1.75} />
            : <TileGlyph src={item.icon} label={t(item.labelKey)} color={theme.brandOnPrimary} />}
        </div>
      ) : item.labelKey === "shortcut.patientPortal" || item.labelKey === "shortcut.dallahPodcast" || item.labelKey === "shortcut.burjeelPodcast" || item.labelKey === "shortcut.adminPortal" ? (
        <div 
          style={{
            width: SPACE[12],
            height: SPACE[12],
            backgroundColor: item.labelKey === "shortcut.dallahPodcast" ? theme.primary : item.labelKey === "shortcut.burjeelPodcast" ? "#00A3C1" : item.labelKey === "shortcut.adminPortal" ? theme.accent : "#fff",
            borderRadius: theme.radiusXl,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 4,
            border: "1px solid #eeeeee",
          }}
        >
          <ApiImage
            src={item.icon}
            alt={t(item.labelKey)}
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
              filter: (item.labelKey === "shortcut.dallahPodcast" || item.labelKey === "shortcut.burjeelPodcast" || item.labelKey === "shortcut.adminPortal") ? "brightness(0) invert(1)" : "none",
            }}
          />
        </div>
      ) : item.labelKey === "shortcut.roomControl" ? (
        /* The artwork is a white glyph on transparency, so the colour behind
           it is set here rather than baked into the PNG — the tile's shade is
           a style decision, and this way it is one line to change. The old
           asset carried its own teal and was then desaturated by a CSS filter,
           which is what made it read grey on the wall. */
        <div
          style={{
            width: SPACE[12],
            height: SPACE[12],
            borderRadius: theme.radiusXl,
            backgroundColor: ROOM_CONTROL_TILE,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <ApiImage
            src={item.icon}
            alt={t(item.labelKey)}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>
      ) : (
        <ApiImage
          src={item.icon}
          alt={t(item.labelKey)}
          style={{
            width: SPACE[12],
            height: SPACE[12],
            borderRadius: theme.radiusXl,
            objectFit: "cover",
          }}
        />
      )}
      <span
        style={{
          fontFamily: fontFamily,
          ...TEXT_STYLE.label,
          fontWeight: WEIGHT.bold,
          color: pressed ? theme.textInverse : theme.textMuted,
          lineHeight: "16px",
        }}
      >
        {t(item.labelKey)}
      </span>
    </button>
  );
}

/* ─── Shortcut Tile — compact version for right column ─── */
function ShortcutTileCompact({ item, onTap, onLongPress, isLocked, iconSize, small }: { item: ShortcutItem; onTap: (e?: React.MouseEvent<HTMLElement>) => void; onLongPress: () => void; isLocked: boolean;
  /** Portrait row: a smaller icon (this size). */
  iconSize?: number;
  /** Phones: the small label size, up to two lines. */
  small?: boolean }) {
  const box = iconSize ? `${iconSize}px` : "88px";
  const { theme } = useTheme();
  const { t, fontFamily } = useLocale();
  const [pressed, setPressed] = useState(false);

  // handleTap removed, using onTap from props

  const { handlers, handleClick } = useLongPress(onLongPress, 600);

  return (
    <button
      data-nav="true"
      onPointerDown={() => { handlers.onPointerDown(); setPressed(true); }}
      onPointerUp={() => { handlers.onPointerUp(); setPressed(false); }}
      onPointerLeave={() => { handlers.onPointerLeave(); setPressed(false); }}
      onClick={(e) => handleClick(() => onTap(e))}
      className={`relative overflow-hidden flex flex-col justify-center ${iconSize ? "gap-1.5" : "gap-2.5"} items-center transition-transform duration-150 cursor-pointer w-full h-full`}
      style={{
        borderRadius: theme.radiusLg,
        backgroundColor: pressed ? theme.primary : "transparent",
        boxShadow: "none",
        outline: "none",
        transform: pressed ? "scale(0.96)" : "scale(1)",
        border: "none",
      }}
      aria-label={t(item.labelKey)}
    >
      {isLocked && <LockBadge />}
      {item.lucideIcon || item.glyph ? (
        <div
          style={{
            width: box,
            height: box,
            flexShrink: 0,
            backgroundColor: theme.primary,
            borderRadius: theme.radiusLg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {item.lucideIcon
            ? <item.lucideIcon size={iconSize ? Math.round(iconSize / 2) : 44} color={theme.brandOnPrimary} strokeWidth={1.75} />
            : <TileGlyph src={item.icon} label={t(item.labelKey)} color={theme.brandOnPrimary} />}
        </div>
      ) : item.labelKey === "shortcut.patientPortal" || item.labelKey === "shortcut.dallahPodcast" || item.labelKey === "shortcut.burjeelPodcast" || item.labelKey === "shortcut.adminPortal" ? (
        <div 
          style={{
            width: box,
            height: box,
            flexShrink: 0,
            backgroundColor: item.labelKey === "shortcut.dallahPodcast" ? theme.primary : item.labelKey === "shortcut.burjeelPodcast" ? "#00A3C1" : item.labelKey === "shortcut.adminPortal" ? theme.accent : "#fff",
            borderRadius: theme.radiusLg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: iconSize ? 4 : 6,
            border: "1px solid #eeeeee",
          }}
        >
          <ApiImage
            src={item.icon}
            alt={t(item.labelKey)}
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
              filter: (item.labelKey === "shortcut.dallahPodcast" || item.labelKey === "shortcut.burjeelPodcast" || item.labelKey === "shortcut.adminPortal") ? "brightness(0) invert(1)" : "none",
            }}
          />
        </div>
      ) : item.labelKey === "shortcut.roomControl" ? (
        <div
          style={{
            width: box,
            height: box,
            flexShrink: 0,
            borderRadius: theme.radiusLg,
            backgroundColor: ROOM_CONTROL_TILE,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <ApiImage
            src={item.icon}
            alt={t(item.labelKey)}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>
      ) : (
        <ApiImage
          src={item.icon}
          alt={t(item.labelKey)}
          style={{
            width: box,
            height: box,
            flexShrink: 0,
            borderRadius: theme.radiusLg,
            objectFit: "cover",
          }}
        />
      )}
      <span
        style={{
          fontFamily: fontFamily,
          fontSize: small ? TYPE_SCALE.sm : TYPE_SCALE.base,
          fontWeight: WEIGHT.semibold,
          /* Two lines of room on every tile, so the icons line up whether a
             label takes one line or two. */
          ...(small && { lineHeight: LEADING.tight, minHeight: `${2 * LEADING.tight}em`, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }),
          color: pressed ? theme.textInverse : theme.textMuted,
          textAlign: "center",
          lineHeight: iconSize ? LEADING.tight : undefined,
          transition: "color 0.15s",
        }}
      >
        {t(item.labelKey)}
      </span>
    </button>
  );
}

/* ─── Shortcut Tile — bare version for bottom row ─── */
function ShortcutTileBare({ item, onTap, onLongPress, isLocked }: { item: ShortcutItem; onTap: (e?: React.MouseEvent<HTMLElement>) => void; onLongPress: () => void; isLocked: boolean }) {
  const { theme } = useTheme();
  const { t, fontFamily } = useLocale();
  const [pressed, setPressed] = useState(false);

  // handleTap removed, using onTap from props

  const { handlers, handleClick } = useLongPress(onLongPress, 600);

  return (
    <button
      data-nav="true"
      onPointerDown={() => { handlers.onPointerDown(); setPressed(true); }}
      onPointerUp={() => { handlers.onPointerUp(); setPressed(false); }}
      onPointerLeave={() => { handlers.onPointerLeave(); setPressed(false); }}
      onClick={(e) => handleClick(() => onTap(e))}
      className="relative overflow-hidden flex flex-col items-center justify-center gap-2 transition-transform duration-150 cursor-pointer w-full h-full"
      style={{
        borderRadius: theme.radiusXl,
        backgroundColor: pressed ? theme.primary : "transparent",
        boxShadow: "none",
        outline: "none",
        transform: pressed ? "scale(0.96)" : "scale(1)",
        border: "none",
      }}
      aria-label={t(item.labelKey)}
    >
      {isLocked && <LockBadge />}
      {item.lucideIcon || item.glyph ? (
        <div
          style={{
            width: "120px",
            height: "120px",
            backgroundColor: theme.primary,
            borderRadius: theme.radiusXl,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {item.lucideIcon
            ? <item.lucideIcon size={60} color={theme.brandOnPrimary} strokeWidth={1.75} />
            : <TileGlyph src={item.icon} label={t(item.labelKey)} color={theme.brandOnPrimary} />}
        </div>
      ) : item.labelKey === "shortcut.patientPortal" || item.labelKey === "shortcut.dallahPodcast" || item.labelKey === "shortcut.burjeelPodcast" || item.labelKey === "shortcut.adminPortal" ? (
        <div
          style={{
            width: "120px",
            height: "120px",
            backgroundColor: item.labelKey === "shortcut.dallahPodcast" ? theme.primary : item.labelKey === "shortcut.burjeelPodcast" ? "#00A3C1" : item.labelKey === "shortcut.adminPortal" ? theme.accent : "#fff",
            borderRadius: theme.radiusXl,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 8,
            border: "1px solid #eeeeee",
          }}
        >
          <ApiImage
            src={item.icon}
            alt={t(item.labelKey)}
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              objectFit: "contain",
              filter: (item.labelKey === "shortcut.dallahPodcast" || item.labelKey === "shortcut.burjeelPodcast" || item.labelKey === "shortcut.adminPortal") ? "brightness(0) invert(1)" : "none",
            }}
          />
        </div>
      ) : item.labelKey === "shortcut.roomControl" ? (
        <div
          style={{
            width: "120px",
            height: "120px",
            borderRadius: theme.radiusXl,
            backgroundColor: ROOM_CONTROL_TILE,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <ApiImage
            src={item.icon}
            alt={t(item.labelKey)}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>
      ) : (
        <ApiImage
          src={item.icon}
          alt={t(item.labelKey)}
          style={{
            width: "120px",
            height: "120px",
            borderRadius: theme.radiusXl,
            objectFit: "cover",
          }}
        />
      )}
      <span
        style={{
          fontFamily: fontFamily,
          fontSize: TYPE_SCALE.base,
          fontWeight: WEIGHT.bold,
          color: pressed ? theme.textInverse : theme.textMuted,
          textAlign: "center",
          transition: "color 0.15s",
        }}
      >
        {t(item.labelKey)}
      </span>
    </button>
  );
}

/* ─── About Us Button — horizontal pill button ─── */
function AboutUsButton({ onTap, onLongPress, isLocked }: { onTap: () => void; onLongPress: () => void; isLocked: boolean }) {
  const { theme } = useTheme();
  const { t, fontFamily } = useLocale();
  const { onPointerDown, rippleElements } = useRipple("rgba(255,255,255,0.12)");
  const [pressed, setPressed] = useState(false);

  const { handlers, handleClick } = useLongPress(onLongPress, 600);

  return (
    <button
      data-nav="true"
      onPointerDown={(e) => { onPointerDown(e); handlers.onPointerDown(); setPressed(true); }}
      onPointerUp={() => { handlers.onPointerUp(); setPressed(false); }}
      onPointerLeave={() => { handlers.onPointerLeave(); setPressed(false); }}
      onClick={() => handleClick(onTap)}
      className="relative overflow-hidden flex items-center gap-3 transition-transform duration-150 cursor-pointer w-full h-full"
      style={{
        backgroundColor: pressed ? theme.primary : theme.surface,
        borderRadius: theme.radiusCard,
        padding: "12px 24px 12px 16px",
        boxShadow: pressed
          ? `0px 2px 8px 0px ${theme.primarySubtle}`
          : SHADOW.md,
        outline: "none",
        transform: pressed ? "scale(0.96)" : "scale(1)",
        border: pressed ? "none" : theme.cardBorder,
      }}
      aria-label="About Us"
    >
      {rippleElements}
      <div
        className="flex items-center justify-center shrink-0"
        style={{
          width: SPACE[6],
          height: SPACE[6],
          borderRadius: theme.radiusLg,
          backgroundColor: pressed ? "rgba(255,255,255,0.2)" : theme.primaryLight,
          transition: "background-color 0.15s",
        }}
      >
        <HubIcon label="About Us" color={pressed ? theme.textInverse : theme.primaryOn} />
      </div>
      <span
        style={{
          fontFamily: fontFamily,
          ...TEXT_STYLE.pageTitle,
          fontWeight: WEIGHT.semibold,
          color: pressed ? theme.textInverse : theme.textHeading,
          lineHeight: "26px",
          transition: "color 0.15s",
        }}
      >
        {t("general.aboutUs")}
      </span>
    </button>
  );
}

/* Layout 5's large group card: icon and title, with a chevron to the end side. */
function GroupCard({ icon: Icon, title, onTap }: { icon: LucideIcon; title: string; onTap: (e?: React.MouseEvent<HTMLElement>) => void }) {
  const { theme } = useTheme();
  const { fontFamily, isRTL } = useLocale();
  const Chevron = isRTL ? ChevronLeft : ChevronRight;
  return (
    <button type="button" onClick={(e) => onTap(e)} className="relative flex flex-col items-center justify-center cursor-pointer h-full w-full active:scale-[0.98] transition-transform"
      style={{ gap: SPACE[1], fontFamily, backgroundColor: theme.engagementSurface, backgroundImage: theme.engagementCardGradient, borderRadius: theme.radiusCard, boxShadow: SHADOW.md, border: theme.engagementCardBorder }}>
      <Icon size={72} strokeWidth={1.5} color={theme.engagementIconColor} />
      <span style={{ fontSize: TYPE_SCALE["2xl"], fontWeight: WEIGHT.bold, color: theme.textHeading, lineHeight: LEADING.tight }}>{title}</span>
      <span className="absolute flex items-center justify-center" style={{ bottom: SPACE[3], insetInlineEnd: SPACE[3], width: SPACE[6], height: SPACE[6], borderRadius: "999px", background: theme.background, color: theme.textHeading, boxShadow: SHADOW.sm }}>
        <Chevron size={26} />
      </span>
    </button>
  );
}

/* ─── Engagement Grid: 4×2 hub + bottom row ─── */
export function ServicesGrid({
  onOpenCategory,
  onLaunchTool,
  contained,
  swapped,
  compact,
  visibility = DEFAULT_VISIBILITY,
  onRequestPinSetup,
  lockMenu,
  onLockMenuChange: setLockMenu = () => {},
  guestMode,
  onOpenSurvey,
  grouped,
  groupsFirst
}: {
  onOpenCategory?: (key: string) => void;
  onLaunchTool?: (id: string) => void;
  contained?: boolean;
  swapped?: boolean;
  compact?: boolean;
  visibility?: SectionVisibility;
  onRequestPinSetup?: () => void;
  lockMenu?: string | null;
  onLockMenuChange?: (val: string | null) => void;
  /** Guest session — personalized services move to the sidebar's locked card. */
  guestMode?: boolean;
  onOpenSurvey?: () => void;
  /** Layout 5's second look: services on top, then Entertainment (every hub app but Education, in a pop-up) and Education. */
  grouped?: boolean;
  /** Grouped look only: the Entertainment/Education cards above the services row. */
  groupsFirst?: boolean;
}) {
  const { theme } = useTheme();
  const { t } = useLocale();
  const lockedIds = useLockedApps();
  const [showEntertainment, setShowEntertainment] = useState(false);

  const { isGuest } = useGuestMode();
  const [tutorialTarget, setTutorialTarget] = useState<TargetTileInfo | null>(null);
  const [setupTarget, setSetupTarget] = useState<{ id: string; name: string } | null>(null);

  const shown = useShown();
  const shortcutItems = getShortcutItems(theme.id, theme.patientGuidePdf).filter((s) => shown(SHORTCUT_SECTION[s.url] ?? ""));
  const [guestPrompt, setGuestPrompt] = useState(false);
  const guestLocked = (label: string) => !!guestMode && GUEST_LOCKED_SERVICES.has(label);
  const gridGap = compact ? 12 : SERVICES_GRID.tileGap;
  const bottomHeight = compact ? 140 : SERVICES_GRID.bottomRow;

  const isHubItemVisible = (label: string) => {
    if (label === "Media") return visibility.show_iptv;
    if (label === "Reading") return visibility.show_resources;
    return shown(TILE_SECTION[label] ?? "");
  };

  const isServiceVisible = (label: string) => {
    if (label === "Consultation") return visibility.show_care_plan;
    if (label === "Order Food" && !visibility.show_food_menu) return false;
    if (label === "Call") return visibility.show_care_team;
    return shown(TILE_SECTION[label] ?? "");
  };
  const visibleServices = serviceItems.filter((item) => isServiceVisible(item.label));

  const handleTileTap = (
    e: React.MouseEvent<HTMLElement> | undefined,
    tileId: string,
    tileName: string,
    tileIcon: React.ReactNode,
    isLocked: boolean,
    onOpenApp: () => void
  ) => {
    if (isLocked) {
      setLockMenu(tileId + "__open");
    } else if (!isGuest && !hasSeenAppLockTutorial()) {
      const rect = e?.currentTarget ? e.currentTarget.getBoundingClientRect() : null;
      setTutorialTarget({
        id: tileId,
        name: tileName,
        icon: tileIcon,
        rect,
        onOpenOriginalApp: onOpenApp,
      });
    } else {
      onOpenApp();
    }
  };

  const handleTileLongPress = (tileId: string, tileName: string, isLocked: boolean) => {
    if (isGuest) return;
    if (isLocked) {
      setLockMenu(tileId);
    } else {
      setSetupTarget({ id: tileId, name: tileName });
    }
  };

  return (
    <div className={`flex flex-col flex-1 min-h-0`}>
      {grouped && (
        <div data-tour="hub" className={`grid ${isHubItemVisible("Education") ? "grid-cols-2" : "grid-cols-1"} flex-1 min-h-0`} style={{ gap: gridGap, order: groupsFirst ? 0 : 2 }}>
          <GroupCard icon={MonitorPlay} title={t("hub.entertainment")} onTap={() => setShowEntertainment(true)} />
          {isHubItemVisible("Education") && <GroupCard icon={GraduationCap} title={t("hub.education")}
            onTap={(e) => handleTileTap(e, "hub.education", t("hub.education"), <HubIcon label="Education" color={theme.primaryOn} />, lockedIds.has("hub.education"), () => onOpenCategory?.("Education"))} />}
        </div>
      )}
      {/* 4×2 hub grid (data-tour: the portrait tour spotlights it by name) */}
      {!grouped && <div data-tour="hub" className="grid grid-cols-4 flex-1 min-h-0" style={{ gap: gridGap }}>
        {[0, 1, 2, 3].map((col) => {
          const top = hubItems[col];
          const bottom = hubItems[col + 4];
          return (
            <div
              key={col}
              className="flex flex-col"
              style={{ gap: gridGap }}
            >
              {/* A hidden tile leaves its place to the other one in its column. */}
              {isHubItemVisible(top.label) && (
                <div className="flex-1 min-h-0">
                  <HubCard
                    item={top}
                    onTap={(e) => handleTileTap(e, top.labelKey, t(top.labelKey), <HubIcon label={top.label} color={theme.primaryOn} />, lockedIds.has(top.labelKey), () => onOpenCategory?.(top.label))}
                    onLongPress={() => handleTileLongPress(top.labelKey, t(top.labelKey), lockedIds.has(top.labelKey))}
                    isLocked={lockedIds.has(top.labelKey)}
                    contained={contained}
                    compact={compact}
                  />
                </div>
              )}
              {isHubItemVisible(bottom.label) && (
                <div className="flex-1 min-h-0">
                  <HubCard
                    item={bottom}
                    onTap={(e) => handleTileTap(e, bottom.labelKey, t(bottom.labelKey), <HubIcon label={bottom.label} color={theme.primaryOn} />, lockedIds.has(bottom.labelKey), () => onOpenCategory?.(bottom.label))}
                    onLongPress={() => handleTileLongPress(bottom.labelKey, t(bottom.labelKey), lockedIds.has(bottom.labelKey))}
                    isLocked={lockedIds.has(bottom.labelKey)}
                    contained={contained}
                    compact={compact}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>}

      {/* Small fixed gap between hub grid and bottom row */}
      <div className="shrink-0" style={{ height: compact ? SPACE[2] : SPACE[3], order: grouped ? 1 : undefined }} />

      {/* Bottom row — services (default) or shortcuts (swapped) */}
      <div
        data-tour="services"
        className="grid shrink-0 items-center"
        style={{ gridTemplateColumns: `repeat(${swapped ? 4 : visibleServices.length || 1}, minmax(0, 1fr))`, gap: gridGap, height: bottomHeight, order: grouped ? (groupsFirst ? 2 : 0) : undefined }}
      >
        {swapped
          ? (
            <div
              className="col-span-4 grid grid-cols-4 gap-2 h-full items-center"
              style={{
                backgroundColor: theme.engagementSurface,
                backgroundImage: theme.engagementCardGradient,
                borderRadius: theme.radiusCard,
                boxShadow: SHADOW.md,
                border: theme.engagementCardBorder,
                padding: "12px 16px",
              }}
            >
              {shortcutItems.map((item) => (
                <ShortcutTileBare
                  key={item.labelKey}
                  item={item}
                  onTap={(e) => handleTileTap(e, item.labelKey, t(item.labelKey), undefined, lockedIds.has(item.labelKey), () => {
                    if (item.labelKey === "shortcut.mirror" && onLaunchTool) onLaunchTool("mirror");
                    else if ((item.url === "roomcontrol" || item.url === "patientguide" || item.url === "iptv") && onLaunchTool) onLaunchTool(item.url);
                    else if (item.url) openShortcutUrl(item);
                  })}
                  onLongPress={() => handleTileLongPress(item.labelKey, t(item.labelKey), lockedIds.has(item.labelKey))}
                  isLocked={lockedIds.has(item.labelKey)}
                />
              ))}
            </div>
          )
          : (
            <>
              {visibleServices.map((item) => (
                  <ServiceCard
                    key={item.label}
                    item={item}
                    contained={contained}
                    compact={compact}
                    onTap={(e) => guestLocked(item.label) ? setGuestPrompt(true) : handleTileTap(e, item.label, t(item.labelKey), undefined, lockedIds.has(item.label), () => onOpenCategory?.(item.label))}
                    onLongPress={() => { if (!guestLocked(item.label)) handleTileLongPress(item.label, t(item.labelKey), lockedIds.has(item.label)); }}
                    isLocked={lockedIds.has(item.label)}
                    guestLocked={guestLocked(item.label)}
                  />
              ))}
            </>
          )
        }
      </div>

      <GuestLoginPrompt visible={guestPrompt} onClose={() => setGuestPrompt(false)} />

      {showEntertainment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: theme.overlay }} onClick={() => setShowEntertainment(false)}>
          <div onClick={(e) => e.stopPropagation()} className="flex flex-col" style={{ width: "1120px", padding: SPACE[4], gap: SPACE[3], background: theme.background, borderRadius: theme.radiusCard, boxShadow: SHADOW.xl }}>
            <div className="flex items-center justify-between">
              <span style={{ fontSize: TYPE_SCALE["2xl"], fontWeight: WEIGHT.bold, color: theme.textHeading }}>{t("hub.entertainment")}</span>
              <button type="button" aria-label={t("general.close")} onClick={() => setShowEntertainment(false)} className="flex items-center justify-center cursor-pointer"
                style={{ width: SPACE[6], height: SPACE[6], borderRadius: "999px", border: "none", background: theme.primaryLight, color: theme.primaryOn }}>
                <X size={26} />
              </button>
            </div>
            <div className="grid grid-cols-4" style={{ gap: gridGap }}>
              {hubItems.filter((h) => h.label !== "Education" && isHubItemVisible(h.label)).map((item) => (
                <div key={item.label} style={{ height: "190px" }}>
                  <HubCard
                    item={item}
                    onTap={(e) => handleTileTap(e, item.labelKey, t(item.labelKey), <HubIcon label={item.label} color={theme.primaryOn} />, lockedIds.has(item.labelKey), () => { setShowEntertainment(false); onOpenCategory?.(item.label); })}
                    onLongPress={() => handleTileLongPress(item.labelKey, t(item.labelKey), lockedIds.has(item.labelKey))}
                    isLocked={lockedIds.has(item.labelKey)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {lockMenu && (
        <AppLockMenu
          appId={lockMenu.replace("__open", "")}
          appName={t(lockMenu.replace("__open", ""))}
          isCurrentlyLocked={lockedIds.has(lockMenu.replace("__open", ""))}
          anchorRect={null}
          onClose={() => setLockMenu(null)}
          onRequestPinSetup={onRequestPinSetup || (() => {})}
          onOpenApp={lockMenu.endsWith("__open") 
            ? () => {
                const id = lockMenu.replace("__open", "");
                if (id === "service.shareFeedback") onOpenSurvey?.();
                const hub = hubItems.find(h => h.labelKey === id || h.label === id);
                if (hub) onOpenCategory?.(hub.label);
                const svc = serviceItems.find(s => s.label === id);
                if (svc) onOpenCategory?.(svc.label);
                const sc = shortcutItems.find(s => s.labelKey === id);
                if (sc) {
                  if (sc.labelKey === "shortcut.mirror" && onLaunchTool) onLaunchTool("mirror");
                  else if ((sc.url === "roomcontrol" || sc.url === "patientguide" || sc.url === "iptv") && onLaunchTool) onLaunchTool(sc.url);
                  else if (sc.url) openShortcutUrl(sc);
                }
              } 
            : undefined}
        />
      )}

      {tutorialTarget && (
        <AppLockTutorialOverlay
          target={tutorialTarget}
          onClose={() => setTutorialTarget(null)}
          onStartLockSetup={(id, name) => {
            setTutorialTarget(null);
            setSetupTarget({ id, name });
          }}
        />
      )}

      {setupTarget && (
        <AppLockSetupModal
          appId={setupTarget.id}
          appName={setupTarget.name}
          onClose={() => setSetupTarget(null)}
        />
      )}
    </div>
  );
}

/* ─── Right Column — shortcuts (default) or services (swapped) ─── */
export function ShortcutsColumn({ contained, onOpenSurvey, onLaunchTool, swapped, onRequestPinSetup, guestMode, portrait }: { contained?: boolean; onOpenSurvey?: () => void; onLaunchTool?: (id: string) => void; swapped?: boolean; onRequestPinSetup?: () => void; guestMode?: boolean;
  /** Portrait Home splits the rail in two: "shortcuts" is the same tiles in
   *  one row across its parent (More last when they don't fit); "feedback"
   *  is the Feedback card alone. Both fill their parent. */
  portrait?: { part: "shortcuts"; iconSize: number; small?: boolean; moreColumns?: number;
    /** Tiles in the row, More included when there are more shortcuts. */
    maxTiles?: number } | { part: "feedback"; compact?: boolean; small?: boolean } }) {
  const { theme } = useTheme();
  const { t } = useLocale();
  const lockedIds = useLockedApps();
  const { isGuest } = useGuestMode();
  const [lockMenu, setLockMenu] = useState<string | null>(null);
  const [tutorialTarget, setTutorialTarget] = useState<TargetTileInfo | null>(null);
  const [setupTarget, setSetupTarget] = useState<{ id: string; name: string } | null>(null);

  const shown = useShown();
  const feedbackShown = shown("feedback");
  const shortcutItems = getShortcutItems(theme.id, theme.patientGuidePdf).filter((s) => shown(SHORTCUT_SECTION[s.url] ?? ""));
  const visibleServices = serviceItems.filter((s) => shown(TILE_SECTION[s.label] ?? ""));
  const [guestPrompt, setGuestPrompt] = useState(false);
  const guestLocked = (label: string) => !!guestMode && GUEST_LOCKED_SERVICES.has(label);

  /* The rail holds 4 rows, 5 when there is no Feedback card under it. With more
     shortcuts, the last row becomes "More", which opens the rest in a panel —
     nothing is squeezed or dropped. */
  const RAIL_ROWS = (portrait?.part === "shortcuts" && portrait.maxTiles) || (feedbackShown ? 4 : 5);
  const overflow = shortcutItems.length > RAIL_ROWS;
  const moreItems = overflow ? shortcutItems.slice(RAIL_ROWS - 1) : [];
  const moreItem: ShortcutItem = { labelKey: "shortcut.more", icon: "", url: "__more", lucideIcon: LayoutGrid };
  const railItems = overflow ? [...shortcutItems.slice(0, RAIL_ROWS - 1), moreItem] : shortcutItems;
  const [showMore, setShowMore] = useState(false);
  useCoversHome(showMore);

  const launchShortcut = (item: ShortcutItem) => {
    if (item.labelKey === "shortcut.mirror" && onLaunchTool) onLaunchTool("mirror");
    else if ((item.url === "roomcontrol" || item.url === "patientguide" || item.url === "iptv") && onLaunchTool) onLaunchTool(item.url);
    else if (item.url) openShortcutUrl(item);
  };

  const handleTileTap = (
    e: React.MouseEvent<HTMLElement> | undefined,
    tileId: string,
    tileName: string,
    tileIcon: React.ReactNode,
    isLocked: boolean,
    onOpenApp: () => void
  ) => {
    if (isLocked) {
      setLockMenu(tileId + "__open");
    } else if (!isGuest && !hasSeenAppLockTutorial()) {
      const rect = e?.currentTarget ? e.currentTarget.getBoundingClientRect() : null;
      setTutorialTarget({
        id: tileId,
        name: tileName,
        icon: tileIcon,
        rect,
        onOpenOriginalApp: onOpenApp,
      });
    } else {
      onOpenApp();
    }
  };

  const handleTileLongPress = (tileId: string, tileName: string, isLocked: boolean) => {
    if (isGuest) return;
    if (isLocked) {
      setLockMenu(tileId);
    } else {
      setSetupTarget({ id: tileId, name: tileName });
    }
  };
  if (swapped) {
    return (
      <div className="flex flex-col h-full" style={{ gap: SPACE[3] }}>
        {/* Services section — matches hub grid height (flex-1) */}
        <div className="flex flex-col gap-6 flex-1 min-h-0 justify-end">
          {visibleServices.map((item) => (
            <div key={item.label} className="flex-1 min-h-0">
              <ServiceCard
                item={item}
                contained={contained}
                compact
                onTap={(e) => guestLocked(item.label) ? setGuestPrompt(true) : handleTileTap(e, item.label, t(item.labelKey), undefined, lockedIds.has(item.label), () => {})}
                onLongPress={() => { if (!guestLocked(item.label)) handleTileLongPress(item.label, t(item.labelKey), lockedIds.has(item.label)); }}
                isLocked={lockedIds.has(item.label)}
                guestLocked={guestLocked(item.label)}
              />
            </div>
          ))}
        </div>

        {/* Share Feedback — the bottom row's height, to line up with the service cards */}
        {feedbackShown && <div className="shrink-0" style={{ height: SERVICES_GRID.bottomRow }}>
          <SurveyCardFilled
            onOpen={(e) => guestMode ? setGuestPrompt(true) : handleTileTap(e, "service.shareFeedback", t("service.shareFeedback"), undefined, lockedIds.has("service.shareFeedback"), () => onOpenSurvey?.())}
            onLongPress={() => { if (!guestMode) handleTileLongPress("service.shareFeedback", t("service.shareFeedback"), lockedIds.has("service.shareFeedback")); }}
            isLocked={lockedIds.has("service.shareFeedback")}
            guestLocked={!!guestMode}
          />
        </div>}
        <GuestLoginPrompt visible={guestPrompt} onClose={() => setGuestPrompt(false)} />
        {lockMenu && (
          <AppLockMenu
            appId={lockMenu.replace("__open", "")}
            appName={t(lockMenu.replace("__open", ""))}
            isCurrentlyLocked={lockedIds.has(lockMenu.replace("__open", ""))}
            anchorRect={null}
            onClose={() => setLockMenu(null)}
            onRequestPinSetup={onRequestPinSetup || (() => {})}
            onOpenApp={lockMenu.endsWith("__open") ? () => {
              const id = lockMenu.replace("__open", "");
              if (id === "service.shareFeedback") onOpenSurvey?.();
              else onOpenSurvey?.(); // fallback
            } : undefined}
          />
        )}

        {tutorialTarget && (
          <AppLockTutorialOverlay
            target={tutorialTarget}
            onClose={() => setTutorialTarget(null)}
            onStartLockSetup={(id, name) => {
              setTutorialTarget(null);
              setSetupTarget({ id, name });
            }}
          />
        )}

        {setupTarget && (
          <AppLockSetupModal
            appId={setupTarget.id}
            appName={setupTarget.name}
            onClose={() => setSetupTarget(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" style={{ gap: SPACE[3] }}>
      {portrait?.part === "feedback" ? (
        <div className="flex-1 min-h-0">
          <SurveyCardFilled
            compact={portrait.compact}
            small={portrait.small}
            onOpen={(e) => guestMode ? setGuestPrompt(true) : handleTileTap(e, "service.shareFeedback", t("service.shareFeedback"), undefined, lockedIds.has("service.shareFeedback"), () => onOpenSurvey?.())}
            onLongPress={() => { if (!guestMode) handleTileLongPress("service.shareFeedback", t("service.shareFeedback"), lockedIds.has("service.shareFeedback")); }}
            isLocked={lockedIds.has("service.shareFeedback")}
            guestLocked={!!guestMode}
          />
        </div>
      ) : portrait?.part === "shortcuts" ? (
        /* The rail's card and tiles, as one row sharing its width. */
        <div
          className="flex flex-row flex-1 min-h-0"
          style={{
            backgroundColor: theme.engagementSurface,
            backgroundImage: theme.engagementCardGradient,
            borderRadius: theme.radiusCard,
            boxShadow: SHADOW.md,
            border: theme.engagementCardBorder,
            padding: SPACE[1],
            gap: 4,
          }}
        >
          {railItems.map((item) => (
            <div key={item.labelKey} className="flex-1 min-w-0">
              {item === moreItem ? (
                <ShortcutTileCompact item={item} iconSize={portrait.iconSize} small={portrait.small} onTap={() => setShowMore(true)} onLongPress={() => {}} isLocked={false} />
              ) : (
              <ShortcutTileCompact
                item={item}
                iconSize={portrait.iconSize} small={portrait.small}
                onTap={(e) => handleTileTap(e, item.labelKey, t(item.labelKey), undefined, lockedIds.has(item.labelKey), () => launchShortcut(item))}
                onLongPress={() => handleTileLongPress(item.labelKey, t(item.labelKey), lockedIds.has(item.labelKey))}
                isLocked={lockedIds.has(item.labelKey)}
              />
              )}
            </div>
          ))}
        </div>
      ) : (
      /* Shortcuts container — single white card behind all */
      <div
        className="flex flex-col gap-3 flex-1 min-h-0"
        style={{
          backgroundColor: contained ? "transparent" : theme.engagementSurface,
          backgroundImage: contained ? "none" : theme.engagementCardGradient,
          borderRadius: theme.radiusCard,
          boxShadow: contained ? "none" : SHADOW.md,
          border: contained ? "none" : theme.engagementCardBorder,
          padding: "16px",
        }}
      >
        {/* Vertical tiles — each row keeps its own height (148, shrinking only
            if the rail is short). Fewer shortcuts leave space at the bottom
            rather than stretching the rows. */}
        <div className="flex flex-col gap-2 flex-1">
          {railItems.map((item) => (
            <div key={item.labelKey} className="min-h-0" style={{ flex: "0 1 148px" }}>
            {item === moreItem ? (
              <ShortcutTileCompact item={item} onTap={() => setShowMore(true)} onLongPress={() => {}} isLocked={false} />
            ) : (
            <ShortcutTileCompact
              item={item}
              onTap={(e) => handleTileTap(e, item.labelKey, t(item.labelKey), undefined, lockedIds.has(item.labelKey), () => launchShortcut(item))}
              onLongPress={() => handleTileLongPress(item.labelKey, t(item.labelKey), lockedIds.has(item.labelKey))}
              isLocked={lockedIds.has(item.labelKey)}
            />
            )}
            </div>
          ))}
        </div>
      </div>
      )}

      {showMore && (
        <div
          className="fixed inset-0 z-[9000] flex items-center justify-center"
          onClick={() => setShowMore(false)}
          style={{ backgroundColor: theme.overlay, backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
        >
          {/* Same panel anatomy as the weather panel: icon, title and a
              line under it, close, a divider, then the content. */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col overflow-hidden"
            style={{ backgroundColor: theme.surface, borderRadius: theme.radiusXl, boxShadow: SHADOW.xl, border: theme.cardBorder, maxWidth: "calc(100% - 32px)" }}
          >
            <div className="flex items-center gap-4" style={{ padding: "26px 32px", borderBottom: `1px solid ${theme.borderSubtle}` }}>
              <div
                className="flex items-center justify-center shrink-0"
                style={{ width: 56, height: 56, borderRadius: theme.radiusMd, backgroundColor: theme.primarySubtle }}
              >
                <LayoutGrid size={28} color={theme.primaryOn} strokeWidth={2} />
              </div>
              <div className="flex-1 min-w-0">
                <h2 style={{ ...TEXT_STYLE.sectionTitle, color: theme.textHeading, margin: 0 }}>{t("shortcut.moreTitle")}</h2>
                <p style={{ ...TEXT_STYLE.body, color: theme.textMuted, margin: "2px 0 0" }}>{t("shortcut.moreSubtitle")}</p>
              </div>
              <button
                onClick={() => setShowMore(false)}
                aria-label={t("general.close")}
                className="flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
                style={{ width: 56, height: 56, borderRadius: theme.radiusFull, backgroundColor: theme.tileInactiveBg, border: "none", outline: "none" }}
              >
                <X size={26} color={theme.textHeading} strokeWidth={2.2} />
              </button>
            </div>
            {/* Up to 3 rows show, plus the top of a 4th peeking out so it's
                clear the list scrolls. */}
            <div
              className="grid overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:hidden"
              style={{ gridTemplateColumns: `repeat(${Math.min(moreItems.length, (portrait?.part === "shortcuts" && portrait.moreColumns) || 4)}, minmax(0, 200px))`, gap: SPACE[2], padding: SPACE[4], maxHeight: 148 * 3 + 16 * 3 + 56 + 64, overscrollBehavior: "contain", scrollbarWidth: "none" }}
            >
              {moreItems.map((item) => (
                <div key={item.labelKey} style={{ height: 148 }}>
                  <ShortcutTileCompact
                    item={item}
                    onTap={(e) => handleTileTap(e, item.labelKey, t(item.labelKey), undefined, lockedIds.has(item.labelKey), () => { setShowMore(false); launchShortcut(item); })}
                    onLongPress={() => handleTileLongPress(item.labelKey, t(item.labelKey), lockedIds.has(item.labelKey))}
                    isLocked={lockedIds.has(item.labelKey)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Survey — separate card, same height as services row (190px). */}
      {!portrait && feedbackShown && (
        <div className="shrink-0" style={{ height: SERVICES_GRID.bottomRow }}>
          <SurveyCardFilled
            onOpen={(e) => guestMode ? setGuestPrompt(true) : handleTileTap(e, "service.shareFeedback", t("service.shareFeedback"), undefined, lockedIds.has("service.shareFeedback"), () => onOpenSurvey?.())}
            onLongPress={() => { if (!guestMode) handleTileLongPress("service.shareFeedback", t("service.shareFeedback"), lockedIds.has("service.shareFeedback")); }}
            isLocked={lockedIds.has("service.shareFeedback")}
            guestLocked={!!guestMode}
          />
        </div>
      )}
      <GuestLoginPrompt visible={guestPrompt} onClose={() => setGuestPrompt(false)} />
      {lockMenu && (
        <AppLockMenu
          appId={lockMenu.replace("__open", "")}
          appName={t(lockMenu.replace("__open", ""))}
          isCurrentlyLocked={lockedIds.has(lockMenu.replace("__open", ""))}
          anchorRect={null}
          onClose={() => setLockMenu(null)}
          onRequestPinSetup={onRequestPinSetup || (() => {})}
          onOpenApp={lockMenu.endsWith("__open") ? () => {
            const id = lockMenu.replace("__open", "");
            if (id === "service.shareFeedback") onOpenSurvey?.();
            else {
              const sc = shortcutItems.find(s => s.labelKey === id);
              if (sc) {
                if (sc.labelKey === "shortcut.mirror" && onLaunchTool) onLaunchTool("mirror");
                else if ((sc.url === "roomcontrol" || sc.url === "patientguide" || sc.url === "iptv") && onLaunchTool) onLaunchTool(sc.url);
                else if (sc.url) openShortcutUrl(sc);
              }
            }
          } : undefined}
        />
      )}

      {tutorialTarget && (
        <AppLockTutorialOverlay
          target={tutorialTarget}
          onClose={() => setTutorialTarget(null)}
          onStartLockSetup={(id, name) => {
            setTutorialTarget(null);
            setSetupTarget({ id, name });
          }}
        />
      )}

      {setupTarget && (
        <AppLockSetupModal
          appId={setupTarget.id}
          appName={setupTarget.name}
          onClose={() => setSetupTarget(null)}
        />
      )}
    </div>
  );
}

/* ─── Quick Actions Row — horizontal stack for bottom row ─── */
export function QuickActionsRow({ vertical, contained, onOpenSurvey, onRequestPinSetup }: { vertical?: boolean; contained?: boolean; onOpenSurvey?: () => void; onRequestPinSetup?: () => void }) {
  const { t } = useLocale();
  const lockedIds = useLockedApps();
  const [lockMenu, setLockMenu] = useState<string | null>(null);

  return (
    <div className={`flex flex-col gap-3 ${vertical ? "h-full" : "shrink-0"}`}>
      <div
        className={vertical ? "flex flex-col gap-3 flex-1" : "grid grid-cols-4 gap-3"}
        style={vertical ? undefined : { height: "110px" }}
      >
        {serviceItems.map((item) => (
          <ServiceCard
            key={item.label}
            item={item}
            square={vertical}
            contained={contained}
            onTap={() => {
              if (lockedIds.has(item.label)) setLockMenu(item.label + "__open");
            }}
            onLongPress={() => setLockMenu(item.label)}
            isLocked={lockedIds.has(item.label)}
          />
        ))}
        {vertical && (
          <SurveyCard
            square
            contained={contained}
            onOpen={() => {
              if (lockedIds.has("service.survey")) setLockMenu("service.survey__open");
              else onOpenSurvey?.();
            }}
            onLongPress={() => setLockMenu("service.survey")}
            isLocked={lockedIds.has("service.survey")}
          />
        )}
      </div>
      {lockMenu && (
        <AppLockMenu
          appId={lockMenu.replace("__open", "")}
          appName={t(lockMenu.replace("__open", ""))}
          isCurrentlyLocked={lockedIds.has(lockMenu.replace("__open", ""))}
          anchorRect={null}
          onClose={() => setLockMenu(null)}
          onRequestPinSetup={onRequestPinSetup || (() => {})}
          onOpenApp={lockMenu.endsWith("__open") ? () => {
            const id = lockMenu.replace("__open", "");
            if (id === "service.survey") onOpenSurvey?.();
          } : undefined}
        />
      )}
    </div>
  );
}

/* ─── V3 Hub Grid: 2 cols × 4 rows for left sidebar ─── */
const v3HubOrder = [
  hubItems[3], hubItems[7],  // Games, Education
  hubItems[0], hubItems[2],  // Media, Social
  hubItems[1], hubItems[5],  // Reading, Internet
  hubItems[4], hubItems[6],  // Meeting, Tools
];

export function HubGridCompact({ 
  onOpenCategory,
  visibility = DEFAULT_VISIBILITY,
  onRequestPinSetup
}: { 
  onOpenCategory?: (key: string) => void;
  visibility?: SectionVisibility;
  onRequestPinSetup?: () => void;
}) {
  const { t } = useLocale();
  const shown = useShown();
  const lockedIds = useLockedApps();
  const [lockMenu, setLockMenu] = useState<string | null>(null);

  const isHubItemVisible = (label: string) => {
    if (label === "Media") return visibility.show_iptv;
    if (label === "Reading") return visibility.show_resources;
    return shown(TILE_SECTION[label] ?? "");
  };

  return (
    <div className="grid grid-cols-2 gap-3 flex-1 min-h-0">
      {v3HubOrder.filter((item) => isHubItemVisible(item.label)).map((item) => (
          <HubCard
            key={item.label}
            item={item}
            onTap={() => {
              if (lockedIds.has(item.labelKey)) setLockMenu(item.labelKey + "__open");
              else onOpenCategory?.(item.label);
            }}
            onLongPress={() => setLockMenu(item.labelKey)}
            isLocked={lockedIds.has(item.labelKey)}
          />
      ))}
      {lockMenu && (
        <AppLockMenu
          appId={lockMenu.replace("__open", "")}
          appName={t(lockMenu.replace("__open", ""))}
          isCurrentlyLocked={lockedIds.has(lockMenu.replace("__open", ""))}
          anchorRect={null}
          onClose={() => setLockMenu(null)}
          onRequestPinSetup={onRequestPinSetup || (() => {})}
          onOpenApp={lockMenu.endsWith("__open") ? () => {
            const id = lockMenu.replace("__open", "");
            const hub = hubItems.find(h => h.labelKey === id);
            if (hub) onOpenCategory?.(hub.label);
          } : undefined}
        />
      )}
    </div>
  );
}

/* ─── V3 Service Cards Row: standalone bottom row ─── */
export function ServiceCardsRow({
  onOpenCategory,
  visibility = DEFAULT_VISIBILITY,
  onRequestPinSetup,
  guestMode,
  onOpenSurvey
}: {
  onOpenCategory?: (key: string) => void;
  visibility?: SectionVisibility;
  onRequestPinSetup?: () => void;
  /** Guest session — personalized services move to the sidebar's locked card. */
  guestMode?: boolean;
  onOpenSurvey?: () => void;
}) {
  const { t } = useLocale();
  const lockedIds = useLockedApps();
  const [lockMenu, setLockMenu] = useState<string | null>(null);

  const shown = useShown();
  const [guestPrompt, setGuestPrompt] = useState(false);
  const guestLocked = (label: string) => !!guestMode && GUEST_LOCKED_SERVICES.has(label);

  const isServiceVisible = (label: string) => {
    if (label === "Consultation") return visibility.show_care_plan;
    if (label === "Order Food" && !visibility.show_food_menu) return false;
    if (label === "Call") return visibility.show_care_team;
    return shown(TILE_SECTION[label] ?? "");
  };
  const visibleServices = serviceItems.filter((item) => isServiceVisible(item.label));

  return (
    <div className="grid shrink-0 items-center" style={{ gridTemplateColumns: `repeat(${visibleServices.length || 1}, minmax(0, 1fr))`, gap: SERVICES_GRID.tileGap, height: SERVICES_GRID.bottomRow }}>
      {visibleServices.map((item) => (
          <ServiceCard
            key={item.label}
            item={item}
            onTap={() => {
              if (guestLocked(item.label)) setGuestPrompt(true);
              else if (lockedIds.has(item.label)) setLockMenu(item.label + "__open");
              else onOpenCategory?.(item.label);
            }}
            onLongPress={() => { if (!guestLocked(item.label)) setLockMenu(item.label); }}
            isLocked={lockedIds.has(item.label)}
            guestLocked={guestLocked(item.label)}
          />
      ))}
      <GuestLoginPrompt visible={guestPrompt} onClose={() => setGuestPrompt(false)} />
      {lockMenu && (
        <AppLockMenu
          appId={lockMenu.replace("__open", "")}
          appName={t(lockMenu.replace("__open", ""))}
          isCurrentlyLocked={lockedIds.has(lockMenu.replace("__open", ""))}
          anchorRect={null}
          onClose={() => setLockMenu(null)}
          onRequestPinSetup={onRequestPinSetup || (() => {})}
          onOpenApp={lockMenu.endsWith("__open") ? () => {
            const id = lockMenu.replace("__open", "");
            if (id === "service.shareFeedback") onOpenSurvey?.();
            const svc = serviceItems.find(s => s.label === id);
            if (svc) onOpenCategory?.(svc.label);
          } : undefined}
        />
      )}
    </div>
  );
}
