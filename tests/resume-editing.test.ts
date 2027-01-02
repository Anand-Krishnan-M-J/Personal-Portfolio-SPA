import assert from "node:assert/strict";
import test from "node:test";
import { resumeTemplates } from "../components/resumeBuilder/templates/catalog";
import {
  createDefaultCustomization,
  normalizeCVData,
} from "../components/resumeBuilder/resumeLayout";
import {
  parseResumeDraft,
  serializeResumeDraft,
} from "../components/resumeBuilder/resumeStorage";
import {
  cycleTemplate,
  readList,
  layoutLabel,
} from "../components/resumeBuilder/editor/editing";

test("template navigation reaches every design once and wraps in both directions", () => {
  const visited = new Set<string>();
  let current = resumeTemplates[0].id;
  for (const template of resumeTemplates) {
    assert.equal(current, template.id);
    visited.add(current);
    assert.ok(layoutLabel(template));
    const next = cycleTemplate(current, 1);
    assert.equal(cycleTemplate(next, -1), current);
    current = next;
  }
  assert.equal(visited.size, 16);
  assert.equal(current, resumeTemplates[0].id);
});
test("paste handles a list of achievements, preserving punctuation and new lines while typing", () => {
  assert.deepEqual(
    readList("• Set up CI, tests and releases.\r\n- Reduced errors by 8%.\n"),
    ["Set up CI, tests and releases.", "Reduced errors by 8%.", ""],
  );
  assert.deepEqual(readList("C++\n.NET\nNext.js"), ["C++", ".NET", "Next.js"]);
  assert.deepEqual(readList(""), []);
});
test("editing and exporting a draft retains role details, section order and layout across all templates", () => {
  const customization = createDefaultCustomization();
  customization.sections.reverse();
  customization.sections.find((s) => s.id === "profile")!.label = "Background";
  const data = normalizeCVData({
    personalInfo: { name: "Sample Candidate" },
    experience: [
      {
        company: "Example",
        companyPeriod: "2021 - Present",
        roles: [
          {
            position: "Engineer",
            responsibilities: ["Built a design system."],
          },
        ],
      },
    ],
  });
  for (const { id: templateId } of resumeTemplates) {
    const draft = { data, customization, templateId };
    const restored = parseResumeDraft(JSON.parse(serializeResumeDraft(draft)));
    assert.deepEqual(restored, { ...draft, source: "studio" });
  }
});
