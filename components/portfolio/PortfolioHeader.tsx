import { useEffect, useRef, useState } from "react";

import BrandMark from "./BrandMark";
import { homepageCopy, navigation, portfolioConfig } from "./content";
import PortfolioIcon from "./PortfolioIcon";
import styles from "./PortfolioHome.module.scss";

function ThemeButton() {
  const [dark, setDark] = useState<boolean>();

  useEffect(() => {
    // The document bootstrap resolves saved and system preferences before paint.
    setDark(document.documentElement.dataset.portfolioTheme === "dark");
  }, []);

  function changeTheme() {
    const nextDark = document.documentElement.dataset.portfolioTheme !== "dark";
    const theme = nextDark ? "dark" : "light";
    document.documentElement.dataset.portfolioTheme = theme;
    document
      .getElementById("portfolio-theme-color")
      ?.setAttribute("content", nextDark ? "#080808" : "#fbfaf7");
    setDark(nextDark);
    try {
      window.localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Keep the chosen theme for this visit if storage is unavailable.
    }
  }

  return (
    <button
      className={styles.theme}
      type="button"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={changeTheme}
    >
      <PortfolioIcon name="moon" />
      <PortfolioIcon name="sun" />
    </button>
  );
}

export default function PortfolioHeader() {
  const { header } = homepageCopy;
  const menu = useRef<HTMLDetailsElement>(null);
  const desktop = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = menu.current;
    if (!element) return;
    const wide = window.matchMedia("(min-width: 801px)");
    function dismiss(event: Event) {
      if (event.target instanceof Node && !element?.contains(event.target)) {
        element?.removeAttribute("open");
      }
    }
    function onResize() {
      if (!wide.matches || !element?.open) return;
      if (element.contains(document.activeElement)) {
        desktop.current?.querySelector("a")?.focus({ preventScroll: true });
      }
      element.open = false;
    }

    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    wide.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      wide.removeEventListener("change", onResize);
    };
  }, []);

  const links = navigation.map(({ href, label }) => (
    <a
      key={href}
      href={href}
      onClick={() => {
        if (menu.current) menu.current.open = false;
      }}
    >
      {label}
    </a>
  ));

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <a
          className={styles.brand}
          href="#top"
          aria-label={portfolioConfig.identity.fullName + ", home"}
        >
          <BrandMark decorative />
          {portfolioConfig.identity.fullName}
        </a>
        <nav
          ref={desktop}
          aria-label={header.primaryNavigationLabel}
          className={styles.desktopNav}
        >
          {links}
        </nav>
        <ThemeButton />
        <details
          className={styles.menu}
          ref={menu}
          onKeyDown={(event) => {
            if (event.key === "Escape" && event.currentTarget.open) {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary
            aria-label="Navigation menu"
            aria-controls="mobile-navigation"
          >
            <PortfolioIcon name="menu" />
            <PortfolioIcon name="close" />
          </summary>
          <nav aria-label={header.mobileNavigationLabel} id="mobile-navigation">
            {links}
          </nav>
        </details>
      </div>
    </header>
  );
}
