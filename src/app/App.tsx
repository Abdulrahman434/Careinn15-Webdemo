import { Fragment, useEffect, useState, useCallback, useMemo, useRef, lazy, Suspense, type CSSProperties } from "react";
import { getAuthorizedCards, getNurseCardUid } from "./utils/nfc";
import { isTvDevice } from "./utils/deviceDetect";
import { ThemeProvider, useTheme, TYPE_SCALE, WEIGHT, SHADOW, SPACE, PHONE_TYPE_SCALE, CompactRadii } from "./components/ThemeContext";
import { AttractPanel } from "./components/attract/AttractPanel";
import { IptvChannels } from "./components/IptvChannels";
import { useSipCallState } from "./utils/androidBridge";
import { useLocale, translateWithLocale } from "./components/i18n";
import { TopBar } from "./components/TopBar";
import { NewsTicker } from "./components/NewsTicker";
import { PatientGreeting } from "./components/PatientGreeting";
import { HeroGallery } from "./components/HeroGallery";
import { GuestCareMeCard } from "./components/GuestHome";
import { ServicesGrid, ShortcutsColumn, HubGridCompact, ServiceCardsRow } from "./components/ServicesGrid";
import { useCmsHospital, useCmsSectionVisibility } from '../lib/useCmsContent';
import { CareMe, CareMeExpanded } from "./components/CareMe";
import { IdleScreen } from "./components/IdleScreen";
import CiHomescreen from "../imports/CiHomescreen";
import KidsHomescreen from "./components/KidsHomescreen";
import SpotlightHomescreen from "./components/SpotlightHomescreen";
import PortraitHome from "./components/PortraitHome";
import { RippleStyles } from "./components/useRipple";
import { AppLauncher } from "./components/AppLauncher";
import { SurveyModal } from "./components/SurveyModal";
const PdfReaderModal = lazy(() => import("./components/PdfReaderModal").then((m) => ({ default: m.PdfReaderModal })));
import { UpdateBanner } from "./components/UpdateBanner";
import { ContinueCard } from "./components/ContinueCard";
import { CLASSIC } from "./components/homeLayout";
import { MediaViewerModal } from "./components/MediaViewerModal";
import { AboutUs } from "./components/AboutUs";
import { SettingsPanel } from "./components/SettingsPanel";
import { RemoteControl } from "./components/RemoteControl";
import { NotificationsPanel } from "./components/NotificationsPanel";
import { AppTour } from "./components/AppTour";
import { CallScreen } from "./components/CallScreen";
import { AutoCarousel } from "./components/AutoCarousel";
import fakeehSymbol from "../assets/7b9b440667ca2ce8678111ec37e1fb104ae88026.webp";
import caremedicalicon from "../assets/caremedicalicon.webp";
import careinnliteVideo from "../assets/careinnlite.mp4";
const HospitalConfigurator = lazy(() => import("./components/HospitalConfigurator").then((m) => ({ default: m.HospitalConfigurator })));
import { ThemeAppearanceDialog } from "./components/ThemeAppearanceDialog";
import { TasbihScreenSaver } from "./components/TasbihScreenSaver";
import { VideoScreenSaver } from "./components/VideoScreenSaver";
import { AmbientScreenSaver } from "./components/AmbientScreenSaver";
import { MomentsScreenSaver } from "./components/MomentsScreenSaver";
import { MomentsHeroCard } from "./components/MomentsHeroCard";
import { PatientGuideModal } from "./components/PatientGuideModal";
import { LazyScreenFallback } from "./components/LazyScreenFallback";
import { PatientPreferenceForm } from "./components/PatientPreferenceForm";
import { FoodOrdering } from "./components/FoodOrdering";
import { NeedSomething } from "./components/NeedSomething";
import { OrderProvider, useOrders } from "./components/OrderStore";
import { ToastProvider } from "./components/ToastNotifications";
import { ImageNotice, imageAdFor, adNumberOf } from "./components/ImageNotice";
import { WeatherPanel } from "./components/WeatherPanel";
import { dueReminder, reminderText, alreadyFired, markFired } from "./components/mealReminders";
import { windowClock } from "./components/orderWindow";
import { AuthProvider, useAuth } from "./components/AuthContext";
import { PasswordGate } from "./components/PasswordGate";
import { HospitalBroadcast, SAMPLE_BROADCAST } from "./components/HospitalBroadcast";
import type { BroadcastNotification } from "./components/HospitalBroadcast";
const MemoryGame = lazy(() => import("./components/games/MemoryGame").then((m) => ({ default: m.MemoryGame })));
const TicTacToeGame = lazy(() => import("./components/games/TicTacToeGame").then((m) => ({ default: m.TicTacToeGame })));
const SlidingPuzzleGame = lazy(() => import("./components/games/SlidingPuzzleGame").then((m) => ({ default: m.SlidingPuzzleGame })));
const ColorMatchGame = lazy(() => import("./components/games/ColorMatchGame").then((m) => ({ default: m.ColorMatchGame })));
const PatternMemoryGame = lazy(() => import("./components/games/PatternMemoryGame").then((m) => ({ default: m.PatternMemoryGame })));
const EmojiMatchGame = lazy(() => import("./components/games/EmojiMatchGame").then((m) => ({ default: m.EmojiMatchGame })));
const SimonSaysGame = lazy(() => import("./components/games/SimonSaysGame").then((m) => ({ default: m.SimonSaysGame })));
const WordSearchGame = lazy(() => import("./components/games/WordSearchGame").then((m) => ({ default: m.WordSearchGame })));
const ReactionTimeGame = lazy(() => import("./components/games/ReactionTimeGame").then((m) => ({ default: m.ReactionTimeGame })));
const BrainMathGame = lazy(() => import("./components/games/BrainMathGame").then((m) => ({ default: m.BrainMathGame })));
const TriviaQuizGame = lazy(() => import("./components/games/TriviaQuizGame").then((m) => ({ default: m.TriviaQuizGame })));
const ImageJigsawGame = lazy(() => import("./components/games/ImageJigsawGame").then((m) => ({ default: m.ImageJigsawGame })));
const WordChainGame = lazy(() => import("./components/games/WordChainGame").then((m) => ({ default: m.WordChainGame })));
const CalculatorTool = lazy(() => import("./components/tools/CalculatorTool").then((m) => ({ default: m.CalculatorTool })));
const NotesTool = lazy(() => import("./components/tools/NotesTool").then((m) => ({ default: m.NotesTool })));
import { RemindersTool, DEFAULT_REMINDERS, parseReminderTime } from "./components/tools/RemindersTool";
import type { Reminder } from "./components/tools/RemindersTool";

const StopwatchTool = lazy(() => import("./components/tools/StopwatchTool").then((m) => ({ default: m.StopwatchTool })));
const UnitConverterTool = lazy(() => import("./components/tools/UnitConverterTool").then((m) => ({ default: m.UnitConverterTool })));
const BreathingTool = lazy(() => import("./components/tools/BreathingTool").then((m) => ({ default: m.BreathingTool })));
const WhiteboardTool = lazy(() => import("./components/tools/WhiteboardTool").then((m) => ({ default: m.WhiteboardTool })));
const MirrorTool = lazy(() => import("./components/tools/MirrorTool").then((m) => ({ default: m.MirrorTool })));
const RoomControl = lazy(() => import("./components/RoomControl").then((m) => ({ default: m.RoomControl })));

import { getPrayerStatus, PRAYER_NAMES, formatPrayerTime } from "./utils/prayerUtils";
import { Prayer } from "adhan";
type PrayerValue = (typeof Prayer)[keyof typeof Prayer];
type PrayerKey = Exclude<PrayerValue, typeof Prayer.Sunrise>;
import { isAccountSet } from "./lib/accountAuth";
import { useNetworkStatus } from "./lib/networkStatus";
import { AccountLockScreen } from "./components/AccountLockScreen";
import { OfflineBanner } from "./components/OfflineBanner";
import { useGuestMode, guestModeStore } from "./lib/guestMode";
import { CareMePinDialog } from "./components/CareMePinDialog";
import { Lock, Megaphone, AlertTriangle, X } from "lucide-react";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import {
  fetchAppPackages, invalidatePackagesCache, fetchPatientForDevice,
  fetchDeviceAlerts, getSeenAlertIds, markAlertSeen,
  markAllAlertsSeen, DeviceAlert
} from "./lib/hospitalApi";
import { nurseActions, useNurseStore } from "./components/NurseDataStore";
import { getDeviceInfo } from "./utils/androidBridge";
import { recordLaunch, recordBuiltInLeft, clearActivity, RESUMABLE_GAMES, RESUMABLE_TOOLS } from "./lib/continueActivity";
import { OnboardingWizard } from "./components/OnboardingWizard";
import { isOnboardingComplete } from "./lib/onboardingStore";
import { startDataLifecycleWatchers } from "./lib/dataLifecycle";
import { matchBinding } from "./lib/handsetConfig";
import { CanvasSizeProvider, canvasSize } from "./lib/canvasSize";
import { sip, iptv, _getIptvChannels, _getIptvPlayingId, isAndroidApp, IptvChannel } from "./utils/androidBridge";


/* A portrait screen gets its own 1080×1920 canvas rather than the landscape
   one shrunk to fit: text, buttons and keypads keep the same physical size.
   "careinn-orientation" ("portrait" | "landscape", set from My Account →
   Layout Mode) forces one for demos; unset follows the screen's shape.
   Changes broadcast as "orientation-changed". */
const ORIENTATION_KEY = "careinn-orientation";

function readPortrait(): boolean {
  let forced: string | null = null;
  try { forced = localStorage.getItem(ORIENTATION_KEY); } catch { /* storage blocked */ }
  if (forced === "portrait") return true;
  if (forced === "landscape") return false;
  return window.innerHeight > window.innerWidth;
}

function useIsPortrait(): boolean {
  const [portrait, setPortrait] = useState(readPortrait);
  useEffect(() => {
    const update = () => setPortrait(readPortrait());
    window.addEventListener("resize", update);
    window.addEventListener("orientation-changed", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientation-changed", update);
    };
  }, []);
  return portrait;
}

function useViewportSize() {
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", update);
    /* Mobile Safari resizes the visible area as its toolbars show and hide. */
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, []);
  return size;
}

function useScreenScale(DESIGN_W: number, DESIGN_H: number) {
  const getScale = useCallback(() => {
    const isTV = isTvDevice();

    if (!isTV) {
      // Standard laptop/desktop browser or touch tablet kiosk:
      // Exactly scale to the available inner window dimensions
      const sx = window.innerWidth / DESIGN_W;
      const sy = window.innerHeight / DESIGN_H;
      return Math.min(sx, sy);
    }

    // TV set-top boxes (STBs running Android kiosk app with DPR=2 viewport bugs)
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(
      window.innerWidth,
      window.innerWidth * dpr,
      window.screen?.width || 0,
      document.documentElement?.clientWidth || 0
    );
    const h = Math.max(
      window.innerHeight,
      window.innerHeight * dpr,
      window.screen?.height || 0,
      document.documentElement?.clientHeight || 0
    );

    const sx = w / DESIGN_W;
    const sy = h / DESIGN_H;
    const scale = Math.min(sx, sy);
    return Math.max(0.5, Math.min(2.0, scale));
  }, [DESIGN_W, DESIGN_H]);

  const [scale, setScale] = useState(getScale);

  useEffect(() => {
    setScale(getScale());
    const t1 = setTimeout(() => setScale(getScale()), 100);
    const t2 = setTimeout(() => setScale(getScale()), 500);
    const t3 = setTimeout(() => setScale(getScale()), 1500);

    const onResize = () => setScale(getScale());
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener("resize", onResize);
    };
  }, [getScale]);

  return scale;
}

const isToday = (dateStr: string | null | undefined): boolean => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return false;

  const today = new Date();
  return d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();
};

const isBeforeToday = (dateStr: string | null | undefined): boolean => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0); // start of today
  return d.getTime() < today.getTime();
};

/** Screensaver idle delay: ten minutes, for every hospital and every screen.
 *  The onboarding and settings choice is no longer read — the delay is set
 *  here, not per device. */
const SCREENSAVER_TIMEOUT_MS = 10 * 60_000;
const getScreensaverTimeoutMs = (): number => SCREENSAVER_TIMEOUT_MS;

const getSavedLayoutMode = (): 1 | 2 | 3 | 4 | 5 => {
  try {
    const v = localStorage.getItem('careinn-layout-mode');
    return v === '2' ? 2 : v === '3' ? 3 : v === '4' ? 4 : v === '5' ? 5 : 1;
  } catch {
    return 1;
  }
};

/* The content behind each hospital notice, by textKey.
 *
 * Lifted out of the tap handler so that marking everything read can build the
 * same acknowledged cards the popup would have. A notice the patient never
 * opened still has a title and a body; it just had nobody to ask for them. */
