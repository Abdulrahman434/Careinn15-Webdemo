import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme, MOMENT, WEIGHT, LEADING, SPACE, SHADOW } from "./ThemeContext";
import { useLocale } from "./i18n";
import { useMoments, useCardTheme, resolveService, type Shown } from "./MomentsScreenSaver";
import { useMomentsFeed } from "../lib/momentsFeed";
import { apps } from "../utils/androidBridge";
import { MOMENTS_HERO as H } from "./homeLayout";

/**
 * Layout 5's Moments card: the moments due now, from the same engine as the
 * Moments screensaver (useMoments), one at a time with a fade. Renders nothing
 * when none are due, so the hub grid below takes the space back.
 * The rotation time comes from the dashboard (feed settings.rotate_seconds),
 * else the screensaver's.
 */

const clamp = (lines: number): CSSProperties => ({ display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" });
const pill: CSSProperties = { height: H.badgeHeight, padding: `0 ${SPACE[3]}`, borderRadius: "999px", gap: SPACE[1], color: MOMENT.palette.text, fontSize: H.badgeText, fontWeight: WEIGHT.semibold, boxShadow: MOMENT.palette.lift };

function Slide({ moment }: { moment: Shown }) {
  const theme = useCardTheme(moment.color);
  const [broken, setBroken] = useState(false);
  const Icon = moment.badge?.icon;
  const people = moment.layout === "people" ? moment.people ?? [] : [];
  return (
    <div className="absolute inset-0" style={{ background: people.length ? `linear-gradient(135deg, ${theme.primary}, ${theme.primaryDark})` : MOMENT.palette.photoBase }}>
      {!people.length && moment.image && !broken && (
        <img src={moment.image} alt="" draggable={false} onError={() => setBroken(true)} className="absolute inset-0" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      )}
      {!people.length && <div className="absolute inset-0" style={{ background: MOMENT.palette.photoFade }} />}
      {people.length > 0 && (
        <div className="absolute flex" style={{ insetInlineEnd: SPACE[6], top: 0, bottom: 0, alignItems: "center", gap: SPACE[3] }}>
          {people.map((p) => (
            <div key={p.name} className="flex flex-col items-center text-center" style={{ color: MOMENT.palette.text }}>
              <div style={{ width: MOMENT.size.avatarSolo, height: MOMENT.size.avatarSolo, borderRadius: "50%", overflow: "hidden", border: MOMENT.palette.ring, background: MOMENT.palette.textSoft }}>
                {p.photo && <img src={p.photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
              </div>
              <div style={{ fontSize: MOMENT.size.personName, fontWeight: WEIGHT.bold, marginTop: SPACE[1] }}>{p.name}</div>
              <div style={{ fontSize: MOMENT.size.personRole, color: MOMENT.palette.textSoft }}>{p.role}</div>
            </div>
          ))}
        </div>
      )}
      {moment.badge && Icon && (
        <div className="absolute flex items-center" style={{ ...pill, top: H.inset, insetInlineEnd: H.inset, background: theme.primary }}>
          <Icon size={H.badgeIcon} />
          <span style={{ fontWeight: WEIGHT.bold }}>{moment.badge.big}</span>
          {moment.badge.small && <span>· {moment.badge.small}</span>}
        </div>
      )}
      <div className="absolute" style={{ insetInline: 0, bottom: 0, padding: H.textPad, maxWidth: people.length ? "60%" : "75%" }}>
        <div style={{ color: MOMENT.palette.text, fontSize: H.title, fontWeight: WEIGHT.bold, lineHeight: LEADING.tight, ...clamp(2) }}>{moment.title}</div>
        {moment.subtitle && (
          <div style={{ color: MOMENT.palette.textSoft, fontSize: H.subtitle, lineHeight: LEADING.compact, marginTop: SPACE[1], ...clamp(2) }}>{moment.subtitle}</div>
        )}
      </div>
    </div>
  );
}

function MomentsHeroCardInner({ onService }: { onService?: (key: string) => void }) {
  const { theme } = useTheme();
  const { dir, isRTL, fontFamily } = useLocale();
  const feed = useMomentsFeed();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 15_000); return () => clearInterval(id); }, []);

  const moments = useMoments(now);
  const count = moments.length;
  const [index, setIndex] = useState(0);
  const at = count ? index % count : 0;
  const active = count ? moments[at] : null;
  const next = count > 1 ? moments[(at + 1) % count] : null;
  const rotateMs = (feed?.settings?.rotate_seconds ?? 0) > 0 ? feed!.settings!.rotate_seconds! * 1000 : MOMENT.rotateMs;

  // Restarts on every change, so a swipe gets a full turn before the next fade.
  useEffect(() => {
    if (count < 2) return;
    const id = setTimeout(() => setIndex((i) => i + 1), rotateMs);
    return () => clearTimeout(id);
  }, [index, count, rotateMs]);

  useEffect(() => { if (next?.image) new Image().src = next.image; }, [next?.image]);

  const serviceRef = useRef(onService);
  serviceRef.current = onService;
  const start = useRef<number | null>(null);

  if (!active) return null;

  const go = (step: number) => setIndex((i) => ((i % count) + step + count) % count);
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
          <Slide moment={active} />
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
