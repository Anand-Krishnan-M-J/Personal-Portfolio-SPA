import assert from "node:assert/strict";
import parser from "next/dist/compiled/node-html-parser/index.js";

import config from "../content/portfolio.config.json" with { type: "json" };
import resume from "../data/cv-data.json" with { type: "json" };

// Inspect the actual static response, before hydration or any disclosure clicks.
export function checkHomepage(html) {
  const page = parser.parse(html);
  const { identity, seo, project } = config;
  const main = page.querySelector("main");
  assert.ok(main, "Missing main landmark");
  assert.equal(page.querySelectorAll("h1").length, 1);
  assert.ok(page.querySelector("header")?.text.includes(identity.fullName));
  assert.ok(
    main.querySelector("h1")?.text.includes(config.home.hero.headlineLead),
  );
  assert.ok(main.text.includes(identity.jobTitle));
  assert.equal(page.querySelector("title")?.text, seo.title);
  assert.equal(
    page.querySelector('link[rel="canonical"]')?.getAttribute("href"),
    seo.siteUrl + "/",
  );
  for (const [selector, value] of [
    ['name="description"', seo.description],
    ['property="og:title"', seo.title],
    ['property="og:description"', seo.description],
    ['name="twitter:title"', seo.title],
    ['name="twitter:description"', seo.description],
    ['name="twitter:card"', "summary_large_image"],
    ['property="og:image"', seo.siteUrl + seo.socialImage.src],
    ['name="twitter:image"', seo.siteUrl + seo.socialImage.src],
  ]) {
    assert.equal(
      page.querySelector("meta[" + selector + "]")?.getAttribute("content"),
      value,
      selector,
    );
  }
  const schema = JSON.parse(
    page.querySelector("#portfolio-structured-data").rawText,
  );
  const types = new Set(schema["@graph"].map((entity) => entity["@type"]));
  for (const type of [
    "Person",
    "WebSite",
    "ProfilePage",
    "CreativeWork",
    "ImageObject",
    "Organization",
  ]) {
    assert.ok(types.has(type), "Missing schema entity " + type);
  }

  for (const { href } of config.navigation) {
    assert.ok(
      page.querySelector('nav a[href="' + href + '"]'),
      "Missing link to " + href,
    );
    assert.ok(main.querySelector(href), "Missing destination " + href);
  }
  const work = main.querySelector("#work");
  assert.ok(work.text.includes(project.description));
  assert.ok(work.querySelector('a[href="' + project.liveUrl + '"]'));
  assert.equal(work.querySelector("img")?.getAttribute("loading"), "lazy");
  for (const img of main.querySelectorAll("img")) {
    const alt = img.getAttribute("alt");
    assert.ok(
      alt?.trim() || (alt === "" && img.getAttribute("aria-hidden") === "true"),
      "Missing descriptive image alt",
    );
    assert.ok(
      Number(img.getAttribute("width")) > 0 &&
        Number(img.getAttribute("height")) > 0,
      "Missing image dimensions",
    );
  }

  assert.equal(
    main.querySelector("#top img")?.getAttribute("alt"),
    identity.portrait.alt,
  );
  assert.equal(
    work.querySelector("img")?.getAttribute("alt"),
    project.image.alt,
  );

  const experience = main.querySelector("#experience");
  for (const employer of resume.experience) {
    const card = experience
      .querySelectorAll("article")
      .find((item) => item.querySelector("h3")?.text === employer.company);
    assert.ok(card, "Missing employer " + employer.company);
    assert.deepEqual(
      card.querySelectorAll("details li").map((item) => item.text),
      employer.roles.flatMap((role) => role.responsibilities),
    );
    for (const role of employer.roles) {
      assert.ok(
        card
          .querySelectorAll("h4")
          .some((heading) => heading.text === role.position),
        "Missing " + role.position,
      );
    }
  }
  const skills = main.querySelector("#skills");
  assert.equal(
    skills.querySelectorAll("details > summary").length,
    config.skills.groups.length,
  );
  assert.deepEqual(
    skills
      .querySelectorAll("li")
      .map((item) => item.text)
      .sort(),
    config.skills.items.map((item) => item.label).sort(),
  );
}
