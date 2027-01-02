import React, { useEffect, useRef, useState } from "react";

import { createDefaultCustomization, moveItem } from "../resumeLayout";
import {
  CVData,
  ResumeAppearance,
  ResumeCustomization,
  ResumeSectionSetting,
} from "../types";

import { getResumeTemplate } from "../templates/catalog";
import { readList } from "./editing";
import styles from "./ResumeEditor.module.scss";

type ResumeEditorProps = {
  templateId: string;
  canRedo: boolean;
  canUndo: boolean;
  customization: ResumeCustomization;
  data: CVData;
  jsonError: string | null;
  jsonString: string;
  onApplyJson: () => void;
  onCustomizationChange: (customization: ResumeCustomization) => void;
  onDataChange: (data: CVData) => void;
  onExport: () => void;
  onImportFile: (file: File) => void;
  onJsonChange: (value: string) => void;
  onStartBlank: () => void;
  onReset: () => void;
  onRedo: () => void;
  onUndo: () => void;
};

type TabId = "content" | "sections" | "design" | "advanced";
type PersonalInfo = NonNullable<CVData["personalInfo"]>;
type About = NonNullable<CVData["about"]>;
type Education = NonNullable<CVData["education"]>;
type OpenSource = NonNullable<CVData["openSource"]>;
type Experience = NonNullable<CVData["experience"]>;
type Company = Experience[number];
type Role = NonNullable<Company["roles"]>[number];
type Projects = NonNullable<CVData["projects"]>;
type Project = Projects[number];
type SkillListKey = "technicalExpertise" | "skills" | "methodology" | "tools";

const tabs: Array<{ id: TabId; label: string }> = [
  { id: "content", label: "Content" },
  { id: "sections", label: "Sections" },
  { id: "design", label: "Design" },
  { id: "advanced", label: "JSON" },
];

const defaultAppearance = createDefaultCustomization().appearance;

const layoutPresets: Array<{
  description: string;
  label: string;
  values: Pick<
    ResumeAppearance,
    "density" | "fontScale" | "lineSpacing" | "pageMargin" | "spacingScale"
  >;
}> = [
  {
    description: "Fit dense content",
    label: "Fit more",
    values: {
      density: "compact",
      fontScale: 0.9,
      lineSpacing: 0.9,
      pageMargin: 0.86,
      spacingScale: 0.82,
    },
  },
  {
    description: "Adaptive defaults",
    label: "Balanced",
    values: {
      density: "auto",
      fontScale: 1,
      lineSpacing: 1,
      pageMargin: 1,
      spacingScale: 1,
    },
  },
  {
    description: "More breathing room",
    label: "Airy",
    values: {
      density: "comfortable",
      fontScale: 1.04,
      lineSpacing: 1.08,
      pageMargin: 1.06,
      spacingScale: 1.12,
    },
  },
];

const personalFields: Array<{
  autoComplete?: string;
  key: keyof PersonalInfo;
  label: string;
  type?: "email" | "tel" | "text" | "url";
}> = [
  { autoComplete: "name", key: "name", label: "Full name" },
  { key: "title", label: "Professional title" },
  { key: "experience", label: "Experience (optional, e.g. 6 years)" },
  { autoComplete: "address-level1", key: "location", label: "Location" },
  { autoComplete: "tel", key: "phone", label: "Phone", type: "tel" },
  { autoComplete: "email", key: "email", label: "Email", type: "email" },
  { key: "linkedin", label: "LinkedIn URL", type: "url" },
  { key: "github", label: "GitHub URL", type: "url" },
  { key: "website", label: "Website URL", type: "url" },
];

const skillLists: Array<{ key: SkillListKey; label: string }> = [
  { key: "technicalExpertise", label: "Core expertise" },
  { key: "skills", label: "Skills / exposure" },
  { key: "methodology", label: "Methodology / approach" },
  { key: "tools", label: "Tools" },
];

const emptyCompany = (): Company => ({
  company: "",
  companyPeriod: "",
  roles: [],
});

const emptyRole = (): Role => ({
  period: "",
  position: "",
  responsibilities: [],
});

const emptyProject = (): Project => ({
  description: "",
  details: [],
  name: "",
});

type TextFieldProps = {
  autoComplete?: string;
  id: string;
  label: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "email" | "tel" | "text" | "url";
  value: string;
};

const TextField = ({
  autoComplete,
  id,
  label,
  onChange,
  placeholder,
  type = "text",
  value,
}: TextFieldProps) => (
  <label className={styles.field} htmlFor={id}>
    <span>{label}</span>
    <input
      autoComplete={autoComplete}
      id={id}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      type={type}
      value={value}
    />
  </label>
);

type TextAreaFieldProps = Omit<TextFieldProps, "type" | "autoComplete"> & {
  rows?: number;
};

const TextAreaField = ({
  id,
  label,
  onChange,
  placeholder,
  rows = 4,
  value,
}: TextAreaFieldProps) => (
  <label className={styles.field} htmlFor={id}>
    <span>{label}</span>
    <textarea
      id={id}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      rows={rows}
      value={value}
    />
  </label>
);

type EditorSectionProps = {
  children: React.ReactNode;
  id: string;
  subtitle: string;
  title: string;
};

