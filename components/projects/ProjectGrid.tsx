import type { Project } from "@/lib/types";
import type { ViewMode } from "@/lib/project-filters";

import { ProjectCard } from "./ProjectCard";

interface ProjectGridProps {
  projects: Project[];
  view: ViewMode;
  /** Distinguishes the featured section's cards from the main list for
   * screen-reader users navigating by landmark/list, without changing
   * visual style. */
  ariaLabel: string;
}

/**
 * Pure presentational grid/list renderer - no state, no interactivity of its
 * own. Grid view: 1 col mobile -> 2 col tablet -> 3 col desktop. List view:
 * a single stacked column, full width.
 */
export function ProjectGrid({ projects, view, ariaLabel }: ProjectGridProps) {
  const layoutClasses =
    view === "list"
      ? "flex flex-col gap-3"
      : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <ul className={layoutClasses} aria-label={ariaLabel}>
      {projects.map((project) => (
        <li key={project._id}>
          <ProjectCard project={project} view={view} />
        </li>
      ))}
    </ul>
  );
}
