import type { ReactNode } from "react";
import type { EmployerDomainKind } from "../../content/types";
import styles from "./SectionArt.module.scss";

type DrawingProps = {
  side: "left" | "right";
  className: string;
  children: ReactNode;
  height?: number;
};

function Drawing({ side, className, children, height = 360 }: DrawingProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`${styles.drawing} ${styles[side]} ${className}`}
      viewBox={`0 0 360 ${height}`}
      width="360"
      height={height}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function Node({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="11" opacity=".55" fill="var(--paper)" />
      <circle r="4" fill="currentColor" />
    </g>
  );
}

function Spark({ x, y }: { x: number; y: number }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      fill="currentColor"
      stroke="none"
      d="M-17 0Q0 0 0-17Q0 0 17 0Q0 0 0 17Q0 0-17 0"
    />
  );
}

export function IntroArt() {
  return (
    <>
      <Drawing side="left" className={styles.traces} height={560}>
        <g opacity=".55">
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              transform={`translate(${i * 11} ${-i * 6})`}
              d="M-70 28H36Q82 28 82 74V166C82 274 173 214 173 329V432Q173 479 220 479H322"
            />
          ))}
        </g>
        <path
          d="M-15 10H69Q115 10 115 56V148C115 256 206 196 206 311V414Q206 461 253 461H350"
          className={styles.pulse}
        />
        <path
          d="M0 395H96Q132 395 132 359V162Q132 114 180 114H320"
          strokeDasharray="3 7"
        />
        <Node x={115} y={148} />
        <Node x={206} y={414} />
        <Spark x={231} y={114} />
        <g transform="translate(175 280) rotate(-10)">
          <rect
            x="-57"
            y="-45"
            width="114"
            height="90"
            rx="19"
            fill="var(--paper)"
            strokeWidth="1.8"
          />
          <path
            d="m-21-14-16 14 16 14M7-22-7 22M21-14 37 0 21 14"
            strokeWidth="4"
          />
        </g>
      </Drawing>
      <Drawing side="right" className={styles.layers} height={560}>
        <path
          d="M-10 90h97l88 52 127-74h60M175 40v501M18 195l315 180M23 373l310-178"
          strokeDasharray="3 7"
          opacity=".7"
        />
        <path d="M175 345v66q0 18 16 27l75 43h100M0 493l98-55q18-11 18-31v-46" />
        <Node x={175} y={142} />
        <Node x={116} y={404} />
        <Spark x={266} y={481} />
        <g strokeWidth="1.8">
          {[54, 0, -54].map((shift) => (
            <g key={shift} transform={`translate(0 ${shift})`}>
              <path
                d="M72 279l103-59 103 59v11l-103 59-103-59Z"
                fill="var(--paper)"
              />
              <path
                d="M72 279l103-59 103 59-103 59Z"
                fill="currentColor"
                fillOpacity=".16"
              />
              <path d="M175 338v11" />
            </g>
          ))}
          <path
            d="m141 225 34-20 34 20-34 20Z"
            fill="currentColor"
            fillOpacity=".4"
          />
        </g>
        <path d="M90 294v68m170-68v68M175 142v83" strokeDasharray="2 5" />
        <circle cx="175" cy="225" r="4" fill="currentColor" />
        <Spark x={87} y={149} />
      </Drawing>
    </>
  );
}

export function ImpactArt() {
  return (
    <>
      {(["left", "right"] as const).map((side) => (
        <Drawing side={side} className={styles.graph} key={side} height={208}>
          <path
            opacity=".45"
            d="M0 62h360M0 104h360M0 146h360M78 26v159m52-159v159m52-159v159m52-159v159m52-159v159"
            strokeDasharray="2 6"
          />
          <path
            d="M0 164 78 146 130 104 182 125 234 62 286 104 360 20"
            strokeWidth="1.8"
          />
          <Node x={182} y={125} />
          <Node x={234} y={62} />
        </Drawing>
      ))}
    </>
  );
}

