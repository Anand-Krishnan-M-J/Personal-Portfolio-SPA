import Image from "next/image";
import { useEffect, useState } from "react";

import {
  formatCareerTenure,
  getCareerTenure,
  getDisplayPeriod,
  getEmployerMarketFlags,
  getEmployerPresentation,
  homepageCopy,
  orderedExperience,
  resumeData,
} from "./content";
import SectionTitle from "./SectionTitle";
import { EmployerArt, OpenSourceArt } from "./SectionArt";
import PortfolioIcon from "./PortfolioIcon";
import styles from "./PortfolioHome.module.scss";

const { experience } = homepageCopy;

function CareerLength() {
  const [tenure, setTenure] = useState(() => getCareerTenure(new Date()));
  useEffect(() => {
    // Refresh the statically generated value on visits after a work anniversary.
    setTenure(getCareerTenure(new Date()));
  }, []);
  return (
    <p suppressHydrationWarning>
      {formatCareerTenure(tenure)} {experience.tenureSuffix}
    </p>
  );
}

function Employer({
  company,
}: {
  company: (typeof orderedExperience)[number];
}) {
  const presentation = getEmployerPresentation(company.company);
  if (!presentation) return null;
  const { id, brand, award, domain } = presentation;
  const period = getDisplayPeriod(company.companyPeriod);
  const headingId = id + "-company";
  const markets = getEmployerMarketFlags(company.company);
  const multipleRoles = company.roles.length > 1;

  return (
    <article className={styles.employer} aria-labelledby={headingId}>
      <EmployerArt domain={domain.kind} />
      <div className={styles.employerArt}>
        <Image
          {...domain.backgroundImage}
          alt={domain.backgroundImage.alt}
          loading="lazy"
          quality={64}
          sizes="(max-width: 760px) 100vw, (max-width: 1240px) 35vw, 440px"
        />
        <div className={styles.employerIdentity}>
          <h3 id={headingId}>{company.company}</h3>
          <p>
            {brand.kind === "client-lockup"
              ? brand.qualifier + " · " + brand.clientName
              : period.detail}
          </p>
          <p className={styles.dates}>
            {period.start} – {period.end}
          </p>
        </div>
        {brand.kind === "logo-pair" && (
          <div className={styles.companyLogo}>
            <Image
              {...brand.primaryLogo}
              loading="lazy"
              alt={company.company}
            />
            <Image
              {...brand.secondaryLogo}
              loading="lazy"
              alt={presentation.parentOrganization || brand.ariaLabel}
            />
          </div>
        )}
        {brand.kind === "client-lockup" && (
          <div className={styles.companyLogo}>
            <strong>{brand.employerWordmark}</strong>
            <Image
              {...brand.clientLogo}
              alt={brand.clientName}
              loading="lazy"
            />
          </div>
        )}
      </div>
      <div className={styles.roleCopy}>
        {company.roles.map((role, index) => (
          <div key={role.period} className={styles.role}>
            <h4 id={id + "-role-" + index + "-heading"}>{role.position}</h4>
            {multipleRoles && (
              <span className={styles.dates}>
                {role.period.replace(" - ", " – ")}
              </span>
            )}
          </div>
        ))}
        <p className={styles.domain}>{domain.statement}</p>
        {award && (
          <div className={styles.award}>
            <PortfolioIcon name="trophy" />
            <div>
              <h4 id={headingId + "-award-title"}>{award.title}</h4>
              <p>
                {award.highlights.map((item) => (
                  <span key={item.schemaName}>{item.label}</span>
                ))}
              </p>
            </div>
          </div>
        )}
        <details className={styles.disclosure}>
          <summary>
            {experience.detailsLabel}
            <span className={styles.srOnly}> at {company.company}</span>
            <PortfolioIcon name="chevron" />
          </summary>
          {company.roles.map((role, index) => (
            <div key={role.period}>
              {multipleRoles && (
                <p className={styles.listLabel}>{role.position}</p>
              )}
              <ul
                id={id + "-role-" + index + "-achievements"}
                aria-labelledby={id + "-role-" + index + "-heading"}
                className={styles.bullets}
              >
                {role.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
          <p className={styles.markets}>
            <strong>{domain.marketLabel}</strong>{" "}
            {markets.map(({ label }) => label).join(", ")}
          </p>
        </details>
      </div>
    </article>
  );
}

export default function Experience() {
  const { openSource } = resumeData;
  const { openSourceAffiliation } = experience;
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className={styles.section}
    >
      <div className={styles.sectionHeading}>
        <SectionTitle id="experience-title" text={experience.heading} />
        <CareerLength />
      </div>
      <div className={styles.companies}>
        {orderedExperience.map((company) => (
          <Employer key={company.company} company={company} />
        ))}
      </div>
      <aside className={styles.openSource} aria-labelledby="open-source-title">
        <OpenSourceArt />
        <div className={styles.openSourceLead}>
          <PortfolioIcon name="branch" />
          <div>
            <p className={styles.kicker}>{experience.openSourceLabel}</p>
            <h3 id="open-source-title">{openSource.title}</h3>
          </div>
        </div>
        <div>
          <p className={styles.listLabel}>
            {openSourceAffiliation.name} · {openSourceAffiliation.cohort}
          </p>
          {openSource.contributions.map((item) => (
            <p key={item}>{item}</p>
          ))}
        </div>
      </aside>
    </section>
  );
}
