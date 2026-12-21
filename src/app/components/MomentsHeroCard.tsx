import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme, MOMENT, WEIGHT, LEADING, SPACE, SHADOW } from "./ThemeContext";
import { useLocale } from "./i18n";
import { useMoments, useMomentRotation, useCardTheme, resolveService, type Shown } from "./MomentsScreenSaver";
import { pickImage, useMomentsFeed } from "../lib/momentsFeed";
import { onMinute } from "../lib/momentRules";
import { backgroundNow } from "../lib/timedImages";
import { fillWords, greetingNow } from "../lib/greetings";
import { deviceSerial } from "../lib/tabletLink";
import { usePatientInfo } from "../lib/usePatientInfo";
import { apps } from "../utils/androidBridge";
import { MOMENTS_HERO as H } from "./homeLayout";

/**
 * Layout 5's Moments card: the moments due now, from the same engine as the
 * Moments screensaver (useMoments), one at a time with a fade. When none are
 * due it shows the hospital's background photo with its message (useResting),
 * so the card never leaves an empty space.
 * Each card stays for its priority's rotation time from the dashboard
 * (useMomentRotation); "Always on" pins it, and a card that has just come due goes first.
 */

const clamp = (lines: number): CSSProperties => ({ display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" });
type SlideSize = { title: string; subtitle: string; badgeHeight: string; badgeText: string; badgeIcon: number; inset: string; textPad: string; avatar?: number; peopleTop?: string };

/** One Moment card's look, shared by this card and the Moments screen saver (sized by `size`). */
export function MomentSlide({ moment, size = H, ratio = "3:1" }: { moment: Shown; size?: SlideSize; ratio?: "3:1" | "16:9" }) {
  const pill: CSSProperties = { height: size.badgeHeight, padding: `0 ${SPACE[3]}`, borderRadius: "999px", gap: SPACE[1], color: MOMENT.palette.text, fontSize: size.badgeText, fontWeight: WEIGHT.semibold, boxShadow: MOMENT.palette.lift };
  const avatar = size.avatar ?? MOMENT.size.avatarSolo;
  const theme = useCardTheme(moment.color);
  const [broken, setBroken] = useState(false);
  const Icon = moment.badge?.icon;
  const people = moment.layout === "people" ? moment.people ?? [] : [];
  return (
    <div className="absolute inset-0" style={{ background: people.length ? `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})` : MOMENT.palette.photoBase }}>
      {!people.length && moment.image && !broken && (
        <img src={pickImage(moment.images, ratio, moment.image)} alt="" draggable={false} onError={() => setBroken(true)} className="absolute inset-0" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      )}
      {!people.length && <div className="absolute inset-0" style={{ background: MOMENT.palette.photoFade }} />}
      {people.length > 0 && (
        <div className="absolute flex" style={{ insetInlineEnd: SPACE[6], top: size.peopleTop ?? 0, bottom: 0, alignItems: size.peopleTop ? "flex-start" : "center", gap: SPACE[3] }}>
          {people.map((p) => (
            <div key={p.name} className="flex flex-col items-center text-center" style={{ color: MOMENT.palette.text }}>
              <div style={{ width: avatar, height: avatar, borderRadius: "50%", overflow: "hidden", border: MOMENT.palette.ring, background: MOMENT.palette.textSoft }}>
                {p.photo && <img src={p.photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
              </div>
              <div style={{ fontSize: MOMENT.size.personName, fontWeight: WEIGHT.bold, marginTop: SPACE[1] }}>{p.name}</div>
              <div style={{ fontSize: MOMENT.size.personRole, color: MOMENT.palette.textSoft }}>{p.role}</div>
            </div>
          ))}
        </div>
      )}
      {moment.badge && Icon && (
        <div className="absolute flex items-center" style={{ ...pill, top: size.inset, insetInlineEnd: size.inset, background: theme.primary }}>
          <Icon size={size.badgeIcon} />
          <span style={{ fontWeight: WEIGHT.bold }}>{moment.badge.big}</span>
          {moment.badge.small && <span>· {moment.badge.small}</span>}
        </div>
      )}
      <div className="absolute" style={{ insetInline: 0, bottom: 0, padding: size.textPad, maxWidth: !people.length ? "75%" : size.peopleTop ? "100%" : "60%" }}>
        <div style={{ color: MOMENT.palette.text, fontSize: size.title, fontWeight: WEIGHT.bold, lineHeight: LEADING.tight, ...clamp(2) }}>{moment.title}</div>
        {moment.subtitle && (
          <div style={{ color: MOMENT.palette.textSoft, fontSize: size.subtitle, lineHeight: LEADING.compact, marginTop: SPACE[1], ...clamp(2) }}>{moment.subtitle}</div>
        )}
      </div>
    </div>
  );
}

/** What the card shows with no moment due: the hospital's background photo now, with its message, else the greeting for the time of day. */
function useResting(now: Date): Shown {
  const { theme } = useTheme();
  const { t, locale } = useLocale();
  const feed = useMomentsFeed();
  const { isGuest, greetingName, displayName, displayRoom } = usePatientInfo();
  const slot = backgroundNow(feed, now, theme.location, deviceSerial());
  const usual = greetingNow(now, theme.location);
  const lang = locale as "en" | "ar" | "ur";
  const guest = t("greeting.valuedGuest");
  const vars = {
    patientName: greetingName,
    firstName: isGuest ? guest : displayName.trim().split(/\s+/)[0] || guest,
    room: isGuest ? "" : displayRoom,
  };
  // Staff write English and Arabic; an Urdu screen shows the English of a message that was written.
  const words = (key: "title" | "subtitle") => fillWords(slot?.[key]?.[lang]?.trim() || (lang === "ur" && slot?.[key]?.en?.trim()) || usual[key][lang], vars);
  const title = words("title");
  const image = slot?.image || theme.heroImageUrls?.[0];
  return { id: `background-${image}-${title}`, layout: "photo", title, subtitle: words("subtitle"), image };
}

function MomentsHeroCardInner({ onService }: { onService?: (key: string) => void }) {
  const { theme } = useTheme();
  const { dir, isRTL, fontFamily } = useLocale();
  const feed = useMomentsFeed();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = setInterval(tick, 15_000);
    const stop = onMinute(tick);
    return () => { clearInterval(id); stop(); };
  }, []);

  const { list: moments, at, active: due, go } = useMomentRotation(useMoments(now));
  const resting = useResting(now);
  const active = due ?? resting;
  const count = moments.length;
  const next = count > 1 ? moments[(at + 1) % count] : null;

  useEffect(() => { if (next?.image) new Image().src = next.image; }, [next?.image]);

  const serviceRef = useRef(onService);
  serviceRef.current = onService;
  const start = useRef<number | null>(null);

  const onUp = (x: number) => {
    if (start.current == null) return;
    const dx = x - start.current;
    start.current = null;
    if (Math.abs(dx) > H.swipePx) {
      if (count > 1) go((dx < 0) !== isRTL ? 1 : -1);
      return;
    }
    const a = active.action && resolveService(active.action, feed?.packages);
    if (!a) return;
    if (a.type === "screen") serviceRef.current?.(a.target);
    else if (a.kind === "apk") apps.launch(a.target);
  };

  return (
    <div
      dir={dir}
      className="relative shrink-0 overflow-hidden select-none"
      style={{ height: H.height, borderRadius: theme.radiusCard, boxShadow: SHADOW.lg, fontFamily, textAlign: "start", touchAction: "pan-y", cursor: active.action ? "pointer" : "default" }}
      onPointerDown={(e) => { start.current = e.clientX; }}
      onPointerUp={(e) => onUp(e.clientX)}
      onPointerCancel={() => { start.current = null; }}
    >
      <AnimatePresence initial={false}>
        <motion.div key={active.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: H.fadeMs / 1000 }}>
          <MomentSlide moment={active} />
        </motion.div>
      </AnimatePresence>
      {count > 1 && (
        <div className="absolute flex" style={{ bottom: H.dotsBottom, left: "50%", transform: "translateX(-50%)", gap: SPACE[1] }}>
          {moments.map((m, i) => (
            <span key={m.id} style={{ width: i === at ? SPACE[4] : "12px", height: "12px", borderRadius: "999px", background: i === at ? MOMENT.palette.text : MOMENT.palette.dot, transition: "width 0.4s ease" }} />
          ))}
        </div>
      )}
    </div>
  );
}

export const MomentsHeroCard = memo(MomentsHeroCardInner, () => true);
