import { pdf } from "@react-pdf/renderer";
import type { DocumentProps } from "@react-pdf/renderer";
import React, { useEffect, useMemo, useRef, useState } from "react";

import { getResumeDocumentComponent } from "./templates/registry";
import type { CVData, ResumeCustomization } from "./types";

type ResumePdfProps = {
  customization: ResumeCustomization;
  data: CVData;
  templateId: string;
};

export type ResumePdfState = {
  blob: Blob | null;
  error: string | null;
  loading: boolean;
  url: string | null;
};

type ResumePdfProviderProps = ResumePdfProps & {
  children: (state: ResumePdfState) => React.ReactNode;
};

const useResumeDocument = ({
  customization,
  data,
  templateId,
}: ResumePdfProps) =>
  useMemo(() => {
    const ResumeDocument = getResumeDocumentComponent(templateId);
    return React.createElement(ResumeDocument, {
      customization,
      data,
    }) as React.ReactElement<DocumentProps>;
  }, [customization, data, templateId]);

export const ResumePdfProvider = ({
  children,
  customization,
  data,
  templateId,
}: ResumePdfProviderProps) => {
  const document = useResumeDocument({
    customization,
    data,
    templateId,
  });
  const queue = useRef(Promise.resolve());
  const [rendered, setRendered] = useState<{
    source: typeof document;
    blob: Blob;
    url: string;
  }>();
  const [failure, setFailure] = useState<{
    source: typeof document;
    message: string;
  }>();

  // Render one document at a time. Keep the last good preview visible while
  // typing, but only allow downloads of the latest revision.
  useEffect(() => {
    let cancelled = false;
    queue.current = queue.current.then(async () => {
      if (cancelled) return;
      try {
        const blob = await pdf(document).toBlob();
        if (cancelled) return;
        setRendered({ source: document, blob, url: URL.createObjectURL(blob) });
        setFailure(undefined);
      } catch (error) {
        if (!cancelled) {
          setFailure({
            source: document,
            message:
              error instanceof Error ? error.message : "PDF generation failed",
          });
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [document]);

  useEffect(
    () => () => {
      if (rendered) URL.revokeObjectURL(rendered.url);
    },
    [rendered],
  );

  const error = failure?.source === document ? failure.message : null;
  return children({
    blob: rendered?.blob ?? null,
    error,
    loading: !error && rendered?.source !== document,
    url: rendered?.url ?? null,
  });
};
