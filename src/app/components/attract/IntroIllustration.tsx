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
const DIM = "rgba(255,255,255,0.34)";
const GLASS = "rgba(78,190,227,0.16)";

/**
 * The gesture that gates everything else: a hand takes the swing arm, draws the
 * bedside screen in over the bed, and taps it. Loops forever.
 */
function ArmIllustration() {
  return (
    <svg
      className="attract-illustration"
      viewBox="0 0 640 380"
      fill="none"
      role="img"
      aria-hidden="true"
    >
      {/* ── The bed, bottom-left: the place the screen is being brought to ── */}
      <g opacity="0.75">
        {/* pillow */}
        <rect x="18" y="246" width="118" height="54" rx="22" fill={DIM} />
        {/* mattress */}
        <rect x="18" y="296" width="268" height="40" rx="16" fill={DIM} />
        {/* bed frame */}
        <path
          d="M18 336 L18 364 M286 336 L286 364"
          stroke={DIM}
          strokeWidth="7"
          strokeLinecap="round"
        />
      </g>

      {/* ── The wall mount and the arm, right ── */}
      <rect x="600" y="104" width="22" height="150" rx="9" fill={DIM} />
      <path
        d="M600 170 L470 170"
        stroke={DIM}
        strokeWidth="11"
        strokeLinecap="round"
      />
      <circle cx="470" cy="170" r="13" fill={DIM} />

      {/* ── The screen, on the end of the arm. This group is what moves. ── */}
      <g className="attract-arm__screen">
        {/* the second arm segment, hinged at the elbow above */}
        <path
          d="M470 170 L336 196"
          stroke={ACCENT}
          strokeWidth="11"
          strokeLinecap="round"
        />
        {/* bezel */}
        <rect
          x="150"
          y="92"
          width="196"
          height="140"
          rx="16"
          fill={GLASS}
          stroke={INK}
          strokeWidth="6"
        />
        {/* a hint of the UI inside */}
        <rect x="170" y="112" width="72" height="12" rx="6" fill={ACCENT} />
        <rect x="170" y="136" width="156" height="9" rx="4.5" fill={DIM} />
        <rect x="170" y="156" width="124" height="9" rx="4.5" fill={DIM} />
        <rect x="170" y="186" width="60" height="28" rx="10" fill={ACCENT} opacity="0.85" />

        {/* the tap pulse, over the screen's button */}
        <circle
          className="attract-arm__tap"
          cx="200"
          cy="200"
          r="30"
          fill="none"
          stroke={ACCENT}
          strokeWidth="5"
        />
      </g>

      {/* ── The hand that draws it in ── */}
      <g className="attract-arm__hand">
        <path
          d="M392 206 c0 -16 8 -26 20 -26 c10 0 15 7 16 15 l2 22 l0 -56 c0 -12 8 -20 18 -20 c10 0 18 8 18 20 l0 52 l0 -34 c0 -12 8 -19 18 -19 c10 0 17 7 17 19 l0 36 l0 -22 c0 -11 7 -18 16 -18 c10 0 17 7 17 19 l0 58 c0 40 -26 68 -66 68 l-26 0 c-26 0 -42 -14 -52 -38 l-18 -44 c-5 -12 1 -22 12 -26 c9 -4 18 0 23 10 l7 14 z"
          fill={INK}
          opacity="0.95"
        />
      </g>

      {/* ── The direction of travel ── */}
      <path
        d="M330 300 L196 300 M214 286 L196 300 L214 314"
        stroke={ACCENT}
        strokeWidth="7"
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
        opacity="0.5"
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
          y="232"
          fill={INK}
          fontSize="40"
          fontWeight="800"
          letterSpacing="2"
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