const EditorSection = ({ children, subtitle, title }: EditorSectionProps) => (
  <section className={styles.editorSection}>
    <h3 className={styles.visuallyHidden}>{title}</h3>
    <p className={styles.sectionHint}>{subtitle}</p>
    <div className={styles.sectionBody}>{children}</div>
  </section>
);

function ContentPanels({
  children,
  selected,
  onSelect,
}: {
  children: React.ReactElement<EditorSectionProps>[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  const index = Math.max(
    0,
    children.findIndex((section) => section.props.id === selected),
  );
  return (
    <div className={styles.contentPanels}>
      <div className={styles.sectionPicker}>
        <label htmlFor="resume-section-switch">
          Edit section{" "}
          <span>
            {index + 1} of {children.length}
          </span>
        </label>
        <select
          id="resume-section-switch"
          value={selected}
          onChange={(event) => onSelect(event.target.value)}
        >
          {children.map(({ props }) => (
            <option value={props.id} key={props.id}>
              {props.title}
            </option>
          ))}
        </select>
        <button
          type="button"
          aria-label="Previous section"
          disabled={!index}
          onClick={() => onSelect(children[index - 1].props.id)}
        >
          ←
        </button>
        <button
          type="button"
          aria-label="Next section"
          disabled={index === children.length - 1}
          onClick={() => onSelect(children[index + 1].props.id)}
        >
          →
        </button>
      </div>
      {children[index]}
    </div>
  );
}

function EntryPicker({
  label,
  items,
  index,
  onSelect,
  onAdd,
}: {
  label: string;
  items: string[];
  index: number;
  onSelect: (index: number) => void;
  onAdd: () => void;
}) {
  return (
    <div className={styles.entryPicker}>
      {items.length > 0 && (
        <label className={styles.field}>
          <span>
            {label} {index + 1} of {items.length}
          </span>
          <select
            aria-label={`Choose ${label.toLowerCase()}`}
            value={index}
            onChange={(event) => onSelect(Number(event.target.value))}
          >
            {items.map((item, i) => (
              <option key={i} value={i}>
                {item || `New ${label.toLowerCase()} ${i + 1}`}
              </option>
            ))}
          </select>
        </label>
      )}
      <button className={styles.addButton} type="button" onClick={onAdd}>
        + Add {label.toLowerCase()}
      </button>
    </div>
  );
}

type OrderButtonsProps = {
  index: number;
  label: string;
  length: number;
  onMove: (direction: -1 | 1) => void;
};

const OrderButtons = ({ index, label, length, onMove }: OrderButtonsProps) => (
  <span className={styles.orderButtons}>
    <button
      aria-label={`Move ${label} up`}
      disabled={index === 0}
      onClick={() => onMove(-1)}
      title="Move up"
      type="button"
    >
      ↑
    </button>
    <button
      aria-label={`Move ${label} down`}
      disabled={index === length - 1}
      onClick={() => onMove(1)}
      title="Move down"
      type="button"
    >
      ↓
    </button>
  </span>
);

type StringListEditorProps = {
  compact?: boolean;
  id: string;
  items: string[];
  label: string;
  onChange: (items: string[]) => void;
  placeholder?: string;
};

const StringListEditor = ({
  id,
  items,
  label,
  onChange,
  placeholder,
  compact = false,
}: StringListEditorProps) => {
  const [bulk, setBulk] = useState(compact);
  const focusItem = (index: number | "add") =>
    window.requestAnimationFrame(() =>
      document.getElementById(`${id}-${index}`)?.focus(),
    );
  return (
    <div className={styles.listEditor}>
      <div className={styles.listHeading}>
        <h4>
          {label} <span>({items.filter((item) => item.trim()).length})</span>
        </h4>
        <button type="button" onClick={() => setBulk(!bulk)}>
          {bulk ? "Edit individually" : "Edit as list"}
        </button>
      </div>
      {bulk ? (
        <label className={styles.field}>
          <span>
            One {compact ? "skill" : "bullet"} per line. Paste a whole list
            here.
          </span>
          <textarea
            id={id + "-list"}
            aria-label={label + " list"}
            value={items.join("\n")}
            rows={Math.min(13, Math.max(5, items.length + 1))}
            onChange={(event) => onChange(readList(event.target.value))}
          />
        </label>
      ) : (
        <>
          {items.map((item, index) => {
            const itemId = `${id}-${index}`;
            const input = {
              id: itemId,
              value: item,
              placeholder,
              onChange: (
                event: React.ChangeEvent<
                  HTMLInputElement | HTMLTextAreaElement
                >,
              ) => {
                const next = items.slice();
                next[index] = event.target.value;
                onChange(next);
              },
            };
            const name = `${label} item ${index + 1}`;
            return (
              <div className={styles.listRow} key={itemId}>
                <label htmlFor={itemId}>
                  {label} {index + 1}
                </label>
                <OrderButtons
                  index={index}
                  label={name}
                  length={items.length}
                  onMove={(direction) => {
                    onChange(moveItem(items, index, direction));
                    focusItem(index + direction);
                  }}
                />
                <button
                  type="button"
                  className={styles.removeButton}
                  aria-label={`Remove ${name}`}
                  title="Remove"
                  onClick={() => {
                    onChange(items.filter((_, i) => i !== index));
                    focusItem(
                      items.length === 1
                        ? "add"
                        : Math.min(index, items.length - 2),
                    );
                  }}
                >
                  ×
                </button>
                {compact ? (
                  <input {...input} />
                ) : (
                  <textarea {...input} rows={3} />
                )}
              </div>
            );
          })}
          <button
            className={styles.addButton}
            id={id + "-add"}
            type="button"
            onClick={() => {
              onChange([...items, ""]);
              focusItem(items.length);
            }}
          >
            + Add {compact ? "skill" : label.toLowerCase()}
          </button>
        </>
      )}
    </div>
  );
};

const ResumeEditor = ({
  templateId,
  canRedo,
  canUndo,
  customization,
  data,
  jsonError,
  jsonString,
  onApplyJson,
  onCustomizationChange,
  onDataChange,
  onExport,
  onImportFile,
  onJsonChange,
  onStartBlank,
  onRedo,
  onReset,
  onUndo,
}: ResumeEditorProps) => {
  const [filesOpen, setFilesOpen] = useState(false);
  const template = getResumeTemplate(templateId);
  const [section, setSection] = useState("personal");
  const [employer, setEmployer] = useState(0);
  const [job, setJob] = useState(0);
  const [projectChoice, setProjectChoice] = useState(0);
  const [skillChoice, setSkillChoice] = useState(0);
  const [activeTab, setActiveTab] = useState<TabId>("content");
  const [accentDraft, setAccentDraft] = useState(
    customization.appearance.accent,
  );
  const importInputRef = useRef<HTMLInputElement>(null);
  const personalInfo = data.personalInfo || {};
  const about = data.about || {};
  const experience = data.experience || [];
  const openSource = data.openSource || {};
  const education = data.education || {};
  const projects = data.projects || [];
  const selectedCompany = Math.max(
    0,
    Math.min(employer, experience.length - 1),
  );
  const selectedProject = Math.max(
    0,
    Math.min(projectChoice, projects.length - 1),
  );
  const changeCompany = (index: number) => {
    setEmployer(index);
    setJob(0);
  };
  const focusEntry = (id: string) =>
    window.requestAnimationFrame(() => document.getElementById(id)?.focus());
  const profileIndex = customization.sections.findIndex(
    (item) => item.id === "profile",
  );

  useEffect(() => {
    setAccentDraft(customization.appearance.accent);
  }, [customization.appearance.accent]);

  const updatePersonalInfo = (key: keyof PersonalInfo, value: string) => {
    onDataChange({
      ...data,
      personalInfo: { ...personalInfo, [key]: value },
    });
  };

  const updateAbout = (key: keyof About, value: string) => {
    onDataChange({ ...data, about: { ...about, [key]: value } });
  };

  const updateEducation = (key: keyof Education, value: string) => {
    onDataChange({ ...data, education: { ...education, [key]: value } });
  };

  const updateOpenSource = (
    key: keyof OpenSource,
    value: string | string[],
  ) => {
    onDataChange({
      ...data,
      openSource: { ...openSource, [key]: value },
    });
  };

  const updateExperience = (nextExperience: Experience) => {
    onDataChange({ ...data, experience: nextExperience });
  };

  const updateCompany = (companyIndex: number, nextCompany: Company) => {
    const next = experience.slice();
    next[companyIndex] = nextCompany;
    updateExperience(next);
  };

  const updateRole = (
    companyIndex: number,
    roleIndex: number,
    nextRole: Role,
  ) => {
    const company = experience[companyIndex];
    const roles = (company.roles || []).slice();
    roles[roleIndex] = nextRole;
    updateCompany(companyIndex, { ...company, roles });
  };

  const updateProjects = (nextProjects: Projects) => {
    onDataChange({ ...data, projects: nextProjects });
  };

  const updateProject = (projectIndex: number, nextProject: Project) => {
    const next = projects.slice();
    next[projectIndex] = nextProject;
    updateProjects(next);
  };

  const updateAppearanceValues = (patch: Partial<ResumeAppearance>) => {
    onCustomizationChange({
      ...customization,
      appearance: { ...customization.appearance, ...patch },
    });
  };

  const updateAppearance = <Key extends keyof ResumeAppearance>(
    key: Key,
    value: ResumeAppearance[Key],
  ) => {
    updateAppearanceValues({ [key]: value });
  };

  const isPresetActive = (values: (typeof layoutPresets)[number]["values"]) =>
    Object.entries(values).every(
      ([key, value]) =>
        customization.appearance[key as keyof ResumeAppearance] === value,
    );

  const updateSections = (sections: ResumeSectionSetting[]) => {
    onCustomizationChange({ ...customization, sections });
  };

  const updateSection = (
    sectionIndex: number,
    patch: Partial<ResumeSectionSetting>,
  ) => {
    updateSections(
      customization.sections.map((section, index) =>
        index === sectionIndex ? { ...section, ...patch } : section,
      ),
    );
  };

  const selectTab = (tab: TabId, focus = false) => {
    setActiveTab(tab);
    if (focus) {
      window.requestAnimationFrame(() => {
        document.getElementById(`resume-editor-tab-${tab}`)?.focus();
      });
    }
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    selectTab(tabs[nextIndex].id, true);
  };

  const confirmReset = () => {
    if (
      window.confirm(
        "Reset all resume content, section settings, and design choices?",
      )
    ) {
      onReset();
    }
  };

  const startBlank = () => {
    if (
      !window.confirm(
        "Replace your current draft with a blank resume in this template? Export first to keep a copy.",
      )
    )
      return;
    onStartBlank();
    setFilesOpen(false);
    setSection("personal");
    changeCompany(0);
    setProjectChoice(0);
    setSkillChoice(0);
    selectTab("content");
    focusEntry("resume-personal-name");
  };

  const formatJson = () => {
    if (jsonError) return;
    try {
      onJsonChange(JSON.stringify(JSON.parse(jsonString), null, 2));
    } catch {
      // The parent owns validation and exposes the error state.
    }
  };

  return (
    <div className={styles.editor}>
      <header className={styles.editorHeader}>
        <h2>Editor</h2>
        <div
          aria-label="Edit history"
          className={styles.utilityGroup}
          role="group"
        >
          <button
            className={styles.utilityButton}
            disabled={!canUndo}
            aria-label="Undo"
            onClick={onUndo}
            title="Undo the last editor change"
            type="button"
          >
            <span aria-hidden="true">↶</span>
            <span className={styles.visuallyHidden}>Undo</span>
          </button>
          <button
            className={styles.utilityButton}
            disabled={!canRedo}
            aria-label="Redo"
            onClick={onRedo}
            title="Redo the last undone change"
            type="button"
          >
            <span className={styles.visuallyHidden}>Redo</span>
            <span aria-hidden="true">↷</span>
          </button>
        </div>
        <button
          className={styles.utilityButton}
          type="button"
          aria-expanded={filesOpen}
          aria-controls="draft-tools"
          onClick={() => setFilesOpen(!filesOpen)}
        >
          Files <span aria-hidden="true">{filesOpen ? "−" : "+"}</span>
        </button>
      </header>
      <div className={styles.utilityBar} id="draft-tools" hidden={!filesOpen}>
        <div
          aria-label="Resume file tools"
          className={styles.utilityGroup}
          role="group"
        >
          <input
            accept="application/json,.json"
            aria-label="Import resume JSON file"
            className={styles.visuallyHidden}
            id="resume-editor-import"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onImportFile(file);
              event.target.value = "";
            }}
            ref={importInputRef}
            tabIndex={-1}
            type="file"
          />
          <button
            className={styles.utilityButton}
            onClick={() => importInputRef.current?.click()}
            type="button"
          >
            Import
          </button>
          <button
            className={styles.utilityButton}
            onClick={onExport}
            type="button"
          >
            Export
          </button>
        </div>
        <button
          className={styles.utilityButton}
          onClick={startBlank}
          type="button"
        >
          Start blank
        </button>
        <button
          className={`${styles.utilityButton} ${styles.dangerButton}`}
          onClick={confirmReset}
          type="button"
        >
          Reset all
        </button>
      </div>

      <div aria-label="Resume editor" className={styles.tabs} role="tablist">
        {tabs.map((tab, index) => (
          <button
            aria-controls="resume-editor-panel"
            aria-selected={activeTab === tab.id}
            className={activeTab === tab.id ? styles.activeTab : ""}
            id={`resume-editor-tab-${tab.id}`}
            key={tab.id}
            onClick={() => selectTab(tab.id)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
            role="tab"
            tabIndex={activeTab === tab.id ? 0 : -1}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        aria-labelledby={`resume-editor-tab-${activeTab}`}
        className={styles.tabPanel}
        id="resume-editor-panel"
        role="tabpanel"
        tabIndex={0}
      >
        {activeTab === "content" && (
          <ContentPanels selected={section} onSelect={setSection}>
            <EditorSection
              id="personal"
              subtitle="Name, title and contact information"
              title="Personal details"
            >
              <div className={styles.fieldGrid}>
                {personalFields.map((field) => (
                  <TextField
                    autoComplete={field.autoComplete}
                    id={`resume-personal-${field.key}`}
                    key={field.key}
                    label={field.label}
                    onChange={(value) => updatePersonalInfo(field.key, value)}
                    type={field.type}
                    value={personalInfo[field.key] || ""}
                  />
                ))}
              </div>
            </EditorSection>

            <EditorSection
              id="profile"
              subtitle="Your concise opening statement"
              title="Profile"
            >
              <TextField
                id="resume-about-title"
                label="Section title"
                onChange={(value) =>
                  updateSection(profileIndex, { label: value })
                }
                value={customization.sections[profileIndex]?.label || ""}
              />
              <TextAreaField
                id="resume-about-description"
                label="Profile summary"
                onChange={(value) => updateAbout("description", value)}
                rows={5}
                value={about.description || ""}
              />
            </EditorSection>

            <EditorSection
              id="experience"
              subtitle={`${experience.length} ${experience.length === 1 ? "company" : "companies"}`}
              title="Experience"
            >
              <EntryPicker
                label="Company"
                items={experience.map((e) => e.company || "")}
                index={selectedCompany}
                onSelect={changeCompany}
                onAdd={() => {
                  changeCompany(experience.length);
                  updateExperience([
                    ...experience,
                    { ...emptyCompany(), roles: [emptyRole()] },
                  ]);
                  focusEntry(`resume-company-${experience.length}-name`);
                }}
              />
              {experience.map((company, companyIndex) => {
                if (companyIndex !== selectedCompany) return null;
                const roles = company.roles || [];
                const selectedRole = Math.max(
                  0,
                  Math.min(job, roles.length - 1),
                );
                const companyLabel =
                  company.company || `Company ${companyIndex + 1}`;
                return (
                  <article
                    className={styles.entryCard}
                    key={`company-${companyIndex}`}
                  >
                    <div className={styles.entryHeader}>
                      <div>
                        <span className={styles.entryIndex}>
                          {String(companyIndex + 1).padStart(2, "0")}
                        </span>
                        <h4>{companyLabel}</h4>
                      </div>
                      <div className={styles.entryActions}>
                        <OrderButtons
                          index={companyIndex}
                          label={companyLabel}
                          length={experience.length}
                          onMove={(direction) => {
                            setEmployer(companyIndex + direction);
                            updateExperience(
                              moveItem(experience, companyIndex, direction),
                            );
                          }}
                        />
                        <button
                          aria-label={`Remove ${companyLabel}`}
                          className={styles.removeTextButton}
                          onClick={() =>
                            updateExperience(
                              experience.filter(
                                (_, index) => index !== companyIndex,
                              ),
                            )
                          }
                          type="button"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className={styles.fieldGrid}>
                      <TextField
                        id={`resume-company-${companyIndex}-name`}
                        label="Company"
                        onChange={(value) =>
                          updateCompany(companyIndex, {
                            ...company,
                            company: value,
                          })
                        }
                        value={company.company || ""}
                      />
                      <TextAreaField
                        rows={2}
                        id={`resume-company-${companyIndex}-period`}
                        label="Company period"
                        onChange={(value) =>
                          updateCompany(companyIndex, {
                            ...company,
                            companyPeriod: value,
                          })
                        }
                        placeholder="Jan 2025 - Present"
                        value={company.companyPeriod || ""}
                      />
                    </div>

                    <EntryPicker
                      label="Role"
                      items={roles.map((r) => r.position || "")}
                      index={selectedRole}
                      onSelect={setJob}
                      onAdd={() => {
                        setJob(roles.length);
                        updateCompany(companyIndex, {
                          ...company,
                          roles: [...roles, emptyRole()],
                        });
                        focusEntry(
                          `resume-company-${companyIndex}-role-${roles.length}-position`,
                        );
                      }}
                    />
                    {roles.map((role, roleIndex) => {
                      if (roleIndex !== selectedRole) return null;
                      const roleLabel =
                        role.position || `Role ${roleIndex + 1}`;
                      return (
                        <fieldset
                          className={styles.nestedCard}
                          key={`company-${companyIndex}-role-${roleIndex}`}
                        >
                          <legend>{roleLabel}</legend>
                          <div className={styles.entryActions}>
                            <OrderButtons
                              index={roleIndex}
                              label={roleLabel}
                              length={roles.length}
                              onMove={(direction) => {
                                setJob(roleIndex + direction);
                                updateCompany(companyIndex, {
                                  ...company,
                                  roles: moveItem(roles, roleIndex, direction),
                                });
                              }}
                            />
                            <button
                              aria-label={`Remove role ${roleLabel}`}
                              className={styles.removeTextButton}
                              onClick={() =>
                                updateCompany(companyIndex, {
                                  ...company,
                                  roles: roles.filter(
                                    (_, index) => index !== roleIndex,
                                  ),
                                })
                              }
                              type="button"
                            >
                              Remove role
                            </button>
                          </div>
                          <div className={styles.fieldGrid}>
                            <TextField
                              id={`resume-company-${companyIndex}-role-${roleIndex}-position`}
                              label="Position"
                              onChange={(value) =>
                                updateRole(companyIndex, roleIndex, {
                                  ...role,
                                  position: value,
                                })
                              }
                              value={role.position || ""}
                            />
                            <TextField
                              id={`resume-company-${companyIndex}-role-${roleIndex}-period`}
                              label="Role period"
                              onChange={(value) =>
                                updateRole(companyIndex, roleIndex, {
                                  ...role,
                                  period: value,
                                })
                              }
                              placeholder="Jan 2025 - Present"
                              value={role.period || ""}
                            />
                          </div>
                          <StringListEditor
                            id={`resume-company-${companyIndex}-role-${roleIndex}-responsibility`}
                            items={role.responsibilities || []}
                            label="Responsibility"
                            onChange={(responsibilities) =>
                              updateRole(companyIndex, roleIndex, {
                                ...role,
                                responsibilities,
                              })
                            }
                            placeholder="Describe an outcome, scale, or impact"
                          />
                        </fieldset>
                      );
                    })}
                  </article>
                );
              })}
            </EditorSection>

            <EditorSection
              id="capabilities"
              subtitle="Choose a group to edit, paste or reorder skills."
              title="Skills and tools"
            >
              <div className={styles.panelStack}>
                <label className={styles.field}>
                  <span>Skill group</span>
                  <select
                    value={skillChoice}
                    onChange={(e) => setSkillChoice(Number(e.target.value))}
                  >
                    {skillLists.map((list, index) => (
                      <option key={list.key} value={index}>
                        {list.label} (
                        {data[list.key]?.filter((item) => item.trim()).length ||
                          0}
                        )
                      </option>
                    ))}
                  </select>
                </label>
                {skillLists.slice(skillChoice, skillChoice + 1).map((list) => (
                  <StringListEditor
                    compact
                    id={`resume-${list.key}`}
                    items={data[list.key] || []}
                    key={list.key}
                    label={list.label}
                    onChange={(items) =>
                      onDataChange({ ...data, [list.key]: items })
                    }
                  />
                ))}
              </div>
            </EditorSection>

            <EditorSection
              id="open-source"
              subtitle="Project name and contribution highlights"
              title="Open source"
            >
              <div className={styles.fieldGrid}>
                <TextField
                  id="resume-open-source-title"
                  label="Project"
                  onChange={(value) => updateOpenSource("title", value)}
                  value={openSource.title || ""}
                />
                <TextField
                  id="resume-open-source-subtitle"
                  label="Subtitle"
                  onChange={(value) => updateOpenSource("subtitle", value)}
                  value={openSource.subtitle || ""}
                />
              </div>
              <StringListEditor
                id="resume-open-source-contribution"
                items={openSource.contributions || []}
                label="Contribution"
                onChange={(items) => updateOpenSource("contributions", items)}
              />
            </EditorSection>

            <EditorSection
              id="education"
              subtitle="Degree and institution details"
              title="Education"
            >
              <div className={styles.fieldGrid}>
                {(
                  [
                    ["degree", "Degree"],
                    ["field", "Field of study"],
                    ["institution", "Institution"],
                    ["location", "Location"],
                    ["period", "Period"],
                    ["grade", "Grade"],
                  ] as Array<[keyof Education, string]>
                ).map(([key, label]) => (
                  <TextField
                    id={`resume-education-${key}`}
                    key={key}
                    label={label}
                    onChange={(value) => updateEducation(key, value)}
                    value={education[key] || ""}
                  />
                ))}
              </div>
            </EditorSection>

            <EditorSection
              id="projects"
              subtitle={`${projects.length} ${projects.length === 1 ? "project" : "projects"}`}
              title="Projects"
            >
              <EntryPicker
                label="Project"
                items={projects.map((p) => p.name || "")}
                index={selectedProject}
                onSelect={setProjectChoice}
                onAdd={() => {
                  setProjectChoice(projects.length);
                  updateProjects([...projects, emptyProject()]);
                  focusEntry(`resume-project-${projects.length}-name`);
                }}
              />
              {projects.map((project, projectIndex) => {
                if (projectIndex !== selectedProject) return null;
                const projectLabel =
                  project.name || `Project ${projectIndex + 1}`;
                return (
                  <article
                    className={styles.entryCard}
                    key={`project-${projectIndex}`}
                  >
                    <div className={styles.entryHeader}>
                      <h4>{projectLabel}</h4>
                      <div className={styles.entryActions}>
                        <OrderButtons
                          index={projectIndex}
                          label={projectLabel}
                          length={projects.length}
                          onMove={(direction) => {
                            setProjectChoice(projectIndex + direction);
                            updateProjects(
                              moveItem(projects, projectIndex, direction),
                            );
                          }}
                        />
                        <button
                          aria-label={`Remove ${projectLabel}`}
                          className={styles.removeTextButton}
                          onClick={() =>
                            updateProjects(
                              projects.filter(
                                (_, index) => index !== projectIndex,
                              ),
                            )
                          }
                          type="button"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <TextField
                      id={`resume-project-${projectIndex}-name`}
                      label="Project name"
                      onChange={(value) =>
                        updateProject(projectIndex, { ...project, name: value })
                      }
                      value={project.name || ""}
                    />
                    <TextAreaField
                      id={`resume-project-${projectIndex}-description`}
                      label="Description"
                      onChange={(value) =>
                        updateProject(projectIndex, {
                          ...project,
                          description: value,
                        })
                      }
                      rows={3}
                      value={project.description || ""}
                    />
                    <StringListEditor
                      id={`resume-project-${projectIndex}-detail`}
                      items={project.details || []}
                      label="Project detail"
                      onChange={(details) =>
                        updateProject(projectIndex, { ...project, details })
                      }
                    />
                  </article>
                );
              })}
            </EditorSection>
          </ContentPanels>
        )}

        {activeTab === "sections" && (
          <div className={styles.panelStack}>
            <div className={styles.panelIntro}>
              <h3>Section order</h3>
              <p>
                {template.layout === "single"
                  ? "Show, hide or reorder sections. This template uses one column."
                  : "Choose each section’s visibility, order and column. Long résumés flow into a single column."}
              </p>
            </div>
            <ol className={styles.sectionList}>
              {customization.sections.map((section, sectionIndex) => (
                <li className={styles.sectionRow} key={section.id}>
                  <span className={styles.sectionNumber}>
                    {String(sectionIndex + 1).padStart(2, "0")}
                  </span>
                  <label className={styles.visibilityToggle}>
                    <input
                      aria-label={`${section.label}: ${
                        section.visible ? "shown" : "hidden"
                      }`}
                      checked={section.visible}
                      onChange={(event) =>
                        updateSection(sectionIndex, {
                          visible: event.target.checked,
                        })
                      }
                      type="checkbox"
                    />
                    <span>{section.visible ? "Shown" : "Hidden"}</span>
                  </label>
                  <label
                    className={styles.field}
                    htmlFor={`section-label-${section.id}`}
                  >
                    <span>Section label</span>
                    <input
                      id={`section-label-${section.id}`}
                      onChange={(event) =>
                        updateSection(sectionIndex, {
                          label: event.target.value,
                        })
                      }
                      value={section.label}
                    />
                  </label>
                  {template.layout !== "single" && (
                    <label
                      className={styles.field}
                      htmlFor={`section-placement-${section.id}`}
                    >
                      <span>Placement</span>
                      <select
                        id={`section-placement-${section.id}`}
                        onChange={(event) =>
                          updateSection(sectionIndex, {
                            placement:
                              event.target.value === "main"
                                ? "main"
                                : "sidebar",
                          })
                        }
                        value={section.placement}
                      >
                        <option value="main">Main column</option>
                        <option value="sidebar">Sidebar</option>
                      </select>
                    </label>
                  )}
                  <OrderButtons
                    index={sectionIndex}
                    label={section.label}
                    length={customization.sections.length}
                    onMove={(direction) =>
                      updateSections(
                        moveItem(
                          customization.sections,
                          sectionIndex,
                          direction,
                        ),
                      )
                    }
                  />
                </li>
              ))}
            </ol>
          </div>
        )}

        {activeTab === "design" && (
          <div className={styles.panelStack}>
            <div className={styles.panelIntro}>
              <h3>Page design</h3>
              <p>Auto density adjusts spacing as you edit.</p>
            </div>

            <section
              className={styles.designGroup}
              aria-labelledby="resume-color-title"
            >
              <div className={styles.designGroupHeader}>
                <div>
                  <h4 id="resume-color-title">Color</h4>
                  <p>Use the template palette or make the accent your own.</p>
                </div>
                <button
                  className={styles.resetGroupButton}
                  onClick={() =>
                    updateAppearanceValues({
                      accent: defaultAppearance.accent,
                      useTemplateAccent: defaultAppearance.useTemplateAccent,
                    })
                  }
                  type="button"
                >
                  Reset color
                </button>
              </div>
              <label className={styles.switchRow}>
                <input
                  checked={customization.appearance.useTemplateAccent}
                  onChange={(event) =>
                    updateAppearance("useTemplateAccent", event.target.checked)
                  }
                  type="checkbox"
                />
                <span>Use template accent</span>
              </label>
              <div className={styles.colorFields}>
                <label
                  className={styles.colorPicker}
                  htmlFor="resume-accent-color"
                >
                  <span>Accent color</span>
                  <input
                    disabled={customization.appearance.useTemplateAccent}
                    id="resume-accent-color"
                    onChange={(event) =>
                      updateAppearance("accent", event.target.value)
                    }
                    type="color"
                    value={
                      customization.appearance.useTemplateAccent
                        ? template.accent
                        : customization.appearance.accent
                    }
                  />
                </label>
                <label className={styles.field} htmlFor="resume-accent-hex">
                  <span>Hex value</span>
                  <input
                    aria-invalid={!/^#[0-9a-f]{6}$/i.test(accentDraft)}
                    disabled={customization.appearance.useTemplateAccent}
                    id="resume-accent-hex"
                    onBlur={() => {
                      if (!/^#[0-9a-f]{6}$/i.test(accentDraft)) {
                        setAccentDraft(customization.appearance.accent);
                      }
                    }}
                    onChange={(event) => {
                      const nextAccent = event.target.value;
                      setAccentDraft(nextAccent);
                      if (/^#[0-9a-f]{6}$/i.test(nextAccent)) {
                        updateAppearance("accent", nextAccent);
                      }
                    }}
                    spellCheck={false}
                    value={
                      customization.appearance.useTemplateAccent
                        ? template.accent
                        : accentDraft
                    }
                  />
                </label>
              </div>
            </section>

            <section
              className={styles.designGroup}
              aria-labelledby="resume-format-title"
            >
              <div className={styles.designGroupHeader}>
                <div>
                  <h4 id="resume-format-title">Format</h4>
                  <p>Choose page, type, and automatic spacing behavior.</p>
                </div>
                <button
                  className={styles.resetGroupButton}
                  onClick={() =>
                    updateAppearanceValues({
                      density: defaultAppearance.density,
                      fontFamily: defaultAppearance.fontFamily,
                      pageSize: defaultAppearance.pageSize,
                    })
                  }
                  type="button"
                >
                  Reset format
                </button>
              </div>
              <div className={styles.fieldGrid}>
                <label className={styles.field} htmlFor="resume-density">
                  <span>Density</span>
                  <select
                    id="resume-density"
                    onChange={(event) =>
                      updateAppearance(
                        "density",
                        event.target.value as ResumeAppearance["density"],
                      )
                    }
                    value={customization.appearance.density}
                  >
                    <option value="auto">Auto — based on content</option>
                    <option value="comfortable">Comfortable</option>
                    <option value="balanced">Balanced</option>
                    <option value="compact">Compact</option>
                  </select>
                </label>
                <label className={styles.field} htmlFor="resume-font-family">
                  <span>Font family</span>
                  <select
                    id="resume-font-family"
                    onChange={(event) =>
                      updateAppearance(
                        "fontFamily",
                        event.target.value as ResumeAppearance["fontFamily"],
                      )
                    }
                    value={customization.appearance.fontFamily}
                  >
                    <option value="template">Template default</option>
                    <option value="helvetica">Helvetica</option>
                    <option value="times">Times</option>
                    <option value="courier">Courier</option>
                  </select>
                </label>
                <label className={styles.field} htmlFor="resume-page-size">
                  <span>Page size</span>
                  <select
                    id="resume-page-size"
                    onChange={(event) =>
                      updateAppearance(
                        "pageSize",
                        event.target.value as ResumeAppearance["pageSize"],
                      )
                    }
                    value={customization.appearance.pageSize}
                  >
                    <option value="A4">A4</option>
                    <option value="LETTER">US Letter</option>
                  </select>
                </label>
              </div>
              <div
                aria-label="Layout rhythm presets"
                className={styles.presetGrid}
                role="group"
              >
                {layoutPresets.map((preset) => {
                  const isActive = isPresetActive(preset.values);
                  return (
                    <button
                      aria-pressed={isActive}
                      className={`${styles.presetButton} ${
                        isActive ? styles.presetButtonActive : ""
                      }`}
                      key={preset.label}
                      onClick={() => updateAppearanceValues(preset.values)}
                      type="button"
                    >
                      <strong>{preset.label}</strong>
                      <span>{preset.description}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section
              className={styles.designGroup}
              aria-labelledby="resume-scale-title"
            >
              <div className={styles.designGroupHeader}>
                <div>
                  <h4 id="resume-scale-title">Fine tuning</h4>
                  <p>Small adjustments are safest for readable PDF output.</p>
                </div>
                <button
                  className={styles.resetGroupButton}
                  onClick={() =>
                    updateAppearanceValues({
                      fontScale: defaultAppearance.fontScale,
                      lineSpacing: defaultAppearance.lineSpacing,
                      pageMargin: defaultAppearance.pageMargin,
                      spacingScale: defaultAppearance.spacingScale,
                    })
                  }
                  type="button"
                >
                  Reset rhythm
                </button>
              </div>
              <label className={styles.rangeField} htmlFor="resume-font-scale">
                <span>
                  Font size{" "}
                  <output>
                    {Math.round(customization.appearance.fontScale * 100)}%
                  </output>
                </span>
                <input
                  id="resume-font-scale"
                  max="1.16"
                  min="0.86"
                  onChange={(event) =>
                    updateAppearance("fontScale", Number(event.target.value))
                  }
                  step="0.01"
                  type="range"
                  value={customization.appearance.fontScale}
                />
              </label>
              <label
                className={styles.rangeField}
                htmlFor="resume-line-spacing"
              >
                <span>
                  Line spacing{" "}
                  <output>
                    {customization.appearance.lineSpacing.toFixed(2)}×
                  </output>
                </span>
                <input
                  id="resume-line-spacing"
                  max="1.3"
                  min="0.85"
                  onChange={(event) =>
                    updateAppearance("lineSpacing", Number(event.target.value))
                  }
                  step="0.01"
                  type="range"
                  value={customization.appearance.lineSpacing}
                />
              </label>
              <label
                className={styles.rangeField}
                htmlFor="resume-spacing-scale"
              >
                <span>
                  Section spacing{" "}
                  <output>
                    {Math.round(customization.appearance.spacingScale * 100)}%
                  </output>
                </span>
                <input
                  id="resume-spacing-scale"
                  max="1.35"
                  min="0.72"
                  onChange={(event) =>
                    updateAppearance("spacingScale", Number(event.target.value))
                  }
                  step="0.01"
                  type="range"
                  value={customization.appearance.spacingScale}
                />
              </label>
              <label className={styles.rangeField} htmlFor="resume-page-margin">
                <span>
                  Page margin{" "}
                  <output>
                    {Math.round(customization.appearance.pageMargin * 100)}%
                  </output>
                </span>
                <input
                  id="resume-page-margin"
                  max="1.35"
                  min="0.72"
                  onChange={(event) =>
                    updateAppearance("pageMargin", Number(event.target.value))
                  }
                  step="0.01"
                  type="range"
                  value={customization.appearance.pageMargin}
                />
              </label>
            </section>
          </div>
        )}

        {activeTab === "advanced" && (
          <div className={styles.panelStack}>
            <div className={styles.panelIntro}>
              <h3>Advanced editing</h3>
              <p>Apply your JSON changes to update the form and PDF.</p>
            </div>
            <label className={styles.field} htmlFor="resume-json-source">
              <span>Resume JSON</span>
              <textarea
                aria-describedby={jsonError ? "resume-json-error" : undefined}
                aria-invalid={Boolean(jsonError)}
                className={styles.jsonEditor}
                id="resume-json-source"
                onChange={(event) => onJsonChange(event.target.value)}
                spellCheck={false}
                value={jsonString}
              />
            </label>
            {jsonError && (
              <div className={styles.jsonError} id="resume-json-error">
                <strong>JSON needs attention</strong>
                <p>{jsonError}</p>
              </div>
            )}
            <div className={styles.advancedActions}>
              <button
                className={styles.utilityButton}
                disabled={Boolean(jsonError)}
                onClick={formatJson}
                type="button"
              >
                Format JSON
              </button>
              <button
                className={styles.applyButton}
                disabled={Boolean(jsonError)}
                onClick={onApplyJson}
                type="button"
              >
                Apply JSON changes
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeEditor;
export type { ResumeEditorProps };
