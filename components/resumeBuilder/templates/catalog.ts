export type ResumeTemplateDefinition = {
  accent: string;
  background: string;
  description: string;
  id: string;
  family: "classic" | "expressive";
  isDefault?: boolean;
  layout: "left" | "right" | "single";
  name: string;
};

export const DEFAULT_RESUME_TEMPLATE_ID = "original";

const safeFileNamePart = (value?: string, maximumLength = 64) =>
  (value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\u0080-\uFFFF]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, maximumLength)
    .replace(/_+$/g, "");

/**
 * Builds a portable PDF filename from the name currently entered in the
 * studio. Template labels are included for variants so separate downloads do
 * not overwrite one another; the default template keeps the concise name.
 */
export const getResumeFileName = (
  template: Pick<ResumeTemplateDefinition, "isDefault" | "name">,
  resumeName?: string,
) => {
  const person = safeFileNamePart(resumeName);
  const variant = template.isDefault ? "" : safeFileNamePart(template.name, 40);
  const baseName = person ? `${person}_Resume` : "Resume";
  return `${baseName}${variant ? `_${variant}` : ""}.pdf`;
};

/** Lightweight catalog used by the editor before the PDF engine is needed. */
export const resumeTemplates: ResumeTemplateDefinition[] = [
  {
    accent: "#156aab",
    background: "#ffffff",
    description: "Two columns with a career timeline and contact icons.",
    family: "classic",
    id: DEFAULT_RESUME_TEMPLATE_ID,
    isDefault: true,
    layout: "right",
    name: "Original",
  },
  {
    accent: "#156aab",
    background: "#ffffff",
    description: "Roomier cards and a clear separation between jobs.",
    family: "classic",
    id: "classic-airy",
    layout: "right",
    name: "Classic Airy",
  },
  {
    accent: "#156aab",
    background: "#ffffff",
    description: "Tighter spacing for more roles and skills.",
    family: "classic",
    id: "classic-compact",
    layout: "right",
    name: "Classic Compact",
  },
  {
    accent: "#173f6d",
    background: "#f8fafc",
    description: "Navy headings on a light background.",
    family: "classic",
    id: "classic-navy",
    layout: "right",
    name: "Classic Navy",
  },
  {
    accent: "#30363d",
    background: "#ffffff",
    description: "Grayscale cards for black and white printing.",
    family: "classic",
    id: "classic-mono",
    layout: "right",
    name: "Classic Mono",
  },
  {
    accent: "#156aab",
    background: "#ffffff",
    description: "Skills on the left and work history on the right.",
    family: "classic",
    id: "classic-reverse",
    layout: "left",
    name: "Classic Reverse",
  },
  {
    accent: "#2563eb",
    background: "#eaf2ff",
    description: "Numbered sections and a blue timeline.",
    family: "expressive",
    id: "signal-timeline",
    layout: "right",
    name: "Signal Timeline",
  },
  {
    accent: "#06b6d4",
    background: "#071827",
    description: "Monospaced type on a dark blue page.",
    family: "expressive",
    id: "systems-blueprint",
    layout: "left",
    name: "Systems Blueprint",
  },
  {
    accent: "#bf1731",
    background: "#f4f4f2",
    description: "Bold headings with red accents and strong rules.",
    family: "expressive",
    id: "swiss-grid",
    layout: "single",
    name: "Swiss Grid",
  },
  {
    accent: "#9a6b2f",
    background: "#f1ede5",
    description: "Serif type with understated gold headings.",
    family: "expressive",
    id: "executive-slate",
    layout: "single",
    name: "Executive Slate",
  },
  {
    accent: "#65f28b",
    background: "#0b0f14",
    description: "Monospaced text with green headings on charcoal.",
    family: "expressive",
    id: "terminal-craft",
    layout: "right",
    name: "Terminal Craft",
  },
  {
    accent: "#3155a6",
    background: "#f6f0e8",
    description: "Serif headings and numbered sections on ivory.",
    family: "expressive",
    id: "editorial-engineer",
    layout: "single",
    name: "Editorial Engineer",
  },
  {
    accent: "#b4400b",
    background: "#fff1e8",
    description: "Warm accents and separate cards for each company.",
    family: "expressive",
    id: "metric-impact",
    layout: "left",
    name: "Metric Impact",
  },
  {
    accent: "#7c3aed",
    background: "#f0e8ff",
    description: "Purple headings and a light skills sidebar.",
    family: "expressive",
    id: "aurora-columns",
    layout: "right",
    name: "Aurora Columns",
  },
  {
    accent: "#111111",
    background: "#ffffff",
    description: "Simple headings and text lists for automated screening.",
    family: "expressive",
    id: "monochrome-ats",
    layout: "single",
    name: "Monochrome ATS",
  },
  {
    accent: "#0f766e",
    background: "#dff4f1",
    description: "Compact spacing and a teal sidebar.",
    family: "expressive",
    id: "compact-one-page",
    layout: "left",
    name: "Compact One-Page",
  },
];

export const CLASSIC_RESUME_TEMPLATE_COUNT = resumeTemplates.filter(
  (template) => template.family === "classic",
).length;

export const EXPRESSIVE_RESUME_TEMPLATE_COUNT = resumeTemplates.filter(
  (template) => template.family === "expressive",
).length;

export const getResumeTemplate = (id?: string) =>
  resumeTemplates.find((template) => template.id === id) || resumeTemplates[0];
