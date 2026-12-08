/* ═══════════════════════════════════════════════════════════════════════════
 * ATTRACT REEL — the two introduction illustrations
 *
 * Drawn rather than photographed, for the reason the design doc gives: a film
 * would need one render per hospital and per language, and could not point at
 * the live sign-in field. These are inline SVG with no external assets, so
 * they cost nothing to decode and cannot 404.
 *
 * All motion lives in attract.css and touches transform/opacity only.
 *
 * Renders ABOVE ThemeProvider. No theme imports.
 * ═══════════════════════════════════════════════════════════════════════════ */

const INK = "#FFFFFF";
const ACCENT = "#4EBEE3";
const DIM = "rgba(255,255,255,0.26)";
const SKIN = "#A8DCEF";   // the patient, told apart from the white bed
const GLASS = "rgba(78,190,227,0.16)";

/**
 * The gesture that gates everything else: a hand takes the swing arm, draws the
 * bedside screen in over the bed, and taps it. Loops forever.
 */
function ArmIllustration() {
  return (
    <svg
      className="attract-illustration attract-illustration--arm"
      viewBox="0 0 640 380"
      fill="none"
      role="img"
      aria-hidden="true"
    >
      {/* ── The patient, in bed, on the left ──
          Drawn as the subject rather than the furniture: what is being taught
          is that THEY may take hold of it. */}
      <g>
        <rect x="8" y="276" width="300" height="32" rx="14" fill={DIM} />
        <path d="M24 308 L24 350 M292 308 L292 350" stroke={DIM} strokeWidth="9" strokeLinecap="round" />
        <path d="M8 276 L8 204 a16 16 0 0 1 16 -16 l40 0" stroke={DIM} strokeWidth="9" strokeLinecap="round" fill="none" />
        <rect x="26" y="200" width="86" height="48" rx="22" fill={DIM} />
        {/* blanket over the legs */}
        <path d="M126 276 L286 276 l0 -20 a26 26 0 0 0 -26 -22 l-112 0 a22 22 0 0 0 -22 22 z" fill={DIM} />
        {/* head and torso */}
        <circle cx="94" cy="212" r="29" fill={SKIN} />
        <path d="M68 252 a34 34 0 0 1 62 0 l0 24 l-62 0 z" fill={SKIN} />
      </g>

      {/* ── The wall mount and the fixed half of the arm, right ── */}
      <rect x="604" y="100" width="20" height="170" rx="9" fill={DIM} />
      <path d="M604 166 L540 166" stroke={DIM} strokeWidth="12" strokeLinecap="round" />
      <circle cx="540" cy="166" r="14" fill={DIM} />

      {/* ── What moves: the arm's free half, the screen, and the hand on it ── */}
      <g className="attract-arm__screen">
        <path d="M540 166 L482 178" stroke={ACCENT} strokeWidth="12" strokeLinecap="round" />

        {/* the patient's reaching forearm, drawn under the screen */}
        <path d="M126 254 L288 212" stroke={SKIN} strokeWidth="24" strokeLinecap="round" />

        {/* the screen */}
        <rect x="306" y="96" width="186" height="140" rx="18" fill={GLASS} stroke={INK} strokeWidth="7" />
        <rect x="326" y="118" width="70" height="13" rx="6.5" fill={ACCENT} />
        <rect x="326" y="145" width="144" height="10" rx="5" fill={DIM} />
        <rect x="326" y="166" width="112" height="10" rx="5" fill={DIM} />
        <rect x="326" y="194" width="66" height="28" rx="11" fill={ACCENT} opacity="0.9" />

        <circle className="attract-arm__tap" cx="359" cy="208" r="32" fill="none" stroke={ACCENT} strokeWidth="6" />

        {/* the hand, closed around the near edge, drawn over it */}
        <g>
          <rect x="282" y="176" width="48" height="56" rx="22" fill={SKIN} />
          <rect x="292" y="166" width="15" height="30" rx="7.5" fill={SKIN} />
          <rect x="311" y="168" width="15" height="28" rx="7.5" fill={SKIN} />
        </g>
      </g>

      {/* ── The direction of travel ── */}
      <path
        d="M470 324 L306 324 M332 304 L306 324 L332 344"
        stroke={ACCENT}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
      />
    </svg>
  );
}

/**
 * Where the number is. A wristband with an MRN, and a cue that runs toward the
 * inline-start edge of the panel — the side the real sign-in field is on.
 */
function MrnIllustration() {
  return (
    <svg
      className="attract-illustration"
      viewBox="0 0 640 380"
      fill="none"
      role="img"
      aria-hidden="true"
    >
      {/* ── The wrist ── */}
      <path
        d="M300 118 c74 0 128 30 170 74 c20 20 34 44 42 70"
        stroke={DIM}
        strokeWidth="46"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* ── The band and its label ── */}
      <g className="attract-band__body">
        {/* the band, wrapping the wrist */}
        <rect
          x="276"
          y="112"
          width="54"
          height="186"
          rx="20"
          fill={ACCENT}
          opacity="0.3"
        />
        <rect
          x="276"
          y="112"
          width="54"
          height="186"
          rx="20"
          fill="none"
          stroke={ACCENT}
          strokeWidth="5"
        />

        {/* the printed label */}
        <rect
          x="330"
          y="150"
          width="206"
          height="110"
          rx="14"
          fill={GLASS}
          stroke={INK}
          strokeWidth="5"
        />
        <text
          x="350"
          y="186"
          fill={ACCENT}
          fontSize="20"
          fontWeight="800"
          letterSpacing="2"
        >
          MRN
        </text>
        <text
          x="350"
          y="230"
          fill={INK}
          fontSize="34"
          fontWeight="800"
          letterSpacing="1"
        >
          482 1730
        </text>
      </g>

      {/* ── The cue, running toward the field ── */}
      <g className="attract-band__cue">
        <path
          d="M252 205 L104 205 M128 183 L104 205 L128 227"
          stroke={ACCENT}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function IntroIllustration({ kind }: { kind: "arm" | "mrn" }) {
  return kind === "arm" ? <ArmIllustration /> : <MrnIllustration />;
}
