import {
  resumeTemplates,
  type ResumeTemplateDefinition,
} from "../templates/catalog";

export function cycleTemplate(id: string, step: -1 | 1) {
  const index = resumeTemplates.findIndex((t) => t.id === id);
  const count = resumeTemplates.length;
  return resumeTemplates[(Math.max(index, 0) + step + count) % count].id;
}

export function layoutLabel(template: ResumeTemplateDefinition) {
  return {
    left: "Left sidebar",
    right: "Right sidebar",
    single: "Single column",
  }[template.layout];
}

// Preserve trailing newlines and partially written items until editing ends.
export function readList(text: string) {
  return text
    ? text
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s*(?:[•▪◦]|[-*])\s+/, ""))
    : [];
}
