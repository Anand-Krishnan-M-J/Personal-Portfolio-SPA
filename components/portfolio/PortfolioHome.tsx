import localFont from "next/font/local";
import Image from "next/image";

import Portrait from "./Portrait";
import SectionTitle from "./SectionTitle";

import {
  homepageCopy,
  impactMetrics,
  portfolioConfig,
  resumeData,
  skillGroups,
} from "./content";
import DefaultResumeDownload from "./DefaultResumeDownload";
import Experience from "./Experience";
import PortfolioHeader from "./PortfolioHeader";
import PortfolioIcon from "./PortfolioIcon";
import styles from "./PortfolioHome.module.scss";

const manrope = localFont({
  src: "./fonts/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--sans",
  display: "swap",
});
const instrument = localFont({
  src: "./fonts/instrument-serif-latin-400-italic.woff2",
  style: "italic",
  weight: "400",
  variable: "--serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const { about, contact, footer, header, hero, skills, work } = homepageCopy;
const { identity, project } = portfolioConfig;
const { personalInfo } = resumeData;

function Intro() {
  return (
    <section id="top" aria-labelledby="intro-title" className={styles.hero}>
      <div className={styles.intro}>
        <p className={styles.kicker}>{identity.jobTitle}</p>
        <h1 id="intro-title">
          {hero.headlineLead} <em>{hero.headlineEmphasis}</em>
        </h1>
        <p className={styles.bio}>{hero.intro}</p>
        <div className={styles.actions}>
          <a className={styles.primary} href="#experience">
            {hero.primaryActionLabel}
            <PortfolioIcon name="arrowDown" />
          </a>
          <DefaultResumeDownload className={styles.secondary} compact />
        </div>
      </div>
      <Portrait />
    </section>
  );
}

const metricIcons = {
  "active-users": "users",
  countries: "globe",
  conversion: "trend",
  customers: "addUser",
} as const;

function Impact() {
  return (
    <section
      className={styles.metrics}
      aria-label={homepageCopy.impactAriaLabel}
    >
      <dl>
        {impactMetrics.map(({ id, value, label }) => (
          <div key={id}>
            <dt>{label}</dt>
            <dd>
              <PortfolioIcon
                name={metricIcons[id as keyof typeof metricIcons] ?? "trend"}
              />
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SelectedWork() {
  const details = resumeData.projects.find(
    ({ name }) => name === project.resumeProjectName,
  )?.details;
  return (
    <section className={styles.section} id="work" aria-labelledby="work-title">
      <SectionTitle id="work-title" text={work.heading} />
      <article
        className={styles.project}
        aria-labelledby="wizards-chess-title"
        id={project.id}
      >
        <a
          className={styles.preview}
          href={project.liveUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={work.projectLinkLabel}
        >
          <Image
            {...project.image}
            alt={project.image.alt}
            loading="lazy"
            sizes="(max-width: 760px) 100vw, (max-width: 1260px) 65vw, 760px"
          />
        </a>
        <div className={styles.projectCopy}>
          <p className={styles.kicker}>{project.eyebrow}</p>
          <h3 id="wizards-chess-title">{project.name}</h3>
          <p>{project.description}</p>
          <ul
            className={styles.technologies}
            aria-label={work.technologiesAriaLabel}
          >
            {project.tech.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {details?.length ? (
            <details className={styles.disclosure}>
              <summary>
                {work.detailsLabel}
                <PortfolioIcon name="chevron" />
              </summary>
              <ul className={styles.bullets}>
                {details.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
          ) : null}
          <a
            href={project.liveUrl}
            className={styles.inlineLink}
            target="_blank"
            rel="noreferrer"
          >
            {work.visitLabel}
            <PortfolioIcon name="external" />
          </a>
        </div>
      </article>
    </section>
  );
}

function AboutAndSkills() {
  return (
    <div className={styles.aboutGrid}>
      <section id="about" aria-labelledby="about-title">
        <SectionTitle id="about-title" text={about.heading} />
        <p>{about.body}</p>
        <div aria-hidden="true" className={styles.signature}>
          {identity.displayName}
        </div>
      </section>
      <section id="skills" aria-labelledby="skills-title">
        <SectionTitle id="skills-title" text={skills.heading} />
        {skillGroups.map((group) => (
          <details
            className={styles.skill}
            key={group.key}
            open={skills.initiallyOpenSkillGroups.includes(group.key)}
          >
            <summary aria-controls={group.key + "-skill-list"}>
              {group.label}
              <span className={styles.skillPreview} aria-hidden="true">
                {group.items
                  .slice(0, 3)
                  .map(
                    (item) =>
                      item.icon && (
                        <Image
                          key={item.source}
                          src={item.icon}
                          aria-hidden="true"
                          alt=""
                          width={30}
                          height={30}
                          loading="lazy"
                        />
                      ),
                  )}
              </span>
              <PortfolioIcon name="chevron" />
            </summary>
            <p>{group.description}</p>
            <ul id={group.key + "-skill-list"}>
              {group.items.map((item) => (
                <li key={item.source} title={item.source}>
                  {item.icon && (
                    <Image
                      src={item.icon}
                      width={26}
                      height={26}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                    />
                  )}
                  {item.label}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </section>
    </div>
  );
}

function Contact() {
  return (
    <section
      className={styles.contact}
      id="contact"
      aria-labelledby="contact-title"
    >
      <div>
        <SectionTitle id="contact-title" text={contact.heading} />
        <p>{contact.intro}</p>
      </div>
      <div className={styles.contactLinks}>
        <a className={styles.primary} href={"mailto:" + personalInfo.email}>
          <PortfolioIcon name="mail" />
          {personalInfo.email}
        </a>
        <div>
          <a href={personalInfo.linkedin} target="_blank" rel="noreferrer">
            LinkedIn <PortfolioIcon name="external" />
          </a>
          <a href={personalInfo.github} target="_blank" rel="noreferrer">
            GitHub <PortfolioIcon name="external" />
          </a>
        </div>
      </div>
    </section>
  );
}

export default function PortfolioHome() {
  return (
    <div
      className={[styles.site, manrope.variable, instrument.variable].join(" ")}
    >
      <a href="#main-content" className={styles.skip}>
        {header.skipLink}
      </a>
      <PortfolioHeader />
      <main id="main-content" tabIndex={-1} className={styles.container}>
        <Intro />
        <Impact />
        <Experience />
        <SelectedWork />
        <AboutAndSkills />
        <Contact />
      </main>
      <footer className={styles.footer}>
        <div className={styles.container}>
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span>{" "}
            {footer.credit}
          </p>
          <a href="#top">
            {footer.backToTopLabel}
            <PortfolioIcon name="arrowUp" />
          </a>
        </div>
      </footer>
    </div>
  );
}