function hospitalNoticeContent(patientGuidePdf?: string) {
  const map: Record<string, {
    title: { en: string, ar: string },
    body: { en: string, ar: string },
    priority: "info" | "warning" | "urgent",
    cta?: { en: string; ar: string },
    ctaAction?: "open-url" | "open-survey" | "open-pdf" | "open-image" | "open-video",
    ctaUrl?: string,
    ctaSurveyId?: string
  }> = {
    "notif.ctaSurvey": {
      title: { en: "Feedback Survey", ar: "استطلاع الرأي" },
      body: {
        en: "We would love to hear your feedback on our nursing care services. Please tap below to open the survey.",
        ar: "يسعدنا معرفة رأيكم حول خدمات التمريض. يرجى الضغط أدناه لفتح الاستبيان."
      },
      priority: "info",
      cta: { en: "Start Survey", ar: "بدء الاستبيان" },
      ctaAction: "open-survey",
      ctaSurveyId: "survey"
    },
    "notif.ctaPdf": {
      title: { en: "Patient Guide PDF", ar: "دليل المريض PDF" },
      body: {
        en: "Learn more about our services, hospital rules, and your rights by reading our PDF guide.",
        ar: "تعرف على المزيد حول خدماتنا وقواعد المستشفى وحقوقك من خلال قراءة دليل PDF."
      },
      priority: "info",
      cta: { en: "Open Guide", ar: "افتح الدليل" },
      ctaAction: "open-pdf",
      /* The hospital's own guide, not CareInn's deck. This notice says
         "our services, hospital rules, and your rights", which is the
         patient guide the ward hands out — the same file the Patient
         Guide shortcut opens. Brands without one keep the CareInn book. */
      ctaUrl: patientGuidePdf || "/pdfs/CareInn15.pdf"
    },
    "notif.ctaImage": {
      title: { en: "Healthy Meal Options", ar: "خيارات وجبات صحية" },
      body: {
        en: "Take a look at today's recommended healthy diet chart prepared by our nutritionists.",
        ar: "ألقِ نظرة على مخطط النظام الغذائي الصحي الموصى به اليوم والمعد من قبل أخصائيي التغذية لدينا."
      },
      priority: "info",
      cta: { en: "View Chart", ar: "عرض المخطط" },
      ctaAction: "open-image",
      ctaUrl: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&auto=format&fit=crop"
    },
    "notif.ctaVideo": {
      title: { en: "CareInn Presentation", ar: "عرض كيرإن" },
      body: {
        en: "Watch our hospital introductory presentation video highlighting patient care standards.",
        ar: "شاهد فيديو العرض التعريفي لمستشفانا الذي يسلط الضوء على معايير رعاية المرضى."
      },
      priority: "warning",
      cta: { en: "Play Video", ar: "تشغيل الفيديو" },
      ctaAction: "open-video",
      ctaUrl: careinnliteVideo
    },
    "notif.ctaUrl": {
      title: { en: "Hospital Website", ar: "موقع المستشفى الإلكتروني" },
      body: {
        en: "Visit our general medical resource hub on the web for detailed articles and health tips.",
        ar: "قم بزيارة مركز الموارد الطبية العام الخاص بنا على الويب للحصول على مقالات مفصلة ونصائح صحية."
      },
      priority: "info",
      cta: { en: "Visit Website", ar: "زيارة الموقع" },
      ctaAction: "open-url",
      ctaUrl: "https://www.google.com"
    }
  };
  return map;
}

