import Image from "next/image";
import { useRef } from "react";
import PortfolioIcon from "../../portfolio/PortfolioIcon";
import {
  resumeTemplates,
  type ResumeTemplateDefinition,
} from "../templates/catalog";
import type { ResumeTemplateFilter } from "../resumeHistory";
import { cycleTemplate, layoutLabel } from "./editing";
import styles from "./TemplatePicker.module.scss";

type Props = {
  template: ResumeTemplateDefinition;
  onChoose: (id: string) => void;
  filter: ResumeTemplateFilter;
  onFilter: (value: ResumeTemplateFilter) => void;
};
function Sample({ id }: { id: string }) {
  return (
    <Image
      src={`/resume-templates/${id}.webp`}
      width={284}
      height={402}
      unoptimized
      alt=""
      loading="lazy"
    />
  );
}

export default function TemplatePicker({
  template,
  onChoose,
  filter,
  onFilter,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const active = useRef<HTMLButtonElement>(null);
  const list = resumeTemplates.filter(
    (t) => filter === "all" || t.family === filter,
  );
  const show = () => {
    onFilter("all");
    dialog.current?.showModal();
    window.requestAnimationFrame(() =>
      active.current?.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  };
  return (
    <div className={styles.picker}>
      <button
        className={styles.selection}
        type="button"
        aria-haspopup="dialog"
        onClick={show}
      >
        <Sample id={template.id} />
        <span>
          <small>{layoutLabel(template)}</small>
          <strong>{template.name}</strong>
        </span>
      </button>
      <div className={styles.actions}>
        <button
          type="button"
          aria-label="Previous template"
          title="Previous template"
          onClick={() => onChoose(cycleTemplate(template.id, -1))}
        >
          ←
        </button>
        <span aria-live="polite">
          {resumeTemplates.indexOf(template) + 1} / {resumeTemplates.length}
          <span className={styles.srOnly}> · {template.name}</span>
        </span>
        <button
          type="button"
          aria-label="Next template"
          title="Next template"
          onClick={() => onChoose(cycleTemplate(template.id, 1))}
        >
          →
        </button>
      </div>
      <button
        type="button"
        aria-haspopup="dialog"
        className={styles.browse}
        onClick={show}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <rect x="1" y="1" width="5.5" height="5.5" rx="1" />
          <rect x="9.5" y="1" width="5.5" height="5.5" rx="1" />
          <rect x="1" y="9.5" width="5.5" height="5.5" rx="1" />
          <rect x="9.5" y="9.5" width="5.5" height="5.5" rx="1" />
        </svg>{" "}
        Templates
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="templates-title"
        aria-describedby="template-info"
      >
        <div className={styles.top}>
          <div className={styles.title}>
            <h2 id="templates-title">Choose a template</h2>
            <button
              type="button"
              aria-label="Close templates"
              onClick={() => dialog.current?.close()}
            >
              <PortfolioIcon name="close" />
            </button>
          </div>
          <p id="template-info">
            These examples use sample text. Switching templates keeps your
            content.
          </p>
          <div
            className={styles.filters}
            role="group"
            aria-label="Filter templates"
          >
            {(["all", "classic", "expressive"] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => onFilter(key)}
              >
                {key === "all"
                  ? `All ${resumeTemplates.length}`
                  : key === "classic"
                    ? "Classic"
                    : "Expressive"}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.grid}>
          {list.map((item) => {
            const selected = template.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                ref={selected ? active : undefined}
                aria-pressed={selected}
                onClick={() => {
                  onChoose(item.id);
                  dialog.current?.close();
                }}
              >
                <span className={styles.sample}>
                  <Sample id={item.id} />
                  {selected && <span>Selected</span>}
                </span>
                <strong>{item.name}</strong>
                <small>{layoutLabel(item)}</small>
                <span className={styles.description}>{item.description}</span>
              </button>
            );
          })}
        </div>
      </dialog>
    </div>
  );
}
