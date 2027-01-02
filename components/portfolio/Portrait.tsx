import Image from "next/image";

import { homepageCopy, portfolioConfig } from "./content";
import PortfolioIcon from "./PortfolioIcon";
import styles from "./PortfolioHome.module.scss";

export default function Portrait() {
  const { portrait } = portfolioConfig.identity;
  return (
    <div className={styles.portrait}>
      <svg
        className={styles.orbits}
        viewBox="0 0 520 520"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
      >
        <circle cx="260" cy="260" r="205" opacity=".74" />
        <circle cx="260" cy="260" r="221" strokeDasharray="1 6" opacity=".6" />
        <circle cx="260" cy="260" r="245" opacity=".22" />
        <ellipse
          cx="260"
          cy="260"
          rx="293"
          ry="123"
          transform="rotate(-35 260 260)"
          opacity=".74"
        />
        <ellipse
          cx="260"
          cy="260"
          rx="292"
          ry="122"
          transform="rotate(39 260 260)"
          opacity=".24"
        />
        <g fill="currentColor" stroke="none">
          <path d="M113 53q0 24 24 24-24 0-24 24 0-24-24-24 24 0 24-24Z" />
          <path d="M457 275q0 18 18 18-18 0-18 18 0-18-18-18 18 0 18-18Z" />
          <circle cx="392" cy="54" r="4" />
          <circle cx="46" cy="379" r="5" />
          <circle cx="473" cy="139" r="2.5" />
          <circle cx="174" cy="489" r="2.5" />
        </g>
      </svg>
      <Image
        {...portrait}
        alt={portrait.alt}
        sizes="(max-width: 760px) 56vw, (max-width: 1240px) 33vw, 395px"
        preload
        quality={75}
      />
      <span className={styles.location}>
        <PortfolioIcon name="location" />
        {homepageCopy.hero.profileLocationLabel}
      </span>
    </div>
  );
}
