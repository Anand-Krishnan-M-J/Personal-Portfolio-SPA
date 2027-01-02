import Image from "next/image";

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

const { about, contact, footer, header, hero, skills, work } = homepageCopy;
const { identity, project } = portfolioConfig;
const { personalInfo } = resumeData;

function Intro() {
  const { portrait } = identity;
  return (
    <section id="top" aria-labelledby="intro-title" className={styles.hero}>
      <div>
        <p className={styles.location}>
          <PortfolioIcon name="location" />
          {hero.profileLocationLabel}
        </p>
        <h1 id="intro-title">{identity.fullName}</h1>
        <p className={styles.title}>{identity.jobTitle}</p>
        <p className={styles.bio}>{hero.intro}</p>
        <div className={styles.actions}>
          <a className={styles.primary} href="#experience">
            {hero.primaryActionLabel}
            <PortfolioIcon name="arrowDown" />
          </a>
          <DefaultResumeDownload className={styles.secondary} compact />
        </div>
      </div>
      <div className={styles.portrait}>
        <Image
          {...portrait}
          alt={portrait.alt}
          sizes="(max-width: 359px) 112px, (max-width: 700px) 144px, (max-width: 1100px) 29vw, 320px"
          preload
          quality={75}
        />
      </div>
    </section>
  );
}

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
            <dd>{value}</dd>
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
      <h2 id="work-title">{work.heading}</h2>
      <article className={styles.project} aria-labelledby="wizards-chess-title">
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
            sizes="(max-width: 800px) 100vw, (max-width: 1200px) 48vw, 550px"
          />
        </a>
        <div>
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
        <h2 id="about-title">{about.heading}</h2>
        <p>{about.body}</p>
      </section>
      <section id="skills" aria-labelledby="skills-title">
        <h2 id="skills-title">{skills.heading}</h2>
        {skillGroups.map((group) => (
          <details
            className={styles.skill}
            key={group.key}
            open={skills.initiallyOpenSkillGroups.includes(group.key)}
          >
            <summary aria-controls={group.key + "-skill-list"}>
              {group.label}
              <span aria-hidden="true">{group.items.length}</span>
              <PortfolioIcon name="chevron" />
            </summary>
            <p>{group.description}</p>
            <ul id={group.key + "-skill-list"}>
              {group.items.map((item) => (
                <li key={item.source} title={item.source}>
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
        <h2 id="contact-title">{contact.heading}</h2>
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
    <div className={styles.site}>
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