export function EmployerArt({ domain }: { domain: EmployerDomainKind }) {
  if (domain === "hospitality-platform")
    return (
      <>
        <Drawing side="left" className={styles.dining}>
          <g transform="rotate(-17 180 180)">
            <path
              d="M42 0v314h246V0M42 282h246M73 0v282"
              strokeDasharray="5 6"
            />
            <g strokeWidth="2">
              <circle
                cx="180"
                cy="174"
                r="76"
                fill="currentColor"
                fillOpacity=".08"
              />
              <circle cx="180" cy="174" r="62" />
              <circle cx="180" cy="174" r="46" strokeDasharray="1 6" />
              <path
                d="M84 119v110M74 119v28q0 13 10 13t10-13v-28M275 229V119q-12 5-12 58h12"
                strokeWidth="3"
              />
              <circle cx="248" cy="90" r="20" />
              <circle cx="248" cy="90" r="13" />
            </g>
            <Spark x={125} y={69} />
          </g>
        </Drawing>
        <Drawing side="right" className={styles.booking}>
          <g transform="rotate(12 180 180)" strokeWidth="2">
            <rect x="79" y="83" width="202" height="183" rx="22" />
            <path d="M79 138h202M128 67v34m104-34v34" strokeWidth="3" />
            {[0, 1, 2].map((row) => (
              <path
                key={row}
                transform={`translate(105 ${158 + row * 34})`}
                d="M0 0h16v15H0zM33 0h16v15H33zM66 0h16v15H66zM99 0h16v15H99zM132 0h16v15H132z"
                opacity=".55"
              />
            ))}
            <path d="M138 192h16v15h-16z" fill="currentColor" />
            <circle cx="228" cy="242" r="39" fill="var(--paper)" />
            <path d="m210 241 13 13 25-26" strokeWidth="4" />
          </g>
          <path
            d="M3 67h105q66 0 66 66v58m20 58v36q0 35 35 35h120"
            strokeDasharray="3 8"
          />
        </Drawing>
      </>
    );
  return (
    <>
      <Drawing side="left" className={styles.globe}>
        <g transform="rotate(22 180 180)">
          <circle cx="180" cy="180" r="115" strokeWidth="2" />
          <ellipse cx="180" cy="180" rx="67" ry="115" />
          <path d="M180 65v230M65 180h230M88 112q92 42 184 0M88 248q92-42 184 0" />
        </g>
        <path
          d="M15 264Q120 45 252 164T385 79"
          strokeDasharray="4 6"
          strokeWidth="2"
        />
        <path d="M5 87q84 10 171 108t172-112" opacity=".55" />
        <Node x={143} y={122} />
        <Node x={245} y={157} />
      </Drawing>
      <Drawing side="right" className={styles.shopping}>
        <g transform="rotate(13 180 180)" strokeWidth="2">
          <path
            d="M94 126h151l14 143H80z"
            fill="currentColor"
            fillOpacity=".09"
          />
          <path d="M128 144V99a42 42 0 0 1 84 0v45M245 126l25-12 23 132-34 23M94 126l23-12h153" />
          <circle cx="128" cy="144" r="5" />
          <circle cx="212" cy="144" r="5" />
          <path d="M143 174h52l36 36-54 54-36-36z" fill="var(--paper)" />
          <circle cx="158" cy="192" r="6" />
          <path d="M158 192q-33-17-30-48M163 235l41-41m-34 48 41-41M177 249l41-41" />
        </g>
        <Spark x={93} y={71} />
      </Drawing>
    </>
  );
}

export function OpenSourceArt() {
  return (
    <>
      {(["left", "right"] as const).map((side) => (
        <Drawing side={side} className={styles.branch} key={side} height={180}>
          <g
            transform={
              side === "right" ? "translate(360 180) rotate(180)" : undefined
            }
          >
            <path d="M0 106h360M112 106c49 0 24-50 74-50h158" strokeWidth="2" />
            <path
              className={styles.pulse}
              d="M2 106h110c49 0 24-50 74-50h154"
            />
            <Node x={112} y={106} />
            <Node x={201} y={56} />
            <Node x={258} y={106} />
          </g>
        </Drawing>
      ))}
    </>
  );
}

// One 8 × 8 board, reused at different angles around the chess project.
function Board({ id }: { id: string }) {
  return (
    <>
      <defs>
        <pattern
          id={id}
          width="80"
          height="80"
          x="20"
          y="20"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0h40v40H0zM40 40h40v40H40z"
            fill="currentColor"
            stroke="none"
          />
        </pattern>
      </defs>
      <path d="M20 20h320v320H20z" fill={`url(#${id})`} fillOpacity=".42" />
      <path d="M12 12h336v336H12z" />
    </>
  );
}

