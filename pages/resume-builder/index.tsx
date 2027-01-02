import dynamic from "next/dynamic";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useRef, useState } from "react";

import type { ResumePdfState } from "../../components/resumeBuilder/ResumePdfRenderer";
import TemplatePicker from "../../components/resumeBuilder/editor/TemplatePicker";
import ResumeEditor from "../../components/resumeBuilder/editor/ResumeEditor";
import PortfolioIcon from "../../components/portfolio/PortfolioIcon";
import { manrope, instrument } from "../../components/portfolio/typography";
import BrandMark from "../../components/portfolio/BrandMark";
import {
  PRIVATE_ROBOTS_DIRECTIVE,
  SITE_NAME,
} from "../../components/portfolio/siteMetadata";
import {
  createDefaultCustomization,
  normalizeCVData,
  resolveDensity,
} from "../../components/resumeBuilder/resumeLayout";
import {
  createResumeHistorySnapshot,
  isResumePreviewCurrent,
  ResumeHistorySnapshot,
  ResumeTemplateFilter,
  resumeValuesEqual,
} from "../../components/resumeBuilder/resumeHistory";
import {
  loadResumeDraft,
  parseResumeDraft,
  RESUME_STORAGE_KEY,
  saveResumeDraft,
  serializeResumeDraft,
} from "../../components/resumeBuilder/resumeStorage";
import {
  DEFAULT_RESUME_TEMPLATE_ID,
  getResumeFileName,
  getResumeTemplate,
} from "../../components/resumeBuilder/templates/catalog";
import {
  CVData,
  ResumeCustomization,
} from "../../components/resumeBuilder/types";
import { portfolioConfig, resumeData } from "../../content/runtime";

import styles from "./index.module.scss";

type WorkspaceView = "edit" | "preview";
const initialData = normalizeCVData(resumeData);
const initialCustomization = createDefaultCustomization();
const defaultJson = JSON.stringify(initialData, null, 2);
const HISTORY_LIMIT = 60;
const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

const ResumePdfProvider = dynamic(
  () =>
    import("../../components/resumeBuilder/ResumePdfRenderer").then(
      (module) => module.ResumePdfProvider,
    ),
  { ssr: false },
);

const PdfPreview = dynamic(
  () => import("../../components/resumeBuilder/PdfPreview"),
  {
    ssr: false,
    loading: () => (
      <p className={styles.viewerLoading} role="status">
        Loading preview…
      </p>
    ),
  },
);

