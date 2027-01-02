import type { EmployerDomainKind } from "../../content/types";
import styles from "./SectionArt.module.scss";

const decorative = {
  "aria-hidden": true,
  focusable: false,
  fill: "none",
  stroke: "currentColor",
  preserveAspectRatio: "none",
} as const;

// A family of curves shares the portrait's orbit and flattens above the metrics.
function contour(i: number) {
  return `M-50 ${284 + i * 17}
    C140 ${630 + i * 9} 375 ${748 - i * 6} 693 ${670 - i * 2.6}
    S1035 ${413 + i * 4} 1190 ${365 + i * 3}
    S1510 ${302 - i * 10} 1650 ${95 - i * 4}`;
}

export function IntroArt() {
  return (
    <svg {...decorative} viewBox="0 0 1600 720" className={styles.flow}>
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={contour(i)} />
      ))}
      <path className={styles.glint} pathLength="100" d={contour(6)} />
    </svg>
  );
}

function FloorPlan() {
  return (
    <svg {...decorative} viewBox="0 0 860 480" className={styles.plan}>
      <defs>
        <pattern
          id="dining-room"
          width="250"
          height="132"
          patternUnits="userSpaceOnUse"
        >
          <g strokeWidth="1.6">
            <rect x="18" y="29" width="80" height="74" rx="8" />
            <path d="M29 24v-8h21v8m15 0v-8h21v8M29 108v8h21v-8m15 0v8h21v-8" />
            <circle cx="185" cy="66" r="37" />
            <path d="M172 25v-8h26v8m0 82v8h-26v-8m-28-54h-8v26h8m82 0h8V53h-8" />
          </g>
          <g opacity=".6">
            <circle cx="185" cy="66" r="9" />
            <path d="M48 66h20M58 56v20" />
          </g>
        </pattern>
      </defs>
      <g transform="rotate(-15 430 240)">
        <path d="M-52 8h930v460H-52z" fill="url(#dining-room)" stroke="none" />
        <path
          d="M-10 0h768v415H-10M-10 407h760V0M250 0v396M500 0v396"
          strokeDasharray="4 7"
        />
      </g>
    </svg>
  );
}

function MarketRoutes() {
  return (
    <svg {...decorative} className={styles.routes} viewBox="0 0 780 480">
      <g transform="rotate(-22 390 330)" opacity=".68">
        {[86, 170, 242, 298, 320].map((radius) => (
          <ellipse key={radius} cx="390" cy="330" rx={radius} ry="320" />
        ))}
        <path d="M70 330h640M90 218q300 78 600 0M142 128q248 84 496 0M236 50q154 56 308 0" />
      </g>
      <path
        d="M82 298Q236-31 477 160Q525 12 695 120M275 230Q333 72 477 160L620 288"
        strokeDasharray="5 5"
        strokeWidth="2"
      />
      {[
        [275, 230],
        [477, 160],
        [620, 288],
        [695, 120],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="12" />
          <circle r="5" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

export function EmployerArt({ domain }: { domain: EmployerDomainKind }) {
  return domain === "hospitality-platform" ? <FloorPlan /> : <MarketRoutes />;
}

// Keep the board's squares aligned to the top of the project when details expand.
export function ChessArt() {
  return (
    <svg {...decorative} className={styles.board}>
      <defs>
        <pattern
          id="board-squares"
          width="2"
          height="2"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-14) skewX(25) scale(64 43)"
        >
          <path d="M0 0h1v1H0zM1 1h1v1H1z" fill="currentColor" stroke="none" />
        </pattern>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill="url(#board-squares)"
        stroke="none"
      />
    </svg>
  );
}

export function ContactArt() {
  return (
    <svg {...decorative} className={styles.ripples} viewBox="0 0 1440 530">
      <g transform="rotate(-24 948 306)">
        {Array.from({ length: 24 }, (_, i) => (
          <ellipse key={i} cx="948" cy="306" rx={70 + i * 26} ry={22 + i * 9} />
        ))}
      </g>
    </svg>
  );
}
