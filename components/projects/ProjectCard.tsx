import Link from "next/link";

import { isGitHubProfileRoot } from "@/lib/content";
import { CATEGORY_LABEL, type Project } from "@/lib/types";

interface ProjectCardProps {
  project: Project;
}

/**
 * The card is a native <details>/<summary> disclosure, not a div with a
 * click handler:
 *  - Keyboard users can Tab to the summary and press Enter/Space to toggle
 *    it open natively - no custom JS, no custom aria-expanded bookkeeping.
 *  - Screen readers announce it as a native "button, collapsed/expanded"
 *    control, which is more reliable than a hand-rolled aria-expanded div.
 *  - `.project-card-expanded` is additionally revealed on `:hover` and on
 *    keyboard focus (see globals.css) as an absolutely positioned peek that
 *    costs the grid row no height, floating over whatever sits below the
 *    card instead. The peek shows the same content as the open state; only
 *    the chevron's rotation tells them apart. The `[open]` state is the real
 *    one: it rejoins the flow and works with JavaScript disabled.
 *  - The summary itself is never an <a>. The expanded panel's links
 *    (project detail, live demo, GitHub) are its siblings inside <details>,
 *    so no <a> ever nests inside another <a>.
 */
export function ProjectCard({ project }: ProjectCardProps) {
  const metrics = project.evaluationMetrics ?? [];
  const hasRepoLink = Boolean(
    project.githubUrl && !isGitHubProfileRoot(project.githubUrl),
  );

  return (
    <details className="project-card surface-card group h-full">
      <summary className="project-card-summary cursor-pointer p-5 outline-none">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="label-mono">{CATEGORY_LABEL[project.category]}</p>
          <div className="flex items-center gap-2">
            {project.isWIP && (
              <span className="rounded border border-hairline px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-content-faint">
                WIP
              </span>
            )}
            {/* The affordance, in place of the old "Details ↓" instruction.
                <summary> already announces its own expanded state. */}
            <svg
              aria-hidden="true"
              viewBox="0 0 12 12"
              className="project-card-chevron h-3 w-3 text-content-faint group-hover:text-accent"
            >
              <path
                d="M2.5 4.5 6 8l3.5-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        {/* h3, not h2: each card sits inside a section already headed by an
            h2 ("Selected work" / "All projects"), so h2 here would skip a
            level and break the heading outline for screen-reader users. */}
        <h3 className="text-subheading">{project.title}</h3>
        <p className="mt-2 line-clamp-3 text-body-sm text-content-muted">
          {project.description}
        </p>
        {metrics.length > 0 && (
          <p className="mt-3 font-mono text-micro text-accent-gold">
            {metrics.map((metric) => `${metric.result} ${metric.method}`).join(" · ")}
          </p>
        )}
        <p className="mt-4 font-mono text-micro text-content-faint">
          {project.techStack.slice(0, 4).join(" · ")}
        </p>
      </summary>

      <div className="project-card-expanded border-t border-hairline p-5 pt-4">
        <p className="text-body-sm text-content-muted">{project.description}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {project.techStack.map((tech) => (
            <li key={tech} className="tag-pill">
              {tech}
            </li>
          ))}
        </ul>
        <div className="project-card-actions mt-4 flex flex-wrap gap-4">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex min-h-[24px] items-center font-mono text-sm text-accent hover:underline"
          >
            Read the case study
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
          {hasRepoLink && (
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
