import Link from "next/link";

import { CATEGORY_LABEL, type Project } from "@/lib/types";
import type { ViewMode } from "@/lib/project-filters";

interface ProjectCardProps {
  project: Project;
  view: ViewMode;
}

/**
 * The card is a native <details>/<summary> disclosure, not a div with a
 * click handler:
 *  - Keyboard users can Tab to the summary and press Enter/Space to toggle
 *    it open natively - no custom JS, no custom aria-expanded bookkeeping.
 *  - Screen readers announce it as a native "button, collapsed/expanded"
 *    control, which is more reliable than a hand-rolled aria-expanded div.
 *  - `.project-card-expanded` is additionally revealed on `:hover` and
 *    `:focus-within` (see globals.css) so a mouse user gets an instant
 *    preview without needing to click - but that CSS reveal is a bonus on
 *    top of, not a replacement for, the native open/close toggle. Tapping
 *    the summary on a touch device (no hover) still opens it for good.
 *  - The summary itself is never an <a>. The expanded panel's links
 *    (project detail, live demo, GitHub) are its siblings inside <details>,
 *    so no <a> ever nests inside another <a>.
 */
export function ProjectCard({ project, view }: ProjectCardProps) {
  const isList = view === "list";
  const previewTechStack = project.techStack.slice(0, 4);

  return (
    <details
      className={`project-card surface-card group h-full ${
        isList ? "sm:flex sm:flex-col" : ""
      }`}
    >
      <summary className="project-card-summary cursor-pointer p-5 outline-none">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="label-mono">{CATEGORY_LABEL[project.category]}</p>
          {project.isWIP && (
            <span className="rounded border border-accent-gold/40 px-1.5 py-0.5 font-mono text-[10px] uppercase text-accent-gold">
              WIP
            </span>
          )}
        </div>
        {/* h3, not h2: each card sits inside a section already headed by an
            h2 ("Featured" / "All projects"), so h2 here would skip a level
            and break the heading outline for screen-reader users. */}
        <h3 className="text-base font-semibold">{project.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-content-muted">
          {project.description}
        </p>
        <p className="mt-4 font-mono text-[11px] text-content-faint">
          {previewTechStack.join(" · ")}
        </p>
        <span className="project-card-hint mt-3 block font-mono text-[11px] text-accent">
          Details ↓
        </span>
      </summary>

      <div className="project-card-expanded border-t border-hairline p-5 pt-4">
        <p className="text-sm leading-relaxed text-content-muted">
          {project.description}
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {project.techStack.map((tech) => (
            <li key={tech} className="tag-pill">
              {tech}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-4">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex min-h-[24px] items-center font-mono text-sm text-accent hover:underline"
          >
            View project
          </Link>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[24px] items-center font-mono text-sm text-accent hover:underline"
            >
              Live demo
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[24px] items-center font-mono text-sm text-accent hover:underline"
            >
              GitHub
            </a>
          )}
        </div>
      </div>
    </details>
  );
}