const ResumeBuilder = () => {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [data, setData] = useState<CVData>(initialData);
  const [customization, setCustomization] =
    useState<ResumeCustomization>(initialCustomization);
  const [previewData, setPreviewData] = useState<CVData>(initialData);
  const [previewCustomization, setPreviewCustomization] =
    useState<ResumeCustomization>(initialCustomization);
  const [previewTemplateId, setPreviewTemplateId] = useState(
    DEFAULT_RESUME_TEMPLATE_ID,
  );
  const [jsonString, setJsonString] = useState(defaultJson);
  const [notice, setNotice] = useState("Your draft stays on this device.");
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    DEFAULT_RESUME_TEMPLATE_ID,
  );
  const [templateFilter, setTemplateFilter] =
    useState<ResumeTemplateFilter>("classic");
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>("edit");
  const [pdfRendererReady, setPdfRendererReady] = useState(false);
  const undoStackRef = useRef<ResumeHistorySnapshot[]>([]);
  const redoStackRef = useRef<ResumeHistorySnapshot[]>([]);
  const lastInput = useRef<{ field: Element; time: number } | null>(null);
  const panelSwitchRef = useRef<HTMLDivElement>(null);
  const previewSectionRef = useRef<HTMLElement>(null);
  const [, setHistoryRevision] = useState(0);

  useEffect(() => {
    const savedDraft = loadResumeDraft();
    if (savedDraft) {
      setData(savedDraft.data);
      setCustomization(savedDraft.customization);
      setPreviewData(savedDraft.data);
      setPreviewCustomization(savedDraft.customization);
      setJsonString(JSON.stringify(savedDraft.data, null, 2));
      if (savedDraft.templateId) {
        const savedTemplate = getResumeTemplate(savedDraft.templateId);
        setSelectedTemplateId(savedTemplate.id);
        setPreviewTemplateId(savedTemplate.id);
        setTemplateFilter(savedTemplate.family);
      }
      setNotice("Restored your local draft.");
    }
    setDraftReady(true);
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!router.isReady) return;
    const queryValue = Array.isArray(router.query.template)
      ? router.query.template[0]
      : router.query.template;
    if (queryValue) {
      const queryTemplate = getResumeTemplate(queryValue);
      setSelectedTemplateId(queryTemplate.id);
      setPreviewTemplateId(queryTemplate.id);
      setTemplateFilter(queryTemplate.family);
    }
  }, [router.isReady, router.query.template]);

  useEffect(() => {
    if (
      isResumePreviewCurrent(
        data,
        previewData,
        customization,
        previewCustomization,
        selectedTemplateId,
        previewTemplateId,
      )
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setPreviewData(data);
      setPreviewCustomization(customization);
      setPreviewTemplateId(selectedTemplateId);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [
    customization,
    data,
    previewCustomization,
    previewData,
    previewTemplateId,
    selectedTemplateId,
  ]);

  useEffect(() => {
    if (!draftReady) return undefined;
    const persist = () =>
      saveResumeDraft({ customization, data, templateId: selectedTemplateId });
    const timer = window.setTimeout(() => {
      const saved = persist();
      setNotice(
        saved
          ? "Saved locally."
          : "Local save unavailable. Export JSON to keep your changes.",
      );
    }, 300);
    window.addEventListener("pagehide", persist);
    router.events.on("routeChangeStart", persist);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", persist);
      router.events.off("routeChangeStart", persist);
    };
  }, [customization, data, draftReady, selectedTemplateId, router.events]);

  useEffect(() => {
    if (pdfRendererReady) return undefined;

    if (workspaceView === "preview") {
      setPdfRendererReady(true);
      return undefined;
    }

    const target = previewSectionRef.current;
    if (!target || !("IntersectionObserver" in window)) {
      setPdfRendererReady(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setPdfRendererReady(true);
        observer.disconnect();
      },
      { rootMargin: "240px 0px", threshold: 0.01 },
    );
    observer.observe(target);

    return () => observer.disconnect();
  }, [pdfRendererReady, workspaceView]);

  const parsedJson = useMemo(() => {
    try {
      const parsed = JSON.parse(jsonString) as unknown;
      return {
        data: parseResumeDraft(parsed).data,
        error: null as string | null,
      };
    } catch (error) {
      return {
        data: null,
        error: error instanceof Error ? error.message : "Invalid JSON",
      };
    }
  }, [jsonString]);

  const selectedTemplate = getResumeTemplate(selectedTemplateId);
  const selectedResumeFileName = getResumeFileName(
    selectedTemplate,
    data.personalInfo?.name,
  );
  const density = resolveDensity(previewData, previewCustomization);
  const previewIsCurrent = isResumePreviewCurrent(
    data,
    previewData,
    customization,
    previewCustomization,
    selectedTemplateId,
    previewTemplateId,
  );
  const refreshHistoryControls = () => {
    setHistoryRevision((revision) => revision + 1);
  };

  const rememberCurrentDraft = (includeTemplate = false) => {
    // A single undo should restore a field after a burst of typing.
    const field = document.activeElement;
    const time = Date.now();
    const previous = lastInput.current;
    if (
      !includeTemplate &&
      field?.matches("input:not([type=checkbox]), textarea")
    ) {
      lastInput.current = { field, time };
      if (previous?.field === field && time - previous.time < 700) return;
    } else {
      lastInput.current = null;
    }
    undoStackRef.current = [
      ...undoStackRef.current.slice(-(HISTORY_LIMIT - 1)),
      createResumeHistorySnapshot(
        data,
        customization,
        includeTemplate ? selectedTemplateId : undefined,
        includeTemplate ? templateFilter : undefined,
      ),
    ];
    redoStackRef.current = [];
    refreshHistoryControls();
  };

  const restoreSnapshot = (
    snapshot: ResumeHistorySnapshot,
    message: string,
  ) => {
    lastInput.current = null;
    setData(snapshot.data);
    setCustomization(snapshot.customization);
    setJsonString(JSON.stringify(snapshot.data, null, 2));
    if (snapshot.templateId) {
      selectTemplate(snapshot.templateId, snapshot.templateFilter, true);
    }
    setNotice(message);
    refreshHistoryControls();
  };

  const undoEditorChange = () => {
    const previous = undoStackRef.current.pop();
    if (!previous) return;
    redoStackRef.current = [
      ...redoStackRef.current.slice(-(HISTORY_LIMIT - 1)),
      createResumeHistorySnapshot(
        data,
        customization,
        previous.templateId ? selectedTemplateId : undefined,
        previous.templateId ? templateFilter : undefined,
      ),
    ];
    restoreSnapshot(previous, "Undid the last editor change.");
  };

  const redoEditorChange = () => {
    const next = redoStackRef.current.pop();
    if (!next) return;
    undoStackRef.current = [
      ...undoStackRef.current.slice(-(HISTORY_LIMIT - 1)),
      createResumeHistorySnapshot(
        data,
        customization,
        next.templateId ? selectedTemplateId : undefined,
        next.templateId ? templateFilter : undefined,
      ),
    ];
    restoreSnapshot(next, "Redid the editor change.");
  };

  const canUndo = undoStackRef.current.length > 0;
  const canRedo = redoStackRef.current.length > 0;

  const switchPanel = (view: WorkspaceView) => {
    setWorkspaceView(view);
    // Keep the panel controls in reach when switching from a long form.
    if ((panelSwitchRef.current?.getBoundingClientRect().top ?? 0) <= 1) {
      panelSwitchRef.current?.scrollIntoView({
        block: "start",
        behavior: "instant",
      });
    }
  };

  const selectTemplate = (
    templateId: string,
    nextFilter?: ResumeTemplateFilter,
    preserveRedo = false,
  ) => {
    const template = getResumeTemplate(templateId);
    if (
      !preserveRedo &&
      template.id !== selectedTemplateId &&
      redoStackRef.current.length
    ) {
      redoStackRef.current = [];
      refreshHistoryControls();
    }
    setSelectedTemplateId(template.id);
    setPreviewTemplateId(template.id);
    if (nextFilter) setTemplateFilter(nextFilter);
    const nextQuery = { ...router.query };
    if (template.id === DEFAULT_RESUME_TEMPLATE_ID) {
      delete nextQuery.template;
    } else {
      nextQuery.template = template.id;
    }
    void router.replace(
      { pathname: router.pathname, query: nextQuery },
      undefined,
      { shallow: true, scroll: false },
    );
  };

  const updateData = (nextData: CVData) => {
    const normalized = normalizeCVData(nextData);
    if (resumeValuesEqual(data, normalized)) return;
    rememberCurrentDraft();
    setData(normalized);
    setJsonString(JSON.stringify(normalized, null, 2));
    setNotice("Editing…");
  };

  const updateCustomization = (next: ResumeCustomization) => {
    if (resumeValuesEqual(customization, next)) return;
    rememberCurrentDraft();
    setCustomization(next);
    setNotice("Editing…");
  };

  const applyJson = () => {
    if (!parsedJson.data) return;
    updateData(parsedJson.data);
    setJsonString(JSON.stringify(parsedJson.data, null, 2));
    setNotice("Advanced JSON applied.");
  };

  const startBlank = () => {
    rememberCurrentDraft(true);
    const empty = normalizeCVData({});
    setData(empty);
    setCustomization(createDefaultCustomization());
    setJsonString(JSON.stringify(empty, null, 2));
    setNotice("Started a blank resume.");
  };

  const resetStudio = () => {
    rememberCurrentDraft(true);
    const nextCustomization = createDefaultCustomization();
    setData(initialData);
    setCustomization(nextCustomization);
    setPreviewData(initialData);
    setPreviewCustomization(nextCustomization);
    setPreviewTemplateId(DEFAULT_RESUME_TEMPLATE_ID);
    setJsonString(defaultJson);
    setTemplateFilter("classic");
    selectTemplate(DEFAULT_RESUME_TEMPLATE_ID);
    try {
      window.localStorage.removeItem(RESUME_STORAGE_KEY);
    } catch (_error) {
      // The in-memory reset still succeeds when browser storage is unavailable.
    }
    setNotice("Reset to the portfolio source.");
  };

  const exportStudio = () => {
    const blob = new Blob(
      [
        serializeResumeDraft({
          customization,
          data,
          templateId: selectedTemplateId,
        }),
      ],
      { type: "application/json" },
    );
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = portfolioConfig.resumeDownloads.studioExportFileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => window.URL.revokeObjectURL(url), 0);
    setNotice("Resume data exported.");
  };

  const importStudio = async (file: File) => {
    try {
      if (file.size > MAX_IMPORT_BYTES) {
        throw new Error(
          "That file is too large. Import resume JSON under 2 MB.",
        );
      }
      const source = (await file.text()).replace(/^\uFEFF/, "");
      const draft = parseResumeDraft(JSON.parse(source));
      rememberCurrentDraft(true);
      setData(draft.data);
      if (draft.source === "studio") {
        setCustomization(draft.customization);
      }
      setJsonString(JSON.stringify(draft.data, null, 2));
      if (draft.templateId) {
        const importedTemplate = getResumeTemplate(draft.templateId);
        selectTemplate(importedTemplate.id, importedTemplate.family);
      }
      setNotice(`Imported ${file.name}.`);
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Could not import that file.",
      );
    }
  };

  const renderPdfWorkspace = (pdfState?: ResumePdfState) => {
    const pdfReady = Boolean(
      previewIsCurrent && pdfState?.url && !pdfState.loading && !pdfState.error,
    );

    return (
      <>
        <div className={styles.previewToolbar}>
          <div>
            <h2 id="preview-title">PDF preview</h2>
            <p>
              {selectedTemplate.name} ·{" "}
              {previewCustomization.appearance.pageSize} · {density.label}{" "}
              density
            </p>
          </div>

          {pdfReady ? (
            <a
              className={styles.downloadButton}
              download={selectedResumeFileName}
              href={pdfState?.url ?? undefined}
            >
              <PortfolioIcon name="download" /> Download PDF
            </a>
          ) : (
            <span
              aria-disabled="true"
              className={styles.downloadButtonDisabled}
            >
              {pdfState?.error
                ? "PDF unavailable"
                : isMounted
                  ? "Updating PDF…"
                  : "Preparing PDF…"}
            </span>
          )}
        </div>

        <div className={styles.viewerShell}>
          {pdfState?.blob ? (
            <PdfPreview
              file={pdfState.blob}
              title={selectedTemplate.name + " resume"}
            />
          ) : (
            <div className={styles.viewerLoading}>
              <span />
              <p>
                {pdfState?.error
                  ? "PDF unavailable."
                  : "Building your preview…"}
              </p>
            </div>
          )}
        </div>
        <div className={styles.previewFooter}>
          <span role="status">
            {pdfReady
              ? selectedResumeFileName
              : pdfState?.error
                ? "Unable to update the PDF. Check the last edit."
                : "Updating the PDF…"}
          </span>
          {pdfReady && (
            <a
              href={pdfState?.url ?? undefined}
              target="_blank"
              rel="noreferrer"
            >
              Open PDF <PortfolioIcon name="external" />
            </a>
          )}
        </div>
      </>
    );
  };

  return (
    <>
      <Head>
        <title>{`Private Resume Studio | ${SITE_NAME}`}</title>
        <meta key="robots" name="robots" content={PRIVATE_ROBOTS_DIRECTIVE} />
        <meta
          key="googlebot"
          name="googlebot"
          content={PRIVATE_ROBOTS_DIRECTIVE}
        />
        <meta
          key="description"
          name="description"
          content="A private, fully customizable resume editor with live PDF previews and downloadable templates."
        />
        <meta key="theme-color" name="theme-color" content="#080a0e" />
      </Head>

      <div
        className={[styles.studio, manrope.variable, instrument.variable].join(
          " ",
        )}
      >
        <header className={styles.header}>
          <nav className={styles.nav} aria-label="Resume studio navigation">
            <Link href="/" className={styles.backLink} prefetch={false}>
              <BrandMark decorative className={styles.studioLogo} />
              <span>Portfolio</span>
            </Link>
            <span className={styles.saveStatus} role="status">
              <i aria-hidden="true" /> {notice}
            </span>
          </nav>
          <div className={styles.intro}>
            <h1>
              Resume <em>studio</em>
            </h1>
            <p>
              Your draft stays on this device. Edits here won’t change your
              portfolio CV.
            </p>
          </div>
        </header>
        <main className={styles.main}>
          <TemplatePicker
            template={selectedTemplate}
            filter={templateFilter}
            onFilter={setTemplateFilter}
            onChoose={(id) => {
              if (id === selectedTemplateId) return;
              rememberCurrentDraft(true);
              selectTemplate(id);
              if (window.matchMedia("(max-width: 1050px)").matches)
                switchPanel("preview");
            }}
          />
          <div
            ref={panelSwitchRef}
            className={styles.viewSwitch}
            role="group"
            aria-label="Resume workspace view"
          >
            <button
              aria-pressed={workspaceView === "edit"}
              onClick={() => switchPanel("edit")}
              type="button"
            >
              Edit resume
            </button>
            <button
              aria-pressed={workspaceView === "preview"}
              onClick={() => switchPanel("preview")}
              type="button"
            >
              Preview PDF
            </button>
          </div>

          <div className={styles.workspace}>
            <section
              className={`${styles.editorColumn} ${
                workspaceView === "edit" ? styles.mobilePanelActive : ""
              }`}
              aria-label="Resume editor"
            >
              <ResumeEditor
                templateId={selectedTemplate.id}
                canRedo={canRedo}
                canUndo={canUndo}
                customization={customization}
                data={data}
                jsonError={parsedJson.error}
                jsonString={jsonString}
                onApplyJson={applyJson}
                onCustomizationChange={updateCustomization}
                onDataChange={updateData}
                onExport={exportStudio}
                onImportFile={importStudio}
                onJsonChange={setJsonString}
                onRedo={redoEditorChange}
                onReset={resetStudio}
                onStartBlank={startBlank}
                onUndo={undoEditorChange}
              />
            </section>

            <section
              className={`${styles.previewSection} ${
                workspaceView === "preview" ? styles.mobilePanelActive : ""
              }`}
              aria-labelledby="preview-title"
              ref={previewSectionRef}
            >
              {isMounted && pdfRendererReady ? (
                <ResumePdfProvider
                  customization={previewCustomization}
                  data={previewData}
                  templateId={previewTemplateId}
                >
                  {renderPdfWorkspace}
                </ResumePdfProvider>
              ) : (
                renderPdfWorkspace()
              )}
            </section>
          </div>
        </main>
      </div>
    </>
  );
};

export default ResumeBuilder;