export function ChessArt() {
  return (
    <>
      <Drawing side="left" className={styles.queenside}>
        <g transform="rotate(-15 180 180)">
          <Board id="queenside-squares" />
          <g
            transform="translate(180 180)"
            strokeWidth="2.6"
            fill="var(--paper)"
          >
            <path d="M-47-62h21v18h15v-18h22v18h15v-18h21v39l-16 13 5 47 11 10v15h-94V47l11-10 5-47-16-13Z" />
            <path d="M-47-23h94M-31-10h62M-36 37h72M-47 47h94M-21-1l-3 30" />
          </g>
        </g>
      </Drawing>
      <Drawing side="right" className={styles.kingside}>
        <g transform="rotate(12 180 180)">
          <Board id="kingside-squares" />
          <path
            d="M80 200v-40h80M200 200h80v-40"
            strokeDasharray="4 6"
            strokeWidth="2.5"
          />
          <g className={styles.move}>
            <path
              d="M60 180h40v40H60zM260 140h40v40h-40z"
              fill="currentColor"
            />
          </g>
          <g strokeWidth="2.5" fill="var(--paper)">
            <path d="M122 236c0-34 40-49 39-76l-31 20-17-12 19-35 18-14-1-22 23 11c54 4 70 52 62 128Z" />
            <path d="M126 224h108M181 117c34 18 36 61 28 98M186 163c3 20-11 35-29 48M115 236h126v15H115z" />
            <circle cx="152" cy="137" r="3" fill="currentColor" />
          </g>
        </g>
      </Drawing>
    </>
  );
}

export function AboutArt() {
  return (
    <Drawing side="left" className={styles.personal}>
      <g transform="rotate(-10 180 180)">
        <Board id="personal-squares" />
        <path
          d="M118 246c0-24 24-24 24-41v-6h76v6c0 17 24 17 24 41zM141 199c16-12 18-27 18-53a35 35 0 1 1 42 0c0 26 2 41 18 53Z"
          strokeWidth="2.5"
          fill="var(--paper)"
        />
        <path d="M139 162h82m-88 61h94M116 247h128v13H116Z" strokeWidth="3" />
      </g>
    </Drawing>
  );
}

export function SkillsArt() {
  return (
    <Drawing side="right" className={styles.atom}>
      <g strokeWidth="2">
        {[0, 60, 120].map((angle) => (
          <ellipse
            transform={`rotate(${angle} 180 180)`}
            key={angle}
            cx="180"
            cy="180"
            rx="124"
            ry="47"
          />
        ))}
        <circle
          cx="180"
          cy="180"
          r="21"
          fill="currentColor"
          fillOpacity=".42"
        />
      </g>
      <circle cx="180" cy="180" r="142" strokeDasharray="1 7" />
      <Node x={304} y={180} />
      <Node x={118} y={73} />
      <Node x={118} y={287} />
    </Drawing>
  );
}

export function ContactArt() {
  return (
    <>
      <Drawing side="left" className={styles.letter}>
        <path
          d="M5 75c79 65 57 136 173 123s70 108 186 118"
          strokeDasharray="4 7"
          strokeWidth="2"
        />
        <g
          transform="rotate(-18 180 180)"
          strokeWidth="2.5"
          fill="var(--paper)"
        >
          <rect x="93" y="122" width="174" height="115" rx="12" />
          <path d="m98 231 60-54h44l60 54M96 125l84 72 84-72" />
          <path d="M48 155h27m-53 24h53m-17 24h17" />
        </g>
      </Drawing>
      <Drawing side="right" className={styles.plane}>
        <path
          d="M0 290c73 15 165-53 94-68-56-11-24 150 82-8"
          strokeDasharray="4 8"
          strokeWidth="2.4"
        />
        <g strokeWidth="2.6">
          <path
            d="m102 151 170-70-62 168-36-45-24 21-6-52Z"
            fill="currentColor"
            fillOpacity=".12"
          />
          <path d="M144 173 272 81 161 187l13 17M161 187l-11 38" />
        </g>
        <Spark x={93} y={96} />
      </Drawing>
    </>
  );
}
