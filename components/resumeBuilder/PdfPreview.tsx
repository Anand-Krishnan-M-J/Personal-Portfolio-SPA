import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, PDFDocumentLoadingTask } from "pdfjs-dist";
import styles from "./PdfPreview.module.scss";

type Props = { file: Blob; title: string };

// Use the same local blob as Download PDF. Embedded viewers on phones can
// display a blank box or only the first page of an otherwise valid file.
export default function PdfPreview({ file, title }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState<{ file: Blob; pdf: PDFDocumentProxy }>();
  const pdf = loaded?.file === file ? loaded.pdf : undefined;
  const [page, setPage] = useState(1);
  const [paintedPage, setPaintedPage] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let task: PDFDocumentLoadingTask | undefined;
    async function load() {
      const [viewer, bytes] = await Promise.all([
        import("pdfjs-dist/legacy/build/pdf.mjs"),
        file.arrayBuffer(),
      ]);
      if (cancelled) return;
      if (typeof window !== "undefined") {
        viewer.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
          import.meta.url,
        ).toString();
      }
      task = viewer.getDocument({
        data: new Uint8Array(bytes),
        useSystemFonts: true,
        useWasm: false,
      });
      const doc = await task.promise;
      if (!cancelled) {
        setFailed(false);
        setPage((current) => Math.min(current, doc.numPages));
        setLoaded({ file, pdf: doc });
      }
    }
    void load().catch(() => {
      if (!cancelled) setFailed(true);
    });
    return () => {
      cancelled = true;
      void task?.destroy();
    };
  }, [file]);

  useEffect(() => {
    if (!pdf) return;
    let cancelled = false;
    let cancelRender: (() => void) | undefined;
    async function draw(doc: PDFDocumentProxy) {
      const sheet = await doc.getPage(page);
      const target = canvas.current;
      if (!target || cancelled) return;
      const viewport = sheet.getViewport({ scale: 2.5 });
      // Paint offscreen so the previous sheet stays readable during updates.
      const next = document.createElement("canvas");
      next.width = Math.ceil(viewport.width);
      next.height = Math.ceil(viewport.height);
      const render = sheet.render({ canvas: next, viewport });
      cancelRender = () => render.cancel();
      await render.promise;
      if (cancelled) return;
      target.width = next.width;
      target.height = next.height;
      const context = target.getContext("2d");
      if (!context) throw new Error("Preview canvas unavailable");
      context.drawImage(next, 0, 0);
      setPaintedPage(page);
    }
    void draw(pdf).catch(() => {
      if (!cancelled) setFailed(true);
    });
    return () => {
      cancelled = true;
      cancelRender?.();
    };
  }, [pdf, page]);

  if (failed)
    return (
      <p role="status" className={styles.message}>
        Preview unavailable. Use Open PDF to view your file.
      </p>
    );
  const ready = paintedPage === page;
  return (
    <div className={styles.preview}>
      <div className={styles.sheet} aria-busy={!ready} data-zoom={zoom}>
        {!ready && (
          <p role="status" className={styles.message}>
            Rendering page…
          </p>
        )}
        <canvas
          hidden={!ready}
          ref={canvas}
          aria-label={title + ", page " + page}
          role="img"
        />
      </div>
      <div className={styles.controls}>
        {pdf && pdf.numPages > 1 && (
          <button
            type="button"
            disabled={page <= 1 || !ready}
            onClick={() => setPage(page - 1)}
            aria-label="Previous page"
          >
            ←
          </button>
        )}
        <span aria-live="polite">
          {pdf ? `Page ${page} of ${pdf.numPages}` : "Preparing PDF…"}
        </span>
        {pdf && pdf.numPages > 1 && (
          <button
            type="button"
            disabled={page >= pdf.numPages || !ready}
            onClick={() => setPage(page + 1)}
            aria-label="Next page"
          >
            →
          </button>
        )}
        <button
          type="button"
          aria-pressed={zoom}
          onClick={() => setZoom(!zoom)}
          disabled={!ready}
        >
          {zoom ? "Fit page" : "Zoom in"}
        </button>
      </div>
    </div>
  );
}