function BedsideScreen() {
  const { patientAdmitted, setPatientAdmitted, theme, darkMode, switchConfig, prayerAlarm, layout2Theme, setLocale, setDarkMode, setPrayerAlarm } = useTheme();
  const { isFullAccess, lockedHospitalId } = useAuth();
  const { t, locale, isRTL, dir, fontFamily } = useLocale();
  const { orders } = useOrders();
  const isOnline = useNetworkStatus();

  const [bypassOffline, setBypassOffline] = useState(false);

  useEffect(() => {
    if (isOnline) {
      setBypassOffline(false);
    }
  }, [isOnline]);

  const handleBypassOffline = () => {
    setBypassOffline(true);
    setOpenCategory(null);
    setShowSurvey(false);
    setShowAboutUs(false);
    setShowSettings(false);
    setShowNotifications(false);
    setShowTasbih(false);
    setShowConfigurator(false);
    setShowCareMeExpanded(false);
    setShowCall(false);
    setShowFoodOrder(false);
    setShowBlankPage(false);
    setShowIptv(false);
    setActiveGame(null);
    setActiveTool(null);
  };

  const isTV = isTvDevice();
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  /* ── Auto-switch hospital config based on login password ── */
  const hasAppliedConfig = useRef(false);
  useEffect(() => {
    if (lockedHospitalId && !hasAppliedConfig.current) {
      switchConfig(lockedHospitalId);
      hasAppliedConfig.current = true;
    }
  }, [lockedHospitalId, switchConfig]);

  const [connectionError, setConnectionError] = useState(false);

  useEffect(() => {
    // Pre-fetch packages on startup so AppLauncher loads instantly
    fetchAppPackages();

    const syncPatient = () => {
      const info = getDeviceInfo();
      const serial = info?.serial || "";
      if (!serial) {
        nurseActions.setHisConnected(false);
        setConnectionError(true);
        return;
      }

      fetchPatientForDevice(serial)
        .then(result => {
          if (result) {
            const p = result.patient;
            const newAdmitRef = result.location.admit_data || "";
            const newMrn = (p.mrn || result.location.patient_id || "").trim();

            // Current admission reference — the onboarding wizard binds
            // its completion record to this value
            setCurrentAdmitRef(newAdmitRef || null);

            // Store device group for alert filtering
            deviceGroupRef.current = result.location.group?.id || null;
            fetchAlerts();

            const lastAdmitRef = localStorage.getItem("careinn-last-admit-ref") || "";
            const lastMrn = localStorage.getItem("careinn-last-mrn") || "";

            const isNewA01 =
              Boolean(newMrn || newAdmitRef) &&
              Boolean(lastMrn || lastAdmitRef) &&
              (newMrn.toLowerCase() !== lastMrn.toLowerCase() || newAdmitRef !== lastAdmitRef);

            const patientPayload = {
              name: p.name || undefined,
              nameAr: p.nameAr || undefined,
              mrn: newMrn || undefined,
              room: p.room || undefined,
              bed: p.bed || undefined,
              sex: p.sex || undefined,
              dob: p.dob || undefined,
              age: p.age || undefined,
              admissionDate: p.admissionDate || undefined,
              dischargeDate: p.dischargeDate || undefined,
            };

            if (isNewA01) {
              nurseActions.resetStoreForNewPatient(patientPayload);
            } else {
              nurseActions.updatePatientFromApi(patientPayload);
            }

            if (newMrn) {
              localStorage.setItem("careinn-active-mrn-passcode", newMrn.toLowerCase());
              localStorage.setItem("careinn-last-mrn", newMrn);
            }
            if (newAdmitRef) {
              localStorage.setItem("careinn-last-admit-ref", newAdmitRef);
            }

            nurseActions.setHisConnected(true, !!result.isFallback);
            setConnectionError(false);
          } else {
            nurseActions.setHisConnected(false);
            setConnectionError(true);
          }
        })
        .catch(() => {
          nurseActions.setHisConnected(false);
          setConnectionError(true);
        });
    };

    syncPatient();

    // Re-check connection and patient data every 30 seconds (back and forth)
    const intervalId = setInterval(syncPatient, 30000);

    // Re-fetch when server changes
    const handler = () => {
      invalidatePackagesCache();
      fetchAppPackages();
      syncPatient();
    };
    window.addEventListener("api-config-changed", handler);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener("api-config-changed", handler);
    };
  }, []);

  // Close AppLauncher when kiosk app returns to foreground
  useEffect(() => {
    const handler = () => setOpenCategory(null);
    window.addEventListener("kiosk-resumed", handler);
    return () => window.removeEventListener("kiosk-resumed", handler);
  }, []);
  const [showSurvey, setShowSurvey] = useState(false);
  const [surveyInitialPath, setSurveyInitialPath] = useState<"hub" | "survey" | "concern" | "appreciation">("hub");
  const [ctaPdfConfig, setCtaPdfConfig] = useState<{ url: string; title: string } | null>(null);
  const [ctaMediaConfig, setCtaMediaConfig] = useState<{ type: "image" | "video"; url: string; title: string; images?: string[]; index?: number; origin?: { x: number; y: number } } | null>(null);
  const [showAboutUs, setShowAboutUs] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifTrigger, setNotifTrigger] = useState(0);
  const [showTour, setShowTour] = useState(false);
  const [showWelcomeSlideshow, setShowWelcomeSlideshow] = useState(false);
  /* The login screen's welcome reel, replayed from the ? on the welcome card. */
  const [showReel, setShowReel] = useState(false);
  const [showTasbih, setShowTasbih] = useState(false);
  const [tourDismissed, setTourDismissed] = useState(() => {
    try {
      return localStorage.getItem("hbs-tour-seen") === "1";
    } catch {
      return false;
    }
  });
  const [layoutMode, setLayoutMode] = useState<1 | 2 | 3 | 4 | 5>(getSavedLayoutMode);
  /* Portrait is Layout 1 only; the other layouts keep their landscape canvas. */
  const screenPortrait = useIsPortrait();
  const portrait = screenPortrait && layoutMode === 1;
  /* A real portrait screen gets a canvas with the screen's own shape, laid
     out at a fixed width and scaled to the screen's width, so every element
     keeps the same size relative to the others on any device:
       phones   one-column phone layout, 440 wide (a phone narrower than that
                shows it scaled down, a wider one at true size);
       tablets  the 1080-wide bedside layout — the bedside screen in
                proportion, not bedside-sized text on a narrower page.
     Portrait forced on a wide window shows the 1080×1920 bedside screen
     scaled to fit. */
  const viewport = useViewportSize();
  const fluid = portrait && viewport.h > viewport.w;
  const PHONE_W = 440;
  const fluidScale = viewport.w < PHONE_W ? viewport.w / PHONE_W : viewport.w < 700 ? 1 : viewport.w / 1080;
  const DESIGN_W = !portrait ? 1920 : fluid ? Math.round(viewport.w / fluidScale) : 1080;
  const DESIGN_H = !portrait ? 1080 : fluid ? Math.round(viewport.h / fluidScale) : 1920;
  const scale = useScreenScale(DESIGN_W, DESIGN_H);
  /* Internal pages read the canvas size (useCanvasSize) to stack in portrait. */
  const canvasSizeValue = useMemo(() => canvasSize(DESIGN_W, DESIGN_H), [DESIGN_W, DESIGN_H]);
  /* Phones and tablets (a portrait screen under the bedside's 1080): the
     smaller radius scale. Their canvas is scaled down to the screen, and the
     bedside radii turn their cards into pills. The bedside screen keeps its own. */
  const handheld = fluid && viewport.w < 1080;
  const PhoneRadii = handheld ? CompactRadii : Fragment;
  const [showConfigurator, setShowConfigurator] = useState(false);
  const [showThemeAppearance, setShowThemeAppearance] = useState(false);

  /* ── First-run onboarding + data lifecycle ── */
  const [showOnboarding, setShowOnboarding] = useState(
    () => localStorage.getItem("careinn-onboarding-complete") !== "true"
  );
  const [currentAdmitRef, setCurrentAdmitRef] = useState<string | null>(
    () => localStorage.getItem("careinn-onboarding-admit-ref")
  );

  // Full reset back to a factory-fresh session: revert in-memory settings
  // to their defaults (storage was already wiped by clearEverything) and
  // reopen the wizard at Welcome. When the admission watcher triggers this
  // it passes the NEW admission ref so the fresh session binds to it.
  const forceOnboarding = useCallback((newAdmitRef?: string | null) => {
    if (newAdmitRef !== undefined) setCurrentAdmitRef(newAdmitRef);
    setLocale("en");
    setDarkMode(false);
    setPrayerAlarm(true);
    setShowSettings(false);
    setShowOnboarding(true);
  }, [setLocale, setDarkMode, setPrayerAlarm]);

  // Manual "Clear everything" from Settings dispatches this event.
  useEffect(() => {
    const handler = () => forceOnboarding();
    window.addEventListener("careinn-force-onboarding", handler);
    return () => window.removeEventListener("careinn-force-onboarding", handler);
  }, [forceOnboarding]);

  // "Setup your Preferences" from My Preferences re-opens the wizard WITHOUT
  // clearing anything — the wizard pre-fills current choices from storage.
  useEffect(() => {
    const handler = () => {
      setShowSettings(false);
      setShowOnboarding(true);
    };
    window.addEventListener("careinn-open-onboarding", handler);
    return () => window.removeEventListener("careinn-open-onboarding", handler);
  }, []);

  // Admission-change watcher + daily/24h-idle clear policies (kiosk only).
  useEffect(() => {
    if (!isAndroidApp()) return;
    const serial = getDeviceInfo()?.serial;
    if (!serial) return;
    return startDataLifecycleWatchers(serial, forceOnboarding);
  }, [forceOnboarding]);

  useEffect(() => {
    const handleLayoutModeChange = () => setLayoutMode(getSavedLayoutMode());
    window.addEventListener('layout-mode-changed', handleLayoutModeChange);
    window.addEventListener('storage', handleLayoutModeChange);
    return () => {
      window.removeEventListener('layout-mode-changed', handleLayoutModeChange);
      window.removeEventListener('storage', handleLayoutModeChange);
    };
  }, []);
  const [isLocked, setIsLocked] = useState(false);
  const [openAccountDirectly, setOpenAccountDirectly] = useState(false);
  /* CareMe's "Nurse View" shortcut asks for the care-team PIN, which lives in
     the Settings panel — and that panel is only mounted while Settings is
     open, so the event it fires had nobody to hear it. App opens the panel and
     tells it to go straight to the PIN. */
  const [openCareTeamDirectly, setOpenCareTeamDirectly] = useState(false);

  const [showCareMeExpanded, setShowCareMeExpanded] = useState(false);
  const [showCareMePinDialog, setShowCareMePinDialog] = useState(false);
  const [lockMenuApp, setLockMenuApp] = useState<string | null>(null);

  const lockActiveRef = useRef(false);

  // Note: Existing history back/push logic for normal overlays at line 174 
  // is still needed for non-lock overlays, but we've integrated popstate above.
  const { isGuest, careMeUnlocked } = useGuestMode();
  /* Separate from useGuestMode() above, which is the screensaver lock-screen
   * guest. This one is the session entered via "Continue as Guest" on the
   * access-code screen, and it drives the guest home dashboard. */
  const { isGuest: guestSession } = useAuth();
  const [showCall, setShowCall] = useState(false);
  const [showFoodOrder, setShowFoodOrder] = useState(false);
  const [showNeedSomething, setShowNeedSomething] = useState(false);
  const [needSomethingInitialTab, setNeedSomethingInitialTab] = useState<"request" | "report" | "mine" | undefined>(undefined);
  const [foodOrderInitialView, setFoodOrderInitialView] = useState<"order" | "my-orders" | undefined>(undefined);
  const [activeCareRole, setActiveCareRole] = useState<"nurse" | "doctor" | null>(null);
  const [layoutVersion, setLayoutVersion] = useState<1 | 2 | 3>(1);
  /* Layout 5: Fajr switches the hub grid to Entertainment + Education cards. */
  // Saved on the device under "careinn-moments-grouped".
  const [momentsGrouped, setMomentsGrouped] = useState(() => { try { return localStorage.getItem("careinn-moments-grouped") === "true"; } catch { return false; } });
  useEffect(() => { try { localStorage.setItem("careinn-moments-grouped", String(momentsGrouped)); } catch { /* ignore */ } }, [momentsGrouped]);
  /* Layout 5 grouped look: Asr swaps which comes first, the services row or the Entertainment/Education cards. Saved under "careinn-moments-groups-first". */
  const [groupsFirst, setGroupsFirst] = useState(() => { try { return localStorage.getItem("careinn-moments-groups-first") === "true"; } catch { return false; } });
  useEffect(() => { try { localStorage.setItem("careinn-moments-groups-first", String(groupsFirst)); } catch { /* ignore */ } }, [groupsFirst]);
  const [showWeather, setShowWeather] = useState(false);
  const [activeBroadcast, setActiveBroadcast] = useState<BroadcastNotification | null>(null);
  const [activeImageAd, setActiveImageAd] = useState<{ src: string; alt: string } | null>(null);
  const [acknowledgedBroadcasts, setAcknowledgedBroadcasts] = useState<BroadcastNotification[]>([]);
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<string | null>(null);
  /* A Moments card's action (screensaver and Layout 5) → the bedside screen for that CareInn service. */
  const openMomentService = (key: string) => {
    const open: Record<string, () => void> = {
      careme: () => setShowCareMeExpanded(true),
      call: () => setShowCall(true),
      "meal-ordering": () => setShowFoodOrder(true),
      feedback: () => setShowSurvey(true),
      "patient-services": () => setShowNeedSomething(true),
      "about-hospital": () => setShowAboutUs(true),
      education: () => { if (theme.patientGuidePdf) setActiveTool("patientguide"); },
      weather: () => setShowWeather(true),
      settings: () => setShowSettings(true),
    };
    open[key]?.();
  };
  /* The game the Continue card opened, which loads its save without asking. */
  const [autoResumeGame, setAutoResumeGame] = useState<string | null>(null);
  /* Leaving a game or tool by any path (Home, Back, Escape, its own close)
     leaves the Continue card behind if it has progress saved; opening one
     replaces whatever the card held. Only the resumable ones: a quick look at
     Room Control or the Calculator leaves the card as it was. */
  const prevGameRef = useRef<string | null>(null);
  useEffect(() => {
    const prev = prevGameRef.current;
    prevGameRef.current = activeGame;
    if (prev === activeGame) return;
    if (prev) setAutoResumeGame(null);
    if (prev && RESUMABLE_GAMES.includes(prev)) recordBuiltInLeft("game", prev);
    if (activeGame && RESUMABLE_GAMES.includes(activeGame)) clearActivity();
  }, [activeGame]);
  const prevToolRef = useRef<string | null>(null);
  useEffect(() => {
    const prev = prevToolRef.current;
    prevToolRef.current = activeTool;
    if (prev === activeTool) return;
    const tools: readonly string[] = RESUMABLE_TOOLS;
    if (prev && tools.includes(prev)) recordBuiltInLeft("tool", prev);
    if (activeTool && tools.includes(activeTool)) clearActivity();
  }, [activeTool]);
  const [showPreferenceForm, setShowPreferenceForm] = useState(false);
  const [showBlankPage, setShowBlankPage] = useState(false);
  const [showIptv, setShowIptv] = useState(false);
  /* The IPTV shortcut tile launches as a tool; it opens the IPTV screen. */
  useEffect(() => { if (activeTool === "iptv") { setActiveTool(null); setShowIptv(true); } }, [activeTool]);


  /* Tomorrow's meals, reminded on the hour.
   *
   * The kitchen's window is the whole of the patient's chance to choose: it
   * opens in the afternoon and shuts at eight, and nothing they do after that
   * changes tomorrow's tray. So the screen speaks up when the window opens,
   * again on each hour while meals are still unchosen, once more when the last
   * hour starts, and once when it has shut on something.
   *
   * Every reminder is fired at most once, remembered across reloads — see
   * mealReminders.ts — and the whole set goes quiet the moment all three of
   * tomorrow's meals are with the kitchen. */
  const mealClock = useCallback(
    (hour: number) => windowClock(hour).toLocaleTimeString(
      locale === "ar" ? "ar" : locale === "ur" ? "ur-PK" : "en-US",
      { hour: "numeric", minute: "2-digit", hour12: true },
    ),
    [locale],
  );

  useEffect(() => {
    const check = () => {
      /* Not while they are on the meal screen: the reminder would be telling
         someone already ordering to go and order. It is not consumed either —
         the next tick after they leave will still find it due. */
      if (showFoodOrder) return;
      const due = dueReminder(new Date(), orders as any[]);
      if (!due || alreadyFired(due.slot)) return;
      markFired(due.slot);
      const { title, body } = reminderText(due, t, mealClock);
      /* A Hospital Notice, like every other notice: "Order Now" opens Meal
         Ordering. Text is already in the screen's language, so it fills both
         slots. */
      const orderNow = t("toast.meal.orderNow");
      setBroadcastQueue((prev) => [...prev, {
        id: `meal-reminder-${due.slot}`,
        title: { en: title, ar: title },
        body: { en: body, ar: body },
        priority: "info",
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
        createdAt: Date.now(),
        cta: { en: orderNow, ar: orderNow },
        ctaAction: "open-meal-ordering",
      }]);
    };
    check();
    const id = setInterval(check, 60 * 1000);
    return () => clearInterval(id);
  }, [orders, t, mealClock, showFoodOrder]);

  // Queue of immediate alerts to show as broadcast popups
  const [broadcastQueue, setBroadcastQueue] = useState<BroadcastNotification[]>([]);

  const [apiNotifications, setApiNotifications] = useState<DeviceAlert[]>([]);

  const getHardcodedUnreadCount = useCallback(() => {
    try {
      const seenRaw = localStorage.getItem("careinn-seen-hardcoded");
      const hiddenRaw = localStorage.getItem("careinn-hidden-hardcoded");
      const seen = new Set(JSON.parse(seenRaw ?? "[]"));
      const hidden = new Set(JSON.parse(hiddenRaw ?? "[]"));

      const initialUnreadIds = ["cta-survey", "cta-pdf", "cta-image", "cta-video", "cta-url",
        ...[1, 2].filter((k) => imageAdFor(theme.id, locale, k)).map((k) => `cta-ad-${k}`)];
      return initialUnreadIds.filter(id => !seen.has(id) && !hidden.has(id)).length;
    } catch {
      return 5;
    }
  }, [notifTrigger, theme.id, locale]);

  const getUnreadCount = useCallback(() => {
    const seen = getSeenAlertIds();
    const activeUnseenApi = apiNotifications.filter(a => !seen.has(a.id));

    const activeApiCount = activeUnseenApi.filter(a => {
      const createdBeforeToday = isBeforeToday(a.createdAt);
      const modifiedToday = isToday(a.updatedAt);
      return !(createdBeforeToday && !modifiedToday);
    }).length;

    const laterCount = acknowledgedBroadcasts.filter(b => (b.isLater || b.isMissed) && !b.acknowledgedAt && !b.clearedAt).length;

    return getHardcodedUnreadCount() + activeApiCount + laterCount;
  }, [apiNotifications, notifTrigger, getHardcodedUnreadCount, acknowledgedBroadcasts]);

  const deviceGroupRef = useRef<number | null>(null);
  const appStartRef = useRef(Date.now());

  const fetchAlerts = useCallback(async () => {
    // Prevent fetching during tour or for the first minute of a fresh entry
    const isFirstEntry = !tourDismissed;
    const timeSinceStart = Date.now() - appStartRef.current;
    if (showTour || (isFirstEntry && timeSinceStart < 60000)) return;

    const alerts = await fetchDeviceAlerts();
    if (!alerts.length) {
      setApiNotifications([]);
      return;
    }

    const seen = getSeenAlertIds();
    const deviceGroupId = deviceGroupRef.current ?? 1;

    const relevant = alerts.filter(a =>
      a.groupIds.length === 0 ||
      a.groupIds.includes(deviceGroupId)
    );

    setApiNotifications(relevant);

    const unseen = relevant.filter(a => !seen.has(a.id));

    // Auto-mark outdated alerts as seen so they never trigger and don't clutter the unseen count
    const outdatedAlerts = unseen.filter(a => {
      const createdBeforeToday = isBeforeToday(a.createdAt);
      const modifiedToday = isToday(a.updatedAt);
      return createdBeforeToday && !modifiedToday;
    });

    if (outdatedAlerts.length > 0) {
      const outdatedIds = outdatedAlerts.map(a => a.id);
      markAllAlertsSeen(outdatedIds);
      outdatedIds.forEach(id => seen.add(id));
    }

    // Now re-filter unseen so we only work with the valid ones
    const activeUnseen = unseen.filter(a => !seen.has(a.id));

    // Immediate alerts
    const immediate = activeUnseen.filter(a => a.sendImmediately);

    if (immediate.length > 0) {
      const broadcasts: BroadcastNotification[] = immediate.map(a => ({
        id: `alert-${a.id}`,
        type: "announcement" as const,
        priority: "urgent" as const,
        title: { en: a.titleEn, ar: a.titleAr },
        body: { en: a.bodyEn, ar: a.bodyAr },
        icon: "megaphone",
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
        createdAt: Date.now(),
      }));
      setBroadcastQueue(prev => [...prev, ...broadcasts]);
      markAllAlertsSeen(immediate.map(a => a.id));
    }

    // Scheduled alerts that are due or overdue
    const now = new Date();
    const dueSoon = activeUnseen.filter(a => {
      if (a.status !== "scheduled" || !a.scheduledAt) return false;
      const scheduledTime = new Date(a.scheduledAt);
      const diffMs = now.getTime() - scheduledTime.getTime();
      // Show if scheduled time has reached or passed
      return diffMs >= 0;
    });

    if (dueSoon.length > 0) {
      const broadcasts: BroadcastNotification[] = dueSoon.map(a => ({
        id: `alert-${a.id}`,
        type: "announcement" as const,
        priority: "warning" as const,
        title: { en: a.titleEn, ar: a.titleAr },
        body: { en: a.bodyEn, ar: a.bodyAr },
        icon: "megaphone",
        timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
        createdAt: Date.now(),
      }));
      setBroadcastQueue(prev => [...prev, ...broadcasts]);
      markAllAlertsSeen(dueSoon.map(a => a.id));
    }
  }, [locale, showTour]);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 60_000);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  // Immediately check for alerts when tour finishes
  useEffect(() => {
    if (!showTour) {
      fetchAlerts();
    }
  }, [showTour, fetchAlerts]);

  /* Only process the queue if the tour is NOT active AND the user has at least
     seen/skipped the tour once. Notices never stack: the newest one takes the
     screen, and whatever it displaces (the notice already showing, or older
     ones still waiting) goes to the notifications panel as Check Later. */
  useEffect(() => {
    if (showTour || !tourDismissed || broadcastQueue.length === 0) return;
    const next = broadcastQueue[broadcastQueue.length - 1];
    const displaced = [...(activeBroadcast ? [activeBroadcast] : []), ...broadcastQueue.slice(0, -1)];
    if (displaced.length > 0) {
      if (activeBroadcast?.type === "prayer" && azanAudioRef.current) {
        azanAudioRef.current.pause();
        azanAudioRef.current.currentTime = 0;
      }
      const later = displaced.reverse().map((b) => ({ ...b, isLater: true, acknowledgedAt: undefined }));
      setAcknowledgedBroadcasts((prev) => [...later, ...prev].slice(0, MAX_ACKNOWLEDGED_BROADCASTS));
      setNotifTrigger((p) => p + 1);
    }
    setActiveBroadcast(next);
    setBroadcastQueue([]);
  }, [activeBroadcast, broadcastQueue, showTour, tourDismissed]);

  // Check for expired/missed notifications every 2 seconds
  useEffect(() => {
    const checkExpiredNotifications = () => {
      const now = Date.now();
      const TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes

      // 1. Check active broadcast
      if (activeBroadcast && activeBroadcast.createdAt) {
        if (now - activeBroadcast.createdAt > TIMEOUT_MS) {
          if (azanAudioRef.current) {
            azanAudioRef.current.pause();
            azanAudioRef.current.currentTime = 0;
          }
          const missedNotif: BroadcastNotification = { ...activeBroadcast, isLater: true };
          setActiveBroadcast(null);
          setAcknowledgedBroadcasts(prev =>
            [missedNotif, ...prev].slice(0, MAX_ACKNOWLEDGED_BROADCASTS));
        }
      }

      // 2. Check queue
      setBroadcastQueue(prevQueue => {
        const expired: BroadcastNotification[] = [];
        const active: BroadcastNotification[] = [];

        prevQueue.forEach(item => {
          if (item.createdAt && now - item.createdAt > TIMEOUT_MS) {
            expired.push({ ...item, isLater: true });
          } else {
            active.push(item);
          }
        });

        if (expired.length > 0) {
          setAcknowledgedBroadcasts(prev =>
            [...expired, ...prev].slice(0, MAX_ACKNOWLEDGED_BROADCASTS));
        }

        return active;
      });
    };

    const interval = setInterval(checkExpiredNotifications, 2000);
    return () => clearInterval(interval);
  }, [activeBroadcast]);

  const anyOtherOverlayOpen = !!(
    openCategory || showSurvey || showAboutUs || showSettings ||
    showNotifications || showTour || showConfigurator ||
    showCareMeExpanded || showCall || showFoodOrder || showNeedSomething || activeBroadcast ||
    showIptv || showCareMePinDialog || lockMenuApp ||
    ctaPdfConfig || ctaMediaConfig || activeGame || activeTool
  );
  const anyOverlayOpen = anyOtherOverlayOpen || showTasbih;
  /* The screen the patient is on, as one value. A closed update notice waits
     for this to change before it reloads. */
  const screenKey = JSON.stringify([
    openCategory, activeGame, activeTool, lockMenuApp, showSurvey, showAboutUs,
    showSettings, showNotifications, showCareMeExpanded, showCall, showFoodOrder,
    showNeedSomething, showIptv, showPreferenceForm, !!ctaPdfConfig, !!ctaMediaConfig,
  ]);

  const [iptvOsd, setIptvOsd] = useState<{
    name: string;
    nameAr: string;
    logo: string;
    index: number;   // e.g. "Channel 5 of 55"
    total: number;
  } | null>(null);
  const osdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showChannelOsd = useCallback((channel: IptvChannel) => {
    if (osdTimerRef.current) clearTimeout(osdTimerRef.current);
    const channels = _getIptvChannels();
    const idx = channels.findIndex(c => c.id === channel.id);
    setIptvOsd({
      name: channel.name,
      nameAr: channel.nameAr ?? channel.name,
      logo: channel.logo ?? "",
      index: idx + 1,
      total: channels.length,
    });
    osdTimerRef.current = setTimeout(() => {
      setIptvOsd(null);
    }, 2500);
  }, []);


  const handleGoHome = useCallback(() => {
    setOpenCategory(null);
    setShowSurvey(false);
    setShowAboutUs(false);
    setShowSettings(false);
    setShowNotifications(false);
    setShowTour(false);
    setShowTasbih(false);
    setShowConfigurator(false);
    setShowCareMeExpanded(false);
    setShowCall(false);
    setShowFoodOrder(false);
    setShowNeedSomething(false);
    setNeedSomethingInitialTab(undefined);
    setCtaPdfConfig(null);
    setCtaMediaConfig(null);
    setActiveBroadcast(null);
    setActiveGame(null);
    setActiveTool(null);
    setShowIptv(false);
    setActiveCareRole(null);
  }, []);

  // ── Security & History Management ──

  // Global monitoring for Android and security gates
  useEffect(() => {
    window.__isLockActive = () => lockActiveRef.current;
    return () => { delete (window as any).__isLockActive; };
  }, []);

  useEffect(() => {
    lockActiveRef.current =
      isLocked ||
      showCareMePinDialog ||
      !!lockMenuApp ||
      (showTasbih && isAccountSet());
  }, [isLocked, showCareMePinDialog, lockMenuApp, showTasbih]);

  // Initialize history state once on mount
  useEffect(() => {
    window.history.pushState({ careinnLock: true }, "");
  }, []);

  // FIX 2: Block browser back navigation when lock is active
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (lockActiveRef.current) {
        // Lock is active — push state back immediately
        window.history.pushState({ careinnLock: true }, "");

        // If on Tasbih with an account set, transition to lock screen instead of home
        if (showTasbih && isAccountSet()) {
          setIsLocked(true);
          setShowTasbih(false);
        }
        return;
      }

      // If no lock, but an overlay is open, close it (existing logic)
      if (anyOverlayOpen) {
        isPopping.current = true;
        handleGoHome();
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [anyOverlayOpen, handleGoHome]);

  const lastOverlayState = useRef(false);
  const isPopping = useRef(false);

  // Replaced by unified popstate effect above

  useEffect(() => {
    if (anyOverlayOpen && !lastOverlayState.current) {
      window.history.pushState({ overlay: true }, "");
    } else if (!anyOverlayOpen && lastOverlayState.current) {
      if (!isPopping.current) {
        try { window.history.back(); } catch (e) { console.error(e); }
      }
    }
    lastOverlayState.current = anyOverlayOpen;
    isPopping.current = false;
  }, [anyOverlayOpen]);

  // --- Idle Timer for Tasbih Screen Saver ---
  useEffect(() => {
    let idleTimer: ReturnType<typeof setTimeout>;

    const startTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        // Only show if no other overlays are open
        if (!anyOtherOverlayOpen) {
          setShowTasbih(true);
        }
      }, getScreensaverTimeoutMs());
    };

    const handleUserActivity = () => {
      startTimer();
    };

    // Removed 'click' and 'keypress' (keydown is sufficient) to prevent bubbling issues
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];

    events.forEach(evt => window.addEventListener(evt, handleUserActivity));

    // Re-arm with the new delay when the onboarding wizard / settings
    // change the screensaver timeout preference
    window.addEventListener("screensaver-timeout-changed", handleUserActivity);

    // Initial start
    startTimer();

    return () => {
      events.forEach(evt => window.removeEventListener(evt, handleUserActivity));
      window.removeEventListener("screensaver-timeout-changed", handleUserActivity);
      clearTimeout(idleTimer);
    };
  }, [anyOtherOverlayOpen]);

  // Re-lock CareMe whenever the screensaver appears in guest mode
  useEffect(() => {
    if (showTasbih) {
      guestModeStore.relockCareMe();
    }
  }, [showTasbih]);



  // Dismiss screen saver if any other overlay opens (e.g. call or broadcast)
  useEffect(() => {
    if (anyOtherOverlayOpen && showTasbih) {
      setShowTasbih(false);
    }
  }, [anyOtherOverlayOpen, showTasbih]);



  /* ── SIP Call State Integration ── */
  const { callState: sipCallState } = useSipCallState();
  useEffect(() => {
    if (!isAndroidApp()) return;
    if (sipCallState === 'IncomingReceived' && !showCall) {
      setShowCall(true);
    }
  }, [sipCallState, showCall]);

  useEffect(() => {
    // Pre-fetch IPTV channels so handset channel switching works 
    // immediately without the user having to open the TV page first
    if (isAndroidApp()) {
      iptv.fetchChannels();
    }
  }, []);

  /* ── CMS Integration ── */
  const cmsHospital = useCmsHospital();
  const visibilityCms = useCmsSectionVisibility(cmsHospital.data?.documentId);
  const v = visibilityCms.data ?? {
    show_iptv: true,
    show_care_plan: true,
    show_about_us: true,
    show_prayer_times: true,
    show_food_menu: true,
    show_resources: true,
    show_care_team: true,
  };

  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);
  const [reminders, setReminders] = useState<Reminder[]>(DEFAULT_REMINDERS);


  /* ── Prayer Monitoring / Azan Alarm ── */
  const lastPrayerRef = useRef<PrayerValue>(Prayer.None);
  const azanAudioRef = useRef<HTMLAudioElement | null>(null);

  const handlePrayerTimeReached = useCallback((pKey: PrayerValue) => {
    if (!pKey || pKey === Prayer.None || pKey === Prayer.Sunrise || !PRAYER_NAMES[pKey]) {
      console.warn("[prayer] Skipping alarm/notification for unmapped prayer key:", pKey);
      return;
    }
    const prayerNameEn = translateWithLocale(PRAYER_NAMES[pKey], "en");
    const prayerNameAr = translateWithLocale(PRAYER_NAMES[pKey], "ar");


    // 1. Queue Broadcast (will show after tour if active)
    setBroadcastQueue(prev => [...prev, {
      id: "prayer-" + Date.now(),
      type: "prayer",
      title: {
        en: `${prayerNameEn} Prayer Time`,
        ar: `حان الآن موعد أذان ${prayerNameAr}`
      },
      body: {
        en: `Now it is time for the ${prayerNameEn} prayer.`,
        ar: `يرجى التوجه لأداء فريضة ${prayerNameAr} كما في الموعد المحدد.`
      },
      priority: "info",
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
      createdAt: Date.now(),
    }]);

    // 2. Play Azan if alarm enabled
    if (prayerAlarm && azanAudioRef.current) {
      azanAudioRef.current.currentTime = 0;
      azanAudioRef.current.play().catch(e => console.error("Azan play failed:", e));
    }
  }, [prayerAlarm, t]);

  useEffect(() => {
    const loadAzan = () => {
      const audio = new Audio("https://www.islamcan.com/audio/adhan/azan20.mp3");
      audio.preload = "auto";
      audio.onerror = (e) => console.error("Azan Audio Load Error:", e);
      azanAudioRef.current = audio;
    };
    loadAzan();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const status = getPrayerStatus(now, theme.location);

      // Check if a prayer has just started
      if (status.current !== Prayer.None && status.current !== lastPrayerRef.current) {
        // TRICK: Only trigger if the previous one wasn't None (prevents double trigger on load)
        if (lastPrayerRef.current !== Prayer.None) {
          // Only trigger if we are within 5 minutes of the actual prayer start time.
          // This prevents delayed alerts if the device was asleep or offline.
          const timeDiffMs = Math.abs(now.getTime() - (status.currentTime?.getTime() ?? 0));
          if (timeDiffMs < 5 * 60 * 1000) {
            handlePrayerTimeReached(status.current);
          } else {
            console.log(`[prayer] Skipping delayed prayer notification for ${status.current}. Time difference: ${Math.round(timeDiffMs / 1000)}s`);
          }
        }
        lastPrayerRef.current = status.current;
      } else if (lastPrayerRef.current === Prayer.None) {
        // Initial load
        lastPrayerRef.current = status.current;
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [prayerAlarm, theme.location, handlePrayerTimeReached]);

  /* ── Reminder Push Notification Timer (runs persistently) ── */
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();

      setReminders((prev) => {
        let changed = false;
        const next = prev.map((r) => {
          if (!r.pushNotify || r.completed || r.notified) return r;

          const parsed = parseReminderTime(r.time);
          if (!parsed) return r;

          if (parsed.hour === currentHour && parsed.minute === currentMinute) {
            changed = true;

            const catEmoji =
              r.category === "medication" ? "💊" : r.category === "appointment" ? "🏥" : "📌";

            setBroadcastQueue(prev => [...prev, {
              id: "reminder-" + r.id + "-" + Date.now(),
              type: "general",
              title: {
                en: `${catEmoji} Reminder`,
                ar: `${catEmoji} تذكير`,
              },
              body: {
                en: r.title,
                ar: r.title,
              },
              priority: r.category === "medication" ? "warning" : "info",
              timestamp: new Date().toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
              }),
              createdAt: Date.now(),
            }]);

            return { ...r, notified: true };
          }
          return r;
        });
        return changed ? next : prev;
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 15000);
    return () => clearInterval(interval);
  }, []);


  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const handleBroadcastAcknowledge = useCallback((id: string, actionType: "read" | "later" | "skip" = "read") => {
    if (azanAudioRef.current) {
      azanAudioRef.current.pause();
      azanAudioRef.current.currentTime = 0;
    }

    setActiveBroadcast((prev) => {
      if (prev && prev.id === id) {
        const nowStr = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
        const acknowledged = {
          ...prev,
          isLater: actionType === "later",
          acknowledgedAt: actionType === "later" ? undefined : nowStr,
          // Answered again from history — it belongs on the main list again.
          clearedAt: undefined,
        };
        // Schedule outside state updater
        setTimeout(() => {
          setAcknowledgedBroadcasts((list) =>
            [acknowledged, ...list].slice(0, MAX_ACKNOWLEDGED_BROADCASTS));
          setNotifTrigger((p) => p + 1);

          // Meal reminder: "Order Now" opens Meal Ordering
          if (actionType === "read" && prev.ctaAction === "open-meal-ordering") {
            setFoodOrderInitialView(undefined);
            setShowFoodOrder(true);
          }

          // Handle CTA Actions if present and user clicked "read" (main CTA button)
          else if (actionType === "read" && (prev.ctaAction || prev.ctaUrl)) {
            const url = prev.ctaUrl || "";
            let action = prev.ctaAction;

            // Auto-detect CTA action based on file extensions if set to open-url
            if (!action || action === "open-url") {
              const lowerUrl = url.toLowerCase();
              if (lowerUrl.endsWith(".pdf")) {
                action = "open-pdf";
              } else if (
                lowerUrl.endsWith(".png") ||
                lowerUrl.endsWith(".jpg") ||
                lowerUrl.endsWith(".jpeg") ||
                lowerUrl.endsWith(".gif") ||
                lowerUrl.endsWith(".webp")
              ) {
                action = "open-image";
              } else if (
                lowerUrl.endsWith(".mp4") ||
                lowerUrl.endsWith(".webm") ||
                lowerUrl.endsWith(".ogg") ||
                lowerUrl.endsWith(".mov")
              ) {
                action = "open-video";
              } else {
                action = "open-url";
              }
            }

            const titleText = prev.title.en || "View Media";

            if (action === "open-pdf" && url) {
              setCtaPdfConfig({ url, title: titleText });
            } else if (action === "open-image" && url) {
              setCtaMediaConfig({ type: "image", url, title: titleText });
            } else if (action === "open-video" && url) {
              setCtaMediaConfig({ type: "video", url, title: titleText });
            } else if (action === "open-survey") {
              const initialPath = (prev.ctaSurveyId === "survey" || prev.ctaSurveyId === "concern" || prev.ctaSurveyId === "appreciation")
                ? (prev.ctaSurveyId as any)
                : "hub";
              setSurveyInitialPath(initialPath);
              setShowSurvey(true);
            } else if (action === "open-url" && url) {
              recordLaunch({ kind: "url", id: url, name: titleText, nameAr: prev.title.ar || undefined });
              window.open(url, "_blank", "noopener,noreferrer");
            }
          }
        }, 0);
      }
      return null;
    });
  }, []);

  const handleMaghribTap = useCallback(() => {
    setBroadcastQueue(prev => [...prev, {
      ...SAMPLE_BROADCAST,
      id: "broadcast-" + Date.now(),
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
      createdAt: Date.now(),
    }]);
  }, []);

  /* MARK ALL AS READ
   *
   * The popup a notice opens in offers exactly two answers — Acknowledge and
   * Check Later — so those are the only two states a notice can end in, and
   * the plain rows underneath are simply ones nobody has opened yet. This
   * button answers all of them at once, with the first of the two.
   *
   * It settles Check Later as well. The bell counts those, so leaving them
   * meant pressing a button labelled "mark ALL as read" and watching the
   * badge stay lit — which teaches a patient to stop believing the badge,
   * and the badge is how the ward reaches them. Nothing is discarded: every
   * notice is still in the list, still readable, still re-openable. */
  const handleMarkAllRead = useCallback((notifs: any[]) => {
    const nowStr = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
    const content = hospitalNoticeContent(theme.patientGuidePdf);

    const answered: BroadcastNotification[] = notifs.map((n) => {
      if (String(n.id).startsWith("api-")) {
        const alertId = parseInt(String(n.id).replace("api-", ""));
        const orig = apiNotifications.find(a => a.id === alertId);
        return {
          id: n.id,
          type: "announcement",
          priority: "warning",
          title: { en: orig?.titleEn ?? n.titleText ?? "", ar: orig?.titleAr ?? n.titleText ?? "" },
          body:  { en: orig?.bodyEn  ?? n.bodyText  ?? "", ar: orig?.bodyAr  ?? n.bodyText  ?? "" },
          timestamp: n.time,
          createdAt: Date.now(),
          acknowledgedAt: nowStr,
        };
      }
      const d = content[n.textKey] || {
        title: { en: "Hospital Notification", ar: "إشعار من المستشفى" },
        body: { en: "You have a new update from the medical staff.", ar: "لديك تحديث جديد من الطاقم الطبي." },
        priority: "info" as const,
      };
      return {
        id: "notif-popup-" + n.id,
        title: d.title,
        body: d.body,
        priority: d.priority,
        timestamp: n.time,
        createdAt: Date.now(),
        cta: d.cta,
        ctaAction: d.ctaAction,
        ctaUrl: d.ctaUrl,
        ctaSurveyId: d.ctaSurveyId,
        acknowledgedAt: nowStr,
      };
    });

    setAcknowledgedBroadcasts((list) => {
      const settled = list.map(b =>
        (b.isLater || b.isMissed) && !b.acknowledgedAt
          ? { ...b, isLater: false, isMissed: false, acknowledgedAt: nowStr }
          : b);
      const already = new Set(settled.map(b => b.id));
      const fresh = answered.filter(b => !already.has(b.id));
      return [...fresh, ...settled].slice(0, MAX_ACKNOWLEDGED_BROADCASTS);
    });
    setNotifTrigger(p => p + 1);
  }, [apiNotifications, theme.patientGuidePdf]);

  const handleNotificationClick = useCallback((notif: any) => {
    // 0. Hospital Broadcast Notifications (acknowledged or read later)
    if (notif.priority && notif.title && notif.body) {
      setAcknowledgedBroadcasts(prev => prev.filter(b => b.id !== notif.id));
      setActiveBroadcast(notif);
      setShowNotifications(false);
      setNotifTrigger(prev => prev + 1);
      return;
    }

    // 1. API Notifications
    if (notif.id.startsWith("api-")) {
      const alertId = parseInt(notif.id.replace("api-", ""));
      markAlertSeen(alertId);
      setNotifTrigger(prev => prev + 1);

      // Find original alert in apiNotifications to preserve correct localized values
      const originalAlert = apiNotifications.find(a => a.id === alertId);
      const titleEn = originalAlert?.titleEn ?? notif.titleText ?? "";
      const titleAr = originalAlert?.titleAr ?? notif.titleText ?? "";
      const bodyEn = originalAlert?.bodyEn ?? notif.bodyText ?? "";
      const bodyAr = originalAlert?.bodyAr ?? notif.bodyText ?? "";

      // Show as active broadcast popup immediately by bypassing the queue
      setActiveBroadcast({
        id: notif.id,
        type: "announcement",
        priority: "warning",
        title: {
          en: titleEn,
          ar: titleAr
        },
        body: {
          en: bodyEn,
          ar: bodyAr
        },
        icon: "megaphone",
        timestamp: notif.time || new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
        createdAt: Date.now(),
      });
      setShowNotifications(false);
      return;
    }

    // 2. Hardcoded Notifications
    const seenKey = "careinn-seen-hardcoded";
    try {
      const raw = localStorage.getItem(seenKey);
      const seen = new Set(JSON.parse(raw ?? "[]"));
      seen.add(notif.id);
      localStorage.setItem(seenKey, JSON.stringify([...seen]));
      setNotifTrigger(prev => prev + 1);
    } catch (e) {
      console.error(e);
    }
    // Image-only notification: the picture on its own, no notice card
    const adNumber = adNumberOf(notif.id);
    if (adNumber !== null) {
      const ad = imageAdFor(theme.id, locale, adNumber);
      if (ad) {
        setActiveImageAd(ad);
        setShowNotifications(false);
        return;
      }
    }

    // Map textKey to realistic broadcast content
    const contentMap = hospitalNoticeContent(theme.patientGuidePdf);

    const details = contentMap[notif.textKey] || {
      title: { en: "Hospital Notification", ar: "إشعار من المستشفى" },
      body: { en: "You have a new update from the medical staff.", ar: "لديك تحديث جديد من الطاقم الطبي." },
      priority: "info"
    };

    /* Shown, not queued — the same bypass the API branch above already makes.
       The queue is for broadcasts that ARRIVE: one landing mid-tour waits its
       turn, which is why draining it is gated on tourDismissed. A tap is not
       an arrival. Queued, a patient who had not dismissed the tour pressed a
       notification and nothing happened, so they pressed it again. */
    setActiveBroadcast({
      id: "notif-popup-" + notif.id,
      title: details.title,
      body: details.body,
      priority: details.priority,
      timestamp: notif.time,
      createdAt: Date.now(),
      cta: details.cta,
      ctaAction: details.ctaAction,
      ctaUrl: details.ctaUrl,
      ctaSurveyId: details.ctaSurveyId
    });
    setShowNotifications(false); // Close panel to focus on broadcast
    /* This closure reads apiNotifications and the active hospital's guide.
       With [] it kept whichever it was handed on the first render, so a
       hospital switched at runtime would have served the previous brand's
       PDF and a freshly fetched alert would have opened empty. */
  }, [apiNotifications, theme.patientGuidePdf, theme.id, locale]);

  const handleOpenCategory = (categoryKey: string) => {
    if (categoryKey === "About Us") {
      setShowAboutUs(true);
    } else if (categoryKey === "Call") {
      setShowCall(true);
    } else if (categoryKey === "Order Food") {
      setShowFoodOrder(true);
    } else if (categoryKey === "Housekeeping") {
      setShowNeedSomething(true);
    } else if (categoryKey === "Consultation") {
      window.open("https://intracare.icare.medoment.com/login?mrnEncrypted=1611605&deviceId=Rom1", "_blank", "noopener,noreferrer");
    } else {
      setOpenCategory(categoryKey);
    }
  };

  // Auto-show tour on first visit once patient is admitted.
  // Suppressed while the onboarding wizard is open — its Consent step
  // offers the tour explicitly.
  useEffect(() => {
    if (patientAdmitted && !tourDismissed && !showTour && !showOnboarding) {
      // Small delay so the main UI renders first
      const timer = setTimeout(() => setShowTour(true), 600);
      return () => clearTimeout(timer);
    }
  }, [patientAdmitted, tourDismissed, showOnboarding]);

  const handleCloseTour = useCallback(() => {
    setShowTour(false);
    setTourDismissed(true);
    try {
      localStorage.setItem("hbs-tour-seen", "1");
    } catch { }
  }, []);

  /* The nurse-view shortcut can be pressed from anywhere, so the listener has
     to live somewhere always mounted. */
  useEffect(() => {
    const open = () => {
      /* Every full-screen module and the settings panel share one layer, and
         the modules are painted after it — so whatever the patient had open
         would cover the nurse view instead of giving way to it. */
      setShowCareMeExpanded(false);
      setShowNotifications(false);
      setOpenCategory(null);
      setShowSettings(true);
      setOpenCareTeamDirectly(true);
    };
    window.addEventListener("open-nurse-view", open);
    return () => window.removeEventListener("open-nurse-view", open);
  }, []);

  const handleFullscreenTap = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
    }
  }, []);

  // Allow the Android kiosk app (or any external caller) to open the 
  // Care Team interface directly, bypassing the PIN dialog.
  useEffect(() => {
    (window as any).__openCareTeam = (role: "nurse" | "doctor") => {
      if (role !== "nurse" && role !== "doctor") return;
      setActiveCareRole(role);
      setShowSettings(true);
    };
    return () => {
      delete (window as any).__openCareTeam;
    };
  }, []);

  /* Toast tap → navigate to the relevant service panel */
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === "housekeeping-requests") {
        setNeedSomethingInitialTab("mine");
        setShowNeedSomething(true);
      } else if (detail === "housekeeping") {
        setNeedSomethingInitialTab(undefined);
        setShowNeedSomething(true);
      } else if (detail === "meal-orders") {
        setFoodOrderInitialView("my-orders");
        setShowFoodOrder(true);
      } else if (detail === "meal") {
        setFoodOrderInitialView(undefined);
        setShowFoodOrder(true);
      }
    };
    window.addEventListener("toast-navigate", handler);
    return () => window.removeEventListener("toast-navigate", handler);
  }, []);

  useEffect(() => {
    // Open call page and focus the dialer input
    (window as any).__handsetOpenDialer = () => {
      setShowCall(true);
      // Signal CallScreen to focus the dialer
      // Give it 300ms to mount then fire the event
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('handset-focus-dialer'));
      }, 300);
    };

    // Call the nurse/emergency extension immediately
    (window as any).__handsetNurseCall = () => {
      setShowCall(true);
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('handset-nurse-call'));
      }, 300);
    };

    return () => {
      delete (window as any).__handsetOpenDialer;
      delete (window as any).__handsetNurseCall;
    };
  }, [setShowCall]);

  // ── Keyboard Navigation ──
  useEffect(() => {
    // anyOverlayOpen is now defined at the top level of BedsideScreen


    const handleKeyDown = (e: KeyboardEvent) => {
      // ── Typing into a field wins over every global shortcut ──
      // Handset bindings map bare digits to `dial_digit`, so without this a
      // nurse typing an MRN would open the Call screen and dial what they
      // typed. Escape still passes through so overlays stay closable.
      const tgt = e.target as HTMLElement | null;
      const isTyping =
        !!tgt &&
        (tgt.tagName === "INPUT" ||
          tgt.tagName === "TEXTAREA" ||
          tgt.tagName === "SELECT" ||
          tgt.isContentEditable);
      if (isTyping && e.key !== "Escape") return;

      // ── Block ALL handset actions when lock dialog is active ──
      if (lockActiveRef.current) {
        // Only allow digit keys for PIN entry (handled by lock screen)
        // Block everything else to prevent navigation/feature bypasses
        const isDigit = /^[0-9]$/.test(e.key) && !e.ctrlKey && !e.altKey;
        if (!isDigit) {
          if (e.key === "Escape") return; // Handled below for safety
          e.preventDefault();
        }
        if (e.key === "Escape") return;
      }

      // ── Handset key binding resolution ──────────────────────────────
      const binding = matchBinding(e);
      if (binding) {
        e.preventDefault();  // always prevent default for handset keys

        switch (binding.action) {
          case "ignore":
            return;

          case "dial_digit": {
            // If call page is open, send digit to dialer
            if (showCall) {
              window.dispatchEvent(new CustomEvent('handset-dial-digit', {
                detail: { digit: binding.digit ?? "" }
              }));
            } else {
              // If call page closed, open it then send digit
              setShowCall(true);
              const d = binding.digit ?? "";
              setTimeout(() => {
                window.dispatchEvent(new CustomEvent('handset-dial-digit', {
                  detail: { digit: d }
                }));
              }, 300);
            }
            return;
          }

          case "open_dialer": {
            if (showCall) {
              window.dispatchEvent(new CustomEvent('handset-dial-action'));
            } else {
              if (typeof (window as any).__handsetOpenDialer === "function") {
                (window as any).__handsetOpenDialer();
              }
            }
            return;
          }

          case "nurse_call": {
            if (typeof (window as any).__handsetNurseCall === "function") {
              (window as any).__handsetNurseCall();
            }
            return;
          }

          case "hangup": {
            if (showCall) {
              window.dispatchEvent(new CustomEvent('handset-hangup-action'));
            } else {
              sip.hangup();
            }
            return;
          }

          case "channel_next": {
            const before = _getIptvPlayingId();
            iptv.channelNext();
            // Show OSD for the new channel (next in list from before)
            const channels = _getIptvChannels();
            if (channels.length) {
              const idx = before === null ? 0
                : (channels.findIndex(c => c.id === before) + 1) % channels.length;
              showChannelOsd(channels[idx]);
            }
            return;
          }

          case "channel_prev": {
            const before = _getIptvPlayingId();
            iptv.channelPrev();
            const channels = _getIptvChannels();
            if (channels.length) {
              const idx = before === null ? channels.length - 1
                : (channels.findIndex(c => c.id === before) - 1 + channels.length) % channels.length;
              showChannelOsd(channels[idx]);
            }
            return;
          }
        }
      }
      // ── END handset key binding resolution ───────────────────────────

      // Escape closes the topmost overlay
      if (e.key === "Escape") {
        // NEVER dismiss security dialogs with Escape
        if (lockActiveRef.current) return;

        if (activeTool) { setActiveTool(null); return; }
        if (activeGame) { setActiveGame(null); return; }
        if (activeBroadcast) { setActiveBroadcast(null); return; }
        if (showFoodOrder) { setShowFoodOrder(false); return; }
        if (showNeedSomething) { setShowNeedSomething(false); return; }
        if (showCall) { setShowCall(false); return; }
        if (showCareMeExpanded) { setShowCareMeExpanded(false); return; }
        if (showConfigurator) { setShowConfigurator(false); return; }
        if (showTasbih) { setShowTasbih(false); return; }
        if (showTour) { setShowTour(false); setTourDismissed(true); return; }
        if (showNotifications) { setShowNotifications(false); return; }
        if (showSettings) {
          setShowSettings(false);
          setActiveCareRole(null);
          setOpenAccountDirectly(false);
          setOpenCareTeamDirectly(false);
          return;
        }
        if (showAboutUs) { setShowAboutUs(false); return; }
        if (showSurvey) { setShowSurvey(false); return; }
        if (openCategory) { setOpenCategory(null); return; }
        return;
      }

      // Only handle arrows/enter when no overlay is open
      if (anyOverlayOpen) return;

      const arrows = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
      const isArrow = arrows.includes(e.key);
      const isEnter = e.key === "Enter" || e.key === " ";
      if (!isArrow && !isEnter) return;

      e.preventDefault();

      // Find all visible nav buttons
      const allBtns = Array.from(
        document.querySelectorAll<HTMLElement>('[data-nav="true"]')
      ).filter((el) => el.offsetParent !== null);

      if (allBtns.length === 0) return;

      const focused = document.activeElement as HTMLElement;
      const currentIdx = allBtns.indexOf(focused);

      // Enter/Space: click focused element
      if (isEnter) {
        if (currentIdx >= 0) allBtns[currentIdx].click();
        return;
      }

      // If nothing focused yet, focus first button
      if (currentIdx < 0) {
        allBtns[0].focus();
        return;
      }

      // Spatial navigation: find the closest button in the arrow direction
      const cur = allBtns[currentIdx].getBoundingClientRect();
      const cx = cur.left + cur.width / 2;
      const cy = cur.top + cur.height / 2;

      const dir = e.key;

      let best: HTMLElement | null = null;
      let bestDist = Infinity;

      for (let i = 0; i < allBtns.length; i++) {
        if (i === currentIdx) continue;
        const r = allBtns[i].getBoundingClientRect();
        const nx = r.left + r.width / 2;
        const ny = r.top + r.height / 2;
        const dx = nx - cx;
        const dy = ny - cy;

        // Filter by direction
        let valid = false;
        if (dir === "ArrowUp" && dy < -5) valid = true;
        if (dir === "ArrowDown" && dy > 5) valid = true;
        if (dir === "ArrowLeft" && dx < -5) valid = true;
        if (dir === "ArrowRight" && dx > 5) valid = true;
        if (!valid) continue;

        // Distance with bias toward staying on-axis
        let dist: number;
        if (dir === "ArrowUp" || dir === "ArrowDown") {
          dist = Math.abs(dy) + Math.abs(dx) * 2;
        } else {
          dist = Math.abs(dx) + Math.abs(dy) * 2;
        }

        if (dist < bestDist) {
          bestDist = dist;
          best = allBtns[i];
        }
      }

      if (best) best.focus();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openCategory, showSurvey, showAboutUs, showSettings,
    showNotifications, showTour, showTasbih, showConfigurator,
    showCareMeExpanded, showCall, showFoodOrder, showNeedSomething, activeBroadcast,
    activeGame, activeTool, showIptv, matchBinding]);

  return (
    <CanvasSizeProvider value={canvasSizeValue}>
    {/* Phones: the smaller type scale (see PHONE_TYPE_SCALE). */}
    {canvasSizeValue.compact && (
      <style>{`:root { ${Object.entries(PHONE_TYPE_SCALE).map(([k, v]) => `--ts-${k}: ${v};`).join(" ")} }`}</style>
    )}
    {/* Sized to the visible area, not 100vh: on mobile Safari 100vh is the
        height with its toolbars hidden, which centred the canvas between
        black bands and hid its bottom under the toolbar. */}
    <div
      className="fixed top-0 left-0 overflow-hidden flex items-center justify-center"
      style={{ width: viewport.w, height: viewport.h, backgroundColor: "#0a0a0a" }}
    >
      <div
        dir={dir}
        /* The scaled canvas is the app's coordinate system. Anything that has
           to cover the whole screen from deep inside a card — a modal opened
           from a CareMe slide, say — portals here: the carousel between them
           carries a transform, and `position: fixed` resolves against the
           nearest transformed ancestor, not the viewport. */
        id="careinn-canvas"
        style={{
          width: DESIGN_W,
          height: DESIGN_H,
          transform: `scale(${scale})`,
          transformOrigin: "center center",
          background: theme.gradientCanvas,
          fontFamily: layoutMode === 2 ? (layout2Theme.typography || fontFamily) : fontFamily,
        }}
        className={`flex flex-col overflow-hidden relative shrink-0 ${isTV ? "careinn-tv" : "careinn-kiosk"}`}
      >
        {/* Phones and tablets: one smaller radius scale for every card on
            every page (CompactRadii). */}
        <PhoneRadii>
        <ToastProvider>
        {layoutMode === 2 ? (
          /* Layout 2 (CareInn) — inherits Layout 1's active hospital brand
             colors (and logo) by feeding the active theme into the CSS vars
             the CiHomescreen consumes. */
          <div
            className="size-full relative"
            style={{
              "--primary-color": theme.primary,
              "--primary-dark": theme.primaryDark,
              "--primary-light": theme.primaryLight,
              "--accent-color": theme.accent,
              "--accent-dark": theme.accentDark,
              "--accent-light": theme.accentLight,
            } as CSSProperties}
          >
            {/* Main background — the active hospital's building photo, synced
                from the same config Layout 1 uses (instead of a plain canvas).
                Opacity is admin-configurable per hospital (theme.heroOpacity,
                a 0–100 percent); dark mode dims it to ~57% of that value to
                preserve the original 0.35→0.20 relationship. */}
            <AutoCarousel
              images={[theme.heroImageUrl]}
              opacity={(darkMode ? 0.57 : 1) * (theme.heroOpacity / 100)}
              objectPosition={theme.heroCropPosition}
              style={{ zIndex: 0 }}
            />
            <CiHomescreen
              onOpenSettings={() => setShowSettings(true)}
              onOpenCategory={handleOpenCategory}
              onOpenSurvey={() => setShowSurvey(true)}
              onLaunchTool={(id) => setActiveTool(id as any)}
              onOpenAboutUs={() => setShowAboutUs(true)}
              onShowCareMeExpanded={() => setShowCareMeExpanded(true)}
              onShowIptv={() => setShowIptv(true)}
              onShowFoodOrder={() => setShowFoodOrder(true)}
              onShowCall={() => setShowCall(true)}
              onOpenNotifications={() => setShowNotifications(true)}
              unreadCount={getUnreadCount()}
              onDhuhrTap={() => setShowThemeAppearance(true)}
            />
          </div>
        ) : layoutMode === 4 ? (
          <SpotlightHomescreen
            onOpenCategory={handleOpenCategory}
            onLaunchTool={(id) => setActiveTool(id as any)}
            onShowCareMeExpanded={() => setShowCareMeExpanded(true)}
            onShowIptv={() => setShowIptv(true)}
            onOpenSettings={() => setShowSettings(true)}
            onOpenNotifications={() => setShowNotifications(true)}
            onOpenSurvey={() => setShowSurvey(true)}
            onDhuhrTap={() => setShowConfigurator(true)}
            unreadCount={getUnreadCount()}
            tickerPaused={showTasbih || isLocked}
          />
        ) : layoutMode === 3 ? (
          /* Layout 3 (Kids) — playful pediatric design. Inherits the active
             hospital's brand colour + logo, same as Layout 1 / Layout 2. */
          <KidsHomescreen
            onOpenCategory={handleOpenCategory}
            onLaunchTool={(id) => setActiveTool(id as any)}
            onShowCareMeExpanded={() => setShowCareMeExpanded(true)}
            onOpenSettings={() => setShowSettings(true)}
            onOpenNotifications={() => setShowNotifications(true)}
            onOpenSurvey={() => setShowSurvey(true)}
            unreadCount={getUnreadCount()}
          />
        ) : portrait ? (
          <PortraitHome
            width={DESIGN_W}
            height={DESIGN_H}
            visibility={v}
            onOpenCategory={handleOpenCategory}
            onLaunchTool={(id) => setActiveTool(id as any)}
            guestSession={guestSession}
            onRequestPinSetup={() => { setOpenAccountDirectly(true); setShowSettings(true); }}
            careMeCard={guestSession ? (
              <GuestCareMeCard />
            ) : (!isGuest || careMeUnlocked) ? (
              <CareMe onExpand={() => setShowCareMeExpanded(true)} onOpenPreferences={() => setShowPreferenceForm(true)} />
            ) : (
              <CareMeLockedPlaceholder onTap={() => setShowCareMePinDialog(true)} />
            )}
            onOpenAboutUs={() => setShowAboutUs(true)}
            showAboutUs={v.show_about_us}
            onOpenTour={() => setShowTour(true)}
            onOpenReel={() => setShowReel(true)}
            onImageTap={(url, images, index, origin) => setCtaMediaConfig({ type: "image", url, title: theme.hospitalName, images, index, origin })}
            onOpenWeather={() => setShowWeather(true)}
            onOpenSettings={() => setShowSettings(true)}
            onOpenNotifications={() => setShowNotifications(true)}
            onOpenSurvey={() => setShowSurvey(true)}
            onDhuhrTap={() => setShowConfigurator(true)}
            unreadCount={getUnreadCount()}
            tickerPaused={showTasbih || isLocked}
          />
        ) : (
          <>
            {/* Decorative hospital background photo — subtle texture */}
            {/* The photo and the two watermarks below are background: z -1
                (the scaled canvas is their stacking context) keeps them under
                the top bar and news tape too, which have no z-index of their
                own — at 0 they washed both a shade off their true colours. */}
            <AutoCarousel
              images={[theme.heroImageUrl]}
              opacity={darkMode ? 0.03 : 0.08}
              objectPosition={theme.heroCropPosition}
              style={{ zIndex: -1 }}
            />
            {/* Decorative hospital symbol watermarks */}
            <img
              src={theme.id === "caremed" ? caremedicalicon : fakeehSymbol}
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute"
              style={{
                width: "680px",
                height: "680px",
                right: "-120px",
                bottom: "-160px",
                opacity: darkMode ? 0.015 : 0.03,
                transform: "rotate(-15deg)",
                zIndex: -1,
              }}
            />
            <img
              src={theme.id === "caremed" ? caremedicalicon : fakeehSymbol}
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute"
              style={{
                width: "420px",
                height: "420px",
                left: "-80px",
                top: "-60px",
                opacity: darkMode ? 0.012 : 0.025,
                transform: "rotate(160deg)",
                zIndex: -1,
              }}
            />

            {/* System Header */}
            <TopBar
              onFajrTap={() => layoutMode === 5 ? setMomentsGrouped((g) => !g) : setLayoutVersion((v) => (v === 3 ? 1 : 3))}
              onDhuhrTap={() => setShowConfigurator(true)}
              onAsrTap={() => layoutMode === 5 && momentsGrouped ? setGroupsFirst((g) => !g) : setLayoutVersion((v) => (v === 1 ? 2 : 1))}
              onMaghribTap={() => handlePrayerTimeReached(Prayer.Maghrib)}
              onIshaTap={() => setShowTasbih(true)}
              onWeatherTap={() => setShowWeather(true)}
              onSettingsTap={() => setShowSettings(true)}
              onBellTap={() => setShowNotifications(true)}
              unreadCount={getUnreadCount()}
            />

            {/* News Ticker — paused while a full-screen saver or lock covers it */}
            <NewsTicker paused={showTasbih || isLocked} />

            {/* Main Content — 32px gap below ticker. One spacing system: 32 at the
                screen edges and between columns, 24 between cards inside a
                column. Shortcuts (264) is exactly one hub card wide, and the
                greeting column (400) one and a half. */}
            <div className="flex-1 flex flex-row pt-8 min-h-0" style={{ position: "relative", zIndex: 1, gap: CLASSIC.columnGap, paddingInline: CLASSIC.edge, paddingBottom: CLASSIC.bottomEdge }}>
              {patientAdmitted ? (
                layoutVersion === 3 ? (
                  /* ─── V3 Layout: HubCards left, Greeting+CareMe center, Shortcuts right ─── */
                  <div className="flex-1 flex flex-row min-w-0 min-h-0" style={{ gap: CLASSIC.columnGap }}>
                    {/* Left — 2×4 Hub Grid */}
                    <div className="flex flex-col shrink-0 min-h-0" style={{ width: CLASSIC.startColumn }}>
                      <HubGridCompact
                        onOpenCategory={handleOpenCategory}
                        visibility={v}
                        onRequestPinSetup={() => {
                          setOpenAccountDirectly(true);
                          setShowSettings(true);
                        }}
                      />
                    </div>

                    {/* Center — Greeting + CareMe side by side, Services below */}
                    <div className="flex-1 flex flex-col gap-5 min-w-0 min-h-0">
                      {/* Top: Greeting + CareMe horizontally */}
                      <div className="flex-1 flex flex-row gap-5 min-h-0">
                        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
                          {(
                            <PatientGreeting
                              guest={guestSession}
                              onOpenAboutUs={() => setShowAboutUs(true)}
                              onOpenTour={() => setShowTour(true)}
            onOpenReel={() => setShowReel(true)}
                              fillImage
                              showAboutUs={v.show_about_us}
                              onImageTap={(url, images, index, origin) => setCtaMediaConfig({ type: "image", url, title: theme.hospitalName, images, index, origin })}
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
                          {guestSession ? (
                            <GuestCareMeCard />
                          ) : (!isGuest || careMeUnlocked) ? (
                            <CareMe onExpand={() => setShowCareMeExpanded(true)} onOpenPreferences={() => setShowPreferenceForm(true)} />
                          ) : (
                            <CareMeLockedPlaceholder onTap={() => setShowCareMePinDialog(true)} />
                          )}
                        </div>
                      </div>
                      {/* Bottom: Service cards row */}
                      <ServiceCardsRow
                        onOpenCategory={handleOpenCategory}
                        visibility={v}
                        onRequestPinSetup={() => {
                          setOpenAccountDirectly(true);
                          setShowSettings(true);
                        }}
                        guestMode={guestSession}
                        onOpenSurvey={() => setShowSurvey(true)}
                      />
                    </div>

                    {/* Right — Shortcuts */}
                    <div className="flex flex-col shrink-0 min-h-0" style={{ width: CLASSIC.rail }}>
                      <ShortcutsColumn
                        onOpenSurvey={() => setShowSurvey(true)}
                        onLaunchTool={(id) => setActiveTool(id as any)}
                        onRequestPinSetup={() => {
                          setOpenAccountDirectly(true);
                          setShowSettings(true);
                        }}
                        guestMode={guestSession}
                      />
                    </div>
                  </div>
                ) : layoutVersion === 1 ? (
                  <>
                    {/* Left Column — PatientGreeting + CareMe (guest: welcome + locked services) */}
                    <div className="flex flex-col gap-6 shrink-0 min-h-0 h-full" style={{ width: CLASSIC.startColumn }}>
                      {/* Guest: the same two cards, in their guest form */}
                      {(
                        <>
                          {/* Greeting and CareMe split the column 50/50; the photo takes the slack */}
                          <div className="flex-1 min-h-0 flex flex-col">
                            <PatientGreeting
                              guest={guestSession}
                              onOpenAboutUs={() => setShowAboutUs(true)}
                              onOpenTour={() => setShowTour(true)}
            onOpenReel={() => setShowReel(true)}
                              fillImage
                              showAboutUs={v.show_about_us}
                              onImageTap={(url, images, index, origin) => setCtaMediaConfig({ type: "image", url, title: theme.hospitalName, images, index, origin })}
                            />
                          </div>
                          <div className="flex-1 min-h-0 flex flex-col">
                            {guestSession ? (
                              <GuestCareMeCard />
                            ) : (!isGuest || careMeUnlocked) ? (
                              <CareMe onExpand={() => setShowCareMeExpanded(true)} onOpenPreferences={() => setShowPreferenceForm(true)} />
                            ) : (
                              <CareMeLockedPlaceholder onTap={() => setShowCareMePinDialog(true)} />
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Center + Right Column */}
                    <div className="flex-1 flex flex-row min-w-0 min-h-0" style={{ gap: CLASSIC.columnGap }}>
                      {/* Center — Engagement Grid */}
                      <div className="flex-1 min-w-0 flex flex-col gap-5 min-h-0">
                        {layoutMode === 5 && <MomentsHeroCard onService={openMomentService} />}
                        <ServicesGrid
                          grouped={layoutMode === 5 && momentsGrouped}
                          groupsFirst={groupsFirst}
                          onOpenCategory={handleOpenCategory}
                          onLaunchTool={(id) => setActiveTool(id as any)}
                          visibility={v}
                          onRequestPinSetup={() => {
                            setOpenAccountDirectly(true);
                            setShowSettings(true);
                          }}
                          lockMenu={lockMenuApp}
                          onLockMenuChange={setLockMenuApp}
                          guestMode={guestSession}
                          onOpenSurvey={() => setShowSurvey(true)}
                        />
                      </div>

                      {/* Right — Shortcuts */}
                      <div className="flex flex-col shrink-0 min-h-0" style={{ width: CLASSIC.rail }}>
                        <ShortcutsColumn
                          onOpenSurvey={() => setShowSurvey(true)}
                          onLaunchTool={(id) => setActiveTool(id as any)}
                          onRequestPinSetup={() => {
                            setOpenAccountDirectly(true);
                            setShowSettings(true);
                          }}
                          guestMode={guestSession}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  /* ─── V2 Layout: Shortcuts in container ─── */
                  <>
                    {/* Left Column — PatientGreeting + CareMe (guest: welcome + locked services) */}
                    <div className="flex flex-col gap-6 shrink-0 min-h-0 h-full" style={{ width: CLASSIC.startColumn }}>
                      {(
                        <>
                          <div className="flex-1 min-h-0 flex flex-col">
                            <PatientGreeting
                              guest={guestSession}
                              onOpenAboutUs={() => setShowAboutUs(true)}
                              onOpenTour={() => setShowTour(true)}
            onOpenReel={() => setShowReel(true)}
                              fillImage
                              onImageTap={(url, images, index, origin) => setCtaMediaConfig({ type: "image", url, title: theme.hospitalName, images, index, origin })}
                            />
                          </div>
                          <div className="flex-1 min-h-0 flex flex-col">
                            {guestSession ? (
                              <GuestCareMeCard />
                            ) : (!isGuest || careMeUnlocked) ? (
                              <CareMe onExpand={() => setShowCareMeExpanded(true)} onOpenPreferences={() => setShowPreferenceForm(true)} />
                            ) : (
                              <CareMeLockedPlaceholder onTap={() => setShowCareMePinDialog(true)} />
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex-1 flex flex-row min-w-0 min-h-0" style={{ gap: CLASSIC.columnGap }}>
                      {/* Center — Hub grid with shortcuts at bottom */}
                      <div className="flex-1 min-w-0 flex flex-col gap-5 min-h-0">
                        <ServicesGrid
                          onOpenCategory={handleOpenCategory}
                          swapped
                          onLaunchTool={(id) => setActiveTool(id as any)}
                          visibility={v}
                          onRequestPinSetup={() => {
                            setOpenAccountDirectly(true);
                            setShowSettings(true);
                          }}
                          lockMenu={lockMenuApp}
                          onLockMenuChange={setLockMenuApp}
                          guestMode={guestSession}
                          onOpenSurvey={() => setShowSurvey(true)}
                        />
                      </div>

                      {/* Right — Services stacked vertically */}
                      <div className="flex flex-col shrink-0 min-h-0" style={{ width: CLASSIC.rail }}>
                        <ShortcutsColumn
                          contained
                          onOpenSurvey={() => setShowSurvey(true)}
                          swapped
                          onLaunchTool={(id) => setActiveTool(id as any)}
                          onRequestPinSetup={() => {
                            setOpenAccountDirectly(true);
                            setShowSettings(true);
                          }}
                          guestMode={guestSession}
                        />
                      </div>
                    </div>
                  </>
                )
              ) : (
                <>
                  {/* Left Column — Awaiting */}
                  <div className="flex flex-col gap-5 shrink-0 min-h-0" style={{ width: CLASSIC.startColumn }}>
                    <div
                      className="flex-1 flex flex-col items-center justify-center relative overflow-hidden"
                      style={{
                        backgroundColor: theme.background,
                        borderRadius: theme.radiusCard,
                        boxShadow: SHADOW.md,
                        border: theme.cardBorder,
                      }}
                    >
                      <div className="relative z-10 text-center px-8">
                        <div
                          className="mx-auto mb-5 flex items-center justify-center rounded-2xl"
                          style={{ width: SPACE[8] + SPACE[1], height: SPACE[8] + SPACE[1], backgroundColor: theme.primarySubtle }}
                        >
                          <div
                            className="w-8 h-8 rounded-full"
                            style={{
                              border: `2px solid ${theme.primarySubtle}`,
                              borderTopColor: theme.primaryOn,
                              animation: "spin 2s linear infinite",
                            }}
                          />
                        </div>
                        <p style={{ fontFamily: fontFamily, color: theme.textHeading, fontSize: TYPE_SCALE.md, fontWeight: WEIGHT.semibold, lineHeight: 1.3 }}>
                          {t("idle.awaiting")}
                        </p>
                        <p className="mt-2" style={{ fontFamily: fontFamily, color: theme.textMuted, fontSize: TYPE_SCALE.base, lineHeight: 1.5 }}>
                          {t("idle.awaitingDesc")}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col gap-5 min-h-0">
                    <IdleScreen />
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {/* App Launcher Overlay */}
        {openCategory && (
          <AppLauncher
            categoryKey={openCategory}
            onClose={() => setOpenCategory(null)}
            onLaunchGame={(gameId) => {
              setActiveGame(gameId);
              setOpenCategory(null);
            }}
            onLaunchTool={(toolId) => {
              setActiveTool(toolId);
              setOpenCategory(null);
            }}
            onLaunchIptv={() => {
              setShowIptv(true);
              setOpenCategory(null);
            }}
            onRequestPinSetup={() => {
              setOpenAccountDirectly(true);
              setShowSettings(true);
            }}
            lockMenu={lockMenuApp}
            onLockMenuChange={setLockMenuApp}
          />
        )}

        {/* IPTV Channels Overlay */}
        {showIptv && (
          <IptvChannels onClose={() => setShowIptv(false)} />
        )}

        {/* About Us Modal — inside scaled container for consistent sizing */}

        {showAboutUs && (
          <AboutUs onClose={() => setShowAboutUs(false)} />
        )}

        {/* Settings Panel — slide-in from right */}
        {showSettings && (
          <SettingsPanel
            onClose={() => {
              setShowSettings(false);
              setActiveCareRole(null);
              setOpenAccountDirectly(false);
              setOpenCareTeamDirectly(false);
            }}
            onFullscreenTap={handleFullscreenTap}
            isFullscreen={isFullscreen}
            activeCareRole={activeCareRole}
            setActiveCareRole={setActiveCareRole}
            openAccountDirectly={openAccountDirectly}
            openCareTeamDirectly={openCareTeamDirectly}
          />
        )}

        {/* Notifications Panel — slide-in from right */}
        {showNotifications && (
          <NotificationsPanel
            onClose={() => setShowNotifications(false)}
            acknowledgedBroadcasts={acknowledgedBroadcasts}
            onNotificationClick={handleNotificationClick}
            apiAlerts={apiNotifications}
            onClearAll={() => {
              // Cleared, not deleted — history still lists them.
              const at = Date.now();
              setAcknowledgedBroadcasts(list => list.map(b => b.clearedAt ? b : { ...b, clearedAt: at }));
            }}
            onMarkAllRead={handleMarkAllRead}
            onNotifChange={() => setNotifTrigger(prev => prev + 1)}
          />
        )}

        {/* Application Tour Modal */}
        {showTour && (
          <AppTour onClose={handleCloseTour} />
        )}

        {/* ─── The welcome reel, replayed ───
            The same panel the login screen plays, full screen. Paused is false:
            nothing here competes with it, and a patient who opened it deliberately
            wants it running. */}
        {showReel && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100000,
              background: "#0C1730",
              animation: "slideshowIn 0.35s ease-out both",
            }}
          >
            <AttractPanel
              hospitalId={theme.id}
              paused={false}
              t={t}
              locale={locale}
              dir={isRTL ? "rtl" : "ltr"}
            />
            <button
              onClick={() => setShowReel(false)}
              aria-label={t("general.close")}
              title={t("general.close")}
              style={{
                position: "fixed",
                top: 24,
                [isRTL ? "left" : "right"]: 24,
                zIndex: 100001,
                width: 56,
                height: 56,
                borderRadius: "50%",
                border: "none",
                background: "rgba(255,255,255,0.14)",
                color: "#FFF",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X size={24} />
            </button>
          </div>
        )}

        {/* Welcome Slideshow Overlay */}
        {showWelcomeSlideshow && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100000,
              background: "#000",
              animation: "slideshowIn 0.35s ease-out both",
            }}
          >
            <button
              onClick={() => {
                setShowWelcomeSlideshow(false);
                setTourDismissed(true);
                localStorage.setItem("hbs-tour-seen", "1");
              }}
              style={{
                position: "absolute",
                top: "24px",
                right: "24px",
                zIndex: 100001,
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                border: "none",
                background: "rgba(255,255,255,0.12)",
                color: "#FFF",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 0.2s ease",
                backdropFilter: "blur(8px)",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.25)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
              title="Close Slideshow"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            <iframe
              src="/CareInn%20Welcome%20Slideshow.html"
              style={{
                width: "100%",
                height: "100%",
                border: "none",
              }}
              allow="fullscreen"
              title="CareInn Welcome Slideshow"
            />
          </div>
        )}

        {/* Hospital Configurator */}
        {showConfigurator && (
          <Suspense fallback={<LazyScreenFallback />}>
            <HospitalConfigurator onClose={() => setShowConfigurator(false)} />
          </Suspense>
        )}

        {/* Theme & Appearance Configurator */}
        {showThemeAppearance && (
          <ThemeAppearanceDialog onClose={() => setShowThemeAppearance(false)} />
        )}

        {/* CareMe Expanded Overlay */}
        {showCareMeExpanded && (!isGuest || careMeUnlocked) && (
          <CareMeExpanded onClose={() => setShowCareMeExpanded(false)} onOpenPreferences={() => setShowPreferenceForm(true)} />
        )}

        {/* Call Screen Overlay */}
        {showCall && (
          <CallScreen onClose={() => setShowCall(false)} />
        )}

        {/* Food Ordering Overlay */}
        {showFoodOrder && (
          <FoodOrdering onClose={() => { setShowFoodOrder(false); setFoodOrderInitialView(undefined); }} initialView={foodOrderInitialView} />
        )}

        {/* "I Need Something" flow (service requests + report an issue) */}
        {showNeedSomething && (
          <NeedSomething onClose={() => { setShowNeedSomething(false); setNeedSomethingInitialTab(undefined); }} initialTab={needSomethingInitialTab} />
        )}

        {showPreferenceForm && (
          <PatientPreferenceForm variant="modal" onClose={() => setShowPreferenceForm(false)} />
        )}

        {/* Patient Guide — only for brands that ship a guide PDF */}
        {activeTool === "patientguide" && theme.patientGuidePdf && (
          <PatientGuideModal src={theme.patientGuidePdf} onClose={() => setActiveTool(null)} />
        )}

        {/* Screen saver */}
        {showTasbih && (() => {
          const closeSaver = () => {
            if (isAccountSet()) {
              setIsLocked(true);
            } else {
              setShowTasbih(false);
            }
          };
          // A brand can choose the ambient clock or supply a video; otherwise Moments.
          // The tasbih is a tool now (Tools → Tasbih).
          if (theme.screensaverStyle === "ambient") return <AmbientScreenSaver onClose={closeSaver} />;
          return theme.screensaverVideoUrl
            ? <VideoScreenSaver src={theme.screensaverVideoUrl} onClose={closeSaver} />
            : <MomentsScreenSaver onClose={closeSaver} onService={openMomentService} />;
        })()}

        <RemoteControl />

        {/* Weather — three cities, from the top-bar weather pill */}
        {showWeather && <WeatherPanel onClose={() => setShowWeather(false)} />}

        {/* Image-only notification */}
        {activeImageAd && (
          <ImageNotice src={activeImageAd.src} alt={activeImageAd.alt} onClose={() => setActiveImageAd(null)} />
        )}

        {/* Hospital Broadcast Overlay */}
        {activeBroadcast && (
          <HospitalBroadcast
            key={activeBroadcast.id}
            notification={activeBroadcast}
            onAcknowledge={handleBroadcastAcknowledge}
            onMuteAzan={() => {
              if (azanAudioRef.current) {
                azanAudioRef.current.pause();
                azanAudioRef.current.currentTime = 0;
              }
            }}
          />
        )}

        {/* Games — each its own chunk, fetched on the tap that opens it.
            The boundary sits here rather than higher up: only one game is ever
            active, and when none is the block renders nothing, so a null
            fallback shows nothing rather than blanking the screen behind it. */}
        <Suspense fallback={<LazyScreenFallback />}>
        {activeGame === "memory" && <MemoryGame autoResume={autoResumeGame === "memory"} onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "tictactoe" && <TicTacToeGame autoResume={autoResumeGame === "tictactoe"} onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "puzzle" && <SlidingPuzzleGame autoResume={autoResumeGame === "puzzle"} onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "colormatch" && <ColorMatchGame autoResume={autoResumeGame === "colormatch"} onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "patternmemory" && <PatternMemoryGame autoResume={autoResumeGame === "patternmemory"} onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "emojimatch" && <EmojiMatchGame autoResume={autoResumeGame === "emojimatch"} onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "simonsays" && <SimonSaysGame onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "wordsearch" && <WordSearchGame autoResume={autoResumeGame === "wordsearch"} onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "reactiontime" && <ReactionTimeGame onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "brainmath" && <BrainMathGame autoResume={autoResumeGame === "brainmath"} onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "triviaquiz" && <TriviaQuizGame autoResume={autoResumeGame === "triviaquiz"} onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "picturepuzzle" && <ImageJigsawGame autoResume={autoResumeGame === "picturepuzzle"} onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        {activeGame === "wordchain" && <WordChainGame autoResume={autoResumeGame === "wordchain"} onClose={() => setActiveGame(null)} onBackToGames={() => { setActiveGame(null); setOpenCategory("Games"); }} />}
        </Suspense>

        {/* IPTV Channels Overlay */}
        {showIptv && (
          <IptvChannels onClose={() => setShowIptv(false)} />
        )}

        {/* Tools */}
        <Suspense fallback={<LazyScreenFallback />}>
        {activeTool === "calculator" && <CalculatorTool onClose={() => setActiveTool(null)} onBackToTools={() => { setActiveTool(null); setOpenCategory("Tools"); }} />}
        {activeTool === "notes" && <NotesTool onClose={() => setActiveTool(null)} onBackToTools={() => { setActiveTool(null); setOpenCategory("Tools"); }} />}
        {activeTool === "reminders" && <RemindersTool onClose={() => setActiveTool(null)} onBackToTools={() => { setActiveTool(null); setOpenCategory("Tools"); }} reminders={reminders} setReminders={setReminders} />}

        {activeTool === "stopwatch" && <StopwatchTool onClose={() => setActiveTool(null)} onBackToTools={() => { setActiveTool(null); setOpenCategory("Tools"); }} />}
        {activeTool === "unitconverter" && <UnitConverterTool onClose={() => setActiveTool(null)} onBackToTools={() => { setActiveTool(null); setOpenCategory("Tools"); }} />}
        {activeTool === "breathing" && <BreathingTool onClose={() => setActiveTool(null)} onBackToTools={() => { setActiveTool(null); setOpenCategory("Tools"); }} />}
        {activeTool === "whiteboard" && <WhiteboardTool onClose={() => setActiveTool(null)} onBackToTools={() => { setActiveTool(null); setOpenCategory("Tools"); }} />}
        {activeTool === "mirror" && <MirrorTool onClose={() => setActiveTool(null)} onBackToTools={() => { setActiveTool(null); setOpenCategory("Tools"); }} />}
        {activeTool === "roomcontrol" && <RoomControl onClose={() => setActiveTool(null)} />}
        {activeTool === "tasbih" && <TasbihScreenSaver onClose={() => { setActiveTool(null); setOpenCategory("Tools"); }} />}
        </Suspense>


        {/* Blank Page Overlay */}
        {showBlankPage && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center cursor-none"
            style={{ backgroundColor: "#000000" }}
            onClick={() => setShowBlankPage(false)}
          >
            <div className="text-white/20 font-medium text-lg animate-pulse">
              {t("idle.tapToExit")}
            </div>
          </div>
        )}
        <UpdateBanner screenKey={screenKey} idle={showTasbih} />
        {/* Hidden from a guest (either kind): Continue opens the patient's
            last app or game in one tap. Hidden too under every overlay App
            opens, so it never floats over one or takes its taps (overlays
            inside the layouts register through useCoversHome). */}
        <ContinueCard
          hidden={anyOverlayOpen || showOnboarding || isLocked || isGuest || guestSession
            || showWeather || !!activeImageAd || showThemeAppearance || showPreferenceForm
            || showBlankPage || showWelcomeSlideshow || showReel}
          layout={layoutMode === 2 ? "ci" : layoutMode === 3 ? "kids" : layoutMode === 4 ? "spotlight"
            : portrait ? "portrait" : layoutVersion === 2 ? "classic-v2" : layoutVersion === 3 ? "classic-v3" : "classic"}
          onOpenGame={(id) => { setAutoResumeGame(id); setActiveGame(id); }}
          onOpenTool={(id) => setActiveTool(id)}
        />

        {/* Survey Modal — inside the canvas so it scales with every other page */}
        {showSurvey && (
          <SurveyModal
            initialPath={surveyInitialPath}
            onClose={() => {
              setShowSurvey(false);
              setSurveyInitialPath("hub");
            }}
          />
        )}
        </ToastProvider>
        </PhoneRadii>
      </div>

      {/* PDF Reader Modal from CTA */}
      {ctaPdfConfig && (
        <Suspense fallback={<LazyScreenFallback />}>
          <PdfReaderModal
            onClose={() => setCtaPdfConfig(null)}
            pdfSource={ctaPdfConfig.url}
            title={ctaPdfConfig.title}
          />
        </Suspense>
      )}

      {/* Media Viewer Modal from CTA */}
      {/* Greeting-card photos open as their own slideshow, on the one tapped */}
      {ctaMediaConfig?.images?.length ? (
        <HeroGallery
          images={ctaMediaConfig.images}
          startIndex={ctaMediaConfig.index}
          origin={ctaMediaConfig.origin}
          title={ctaMediaConfig.title}
          onClose={() => setCtaMediaConfig(null)}
        />
      ) : ctaMediaConfig && (
        <MediaViewerModal
          onClose={() => setCtaMediaConfig(null)}
          type={ctaMediaConfig.type}
          src={ctaMediaConfig.url}
          title={ctaMediaConfig.title}
        />
      )}

      <OfflineBanner visible={!isOnline && !bypassOffline} onBypass={handleBypassOffline} />

      <AccountLockScreen
        visible={isLocked}
        onUnlock={() => {
          guestModeStore.exitGuestMode();
          setIsLocked(false);
          setShowTasbih(false);
        }}
        onSkipAsGuest={() => {
          setIsLocked(false);
          setShowTasbih(false);
        }}
        onClose={() => setIsLocked(false)}
      />

      {showCareMePinDialog && (
        <CareMePinDialog
          onClose={() => setShowCareMePinDialog(false)}
          onSuccess={() => {
            guestModeStore.unlockCareMe();
            setShowCareMePinDialog(false);
          }}
          onNfcSuccess={() => {
            guestModeStore.exitGuestMode();
            setShowCareMePinDialog(false);
          }}
        />
      )}

      {/* IPTV Channel OSD Overlay */}
      {iptvOsd && (
        <div
          style={{
            position: "fixed",
            bottom: "48px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 8888,
            display: "flex",
            alignItems: "center",
            gap: "16px",
            padding: "14px 24px",
            borderRadius: "16px",
            backgroundColor: "rgba(0,0,0,0.82)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            animation: "iptvOsdIn 0.2s ease-out",
            minWidth: "320px",
            maxWidth: "480px",
          }}
        >
          {/* Channel logo */}
          {iptvOsd.logo && (
            <img
              src={iptvOsd.logo}
              alt=""
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "8px",
                objectFit: "contain",
                backgroundColor: "rgba(255,255,255,0.1)",
                flexShrink: 0,
              }}
            />
          )}

          {/* Channel info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              color: "#fff",
              fontSize: "17px",
              fontWeight: 700,
              margin: 0,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              fontFamily: fontFamily,
            }}>
              {locale === "ar" ? iptvOsd.nameAr : iptvOsd.name}
            </p>
            <p style={{
              color: "rgba(255,255,255,0.5)",
              fontSize: "13px",
              fontWeight: 500,
              margin: 0,
              fontFamily: fontFamily,
            }}>
              {iptvOsd.index} / {iptvOsd.total}
            </p>
          </div>

          {/* Channel number badge */}
          <div style={{
            backgroundColor: theme.primary,
            borderRadius: "8px",
            padding: "4px 12px",
            flexShrink: 0,
          }}>
            <span style={{
              color: "#fff",
              fontSize: "15px",
              fontWeight: 700,
              fontFamily: theme.fontFamilyMono,
            }}>
              {iptvOsd.index}
            </span>
          </div>
        </div>
      )}

      <style>{`
          @keyframes slideshowIn {
            from { opacity: 0; transform: scale(1.03); }
            to { opacity: 1; transform: scale(1); }
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes iptvOsdIn {
            from { opacity: 0; transform: translateX(-50%) translateY(8px); }
            to   { opacity: 1; transform: translateX(-50%) translateY(0); }
          }
          @keyframes castPulse {
            0%, 100% { box-shadow: 0 0 0 0 var(--hbs-primary-subtle); }
            50% { box-shadow: 0 0 0 6px transparent; }
          }
          [data-nav="true"]:focus {
            outline: 5px solid #008BAE !important;
            outline-offset: 4px !important;
            box-shadow: 0 0 20px rgba(0, 139, 174, 0.6) !important;
            transform: scale(1.02) !important;
            z-index: 50 !important;
            border-color: transparent !important;
          }
          * {
            -webkit-tap-highlight-color: transparent;
            -webkit-touch-callout: none;
          }
        `}</style>
      <RippleStyles />

      {/* First-run onboarding wizard — hidden (not unmounted) while the
          welcome tour plays on top of it */}
      {showOnboarding && (
        <OnboardingWizard
          admitRef={currentAdmitRef}
          hidden={showTour || showWelcomeSlideshow || showReel}
          onComplete={() => {
            /* The Consent step already offered the tour, so the first-visit
               auto-tour must not start it again after "Start now". */
            setShowOnboarding(false);
            setTourDismissed(true);
            try { localStorage.setItem("hbs-tour-seen", "1"); } catch { }
          }}
          onStartTour={() => setShowTour(true)}
          onStartSlideshow={() => setShowWelcomeSlideshow(true)}
        />
      )}

      <Toaster position="bottom-center" />
    </div>
    </CanvasSizeProvider>
  );
}

function CareMeLockedPlaceholder({ onTap }: { onTap: () => void }) {
  const { theme } = useTheme();
  const { t, fontFamily } = useLocale();
  return (
    <button
      onClick={onTap}
      className="flex flex-col items-center justify-center gap-3 
                 w-full h-full cursor-pointer active:scale-[0.99] 
                 transition-transform"
      style={{
        backgroundColor: theme.surface,
        borderRadius: theme.radiusCard,
        boxShadow: SHADOW.md,
        border: theme.cardBorder,
        padding: "24px",
        minHeight: "100%",
        outline: "none",
      }}
    >
      <div
        className="flex items-center justify-center"
        style={{
          width: "56px", height: "56px",
          borderRadius: theme.radiusLg,
          backgroundColor: theme.primarySubtle,
        }}
      >
        <Lock size={26} style={{ color: theme.primaryOn }} />
      </div>
      <span style={{
        fontFamily, fontSize: "16px", fontWeight: 700,
        color: theme.textHeading, textAlign: "center",
      }}>
        {t("guest.careMe.locked.title")}
      </span>
      <span style={{
        fontFamily, fontSize: "13px", fontWeight: 500,
        color: theme.textMuted, textAlign: "center",
        maxWidth: "240px", lineHeight: "18px",
      }}>
        {t("guest.careMe.locked.subtitle")}
      </span>
      <div style={{
        marginTop: "4px",
        padding: "10px 24px",
        borderRadius: theme.radiusFull,
        backgroundColor: theme.primary,
        color: "#fff",
        fontFamily, fontSize: "13px", fontWeight: 700,
      }}>
        {t("guest.careMe.unlock.button")}
      </div>
    </button>
  );
}


import { Component, ReactNode } from "react";

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: any) {
    // The screen is read off a kiosk by somebody standing next to it, and a
    // photograph of it is usually all anyone gets. Put the whole thing where
    // a developer console can be pasted from too.
    console.error("[CareInn] interface error:", error, info?.componentStack);
  }
  render() {
    if (this.state.hasError) {
      const err = this.state.error;
      return (
        <div className="fixed inset-0 bg-slate-900 text-white flex flex-col items-center justify-center p-10 text-center font-sans">
          <h1 className="text-4xl font-black mb-4">System Recovered</h1>
          <p className="text-slate-400 mb-8 max-w-md">An unexpected interface error occurred. The system has automatically rebooted to a stable state.</p>
          <div className="bg-slate-800 p-4 rounded-lg text-left text-xs font-mono text-red-400 mb-8 select-all max-w-xl overflow-auto max-h-[300px]">
            {/* Safari's error.stack carries the frames and NOT the message, so
                a screenshot of this box used to say where it broke without
                ever saying what broke. Name and message first, always. */}
            <div className="text-red-300 font-bold mb-2 whitespace-pre-wrap">
              {err?.name || "Error"}: {err?.message || "(no message)"}
            </div>
            <div className="whitespace-pre-wrap">{err?.stack}</div>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-4 bg-blue-600 rounded-2xl font-bold hover:bg-blue-500 transition-colors"
          >
            Refresh Dashboard
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AuthenticatedApp() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <PasswordGate />;
  }

  return (
    <ThemeProvider>
      <OrderProvider>
        <ErrorBoundary>
          <BedsideScreen />
        </ErrorBoundary>
      </OrderProvider>
    </ThemeProvider>
  );
}

function GlobalNfcListener() {
  const { login } = useAuth();
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const handler = (event: any) => {
      const uid = event.detail as string;

      // Check patient card
      const cards = getAuthorizedCards();
      if (cards[uid]) {
        login(cards[uid].password);
      }

      // Check nurse card
      if (uid === getNurseCardUid()) {
        (window as any).__openCareTeam?.("nurse");
      }
    };
    window.addEventListener("nfc-card-tap", handler);
    return () => window.removeEventListener("nfc-card-tap", handler);
  }, [login]);

  useEffect(() => {
    const handler = () => forceUpdate(n => n + 1);
    window.addEventListener("nfc-cards-updated", handler);
    return () => window.removeEventListener("nfc-cards-updated", handler);
  }, []);

  return null;
}

// Cap the in-memory notification history so an unattended kiosk running
// for days doesn't accumulate an unbounded array (re-scanned every 2s).
// This is transient UI state (missed/expired broadcast popups), cleared on
// checkout — NOT an audit/clinical/legal record, which live server-side.
// Newest entries are kept (they are prepended), so the visible recent
// history is unaffected in practice.
const MAX_ACKNOWLEDGED_BROADCASTS = 50;

export default function App() {
  return (
    <AuthProvider>
      <GlobalNfcListener />
      <AuthenticatedApp />
    </AuthProvider>
  );
}
