import Link from "next/link";

interface ProjectsEmptyStateProps {
  heading: string;
  /** Omitted when nothing is filtered - there'd be nothing to reset to. */
  resetHref?: string;
}

/**
 * Uses the shared `.empty-panel` treatment (dashed hairline, left-aligned) so
 * "dashed = nothing here yet" reads the same everywhere it appears. An empty
 * filter with no way out is a dead end, so `resetHref` is the one action.
 */
export function ProjectsEmptyState({
  heading,
  resetHref,
}: ProjectsEmptyStateProps) {
  return (
    <div className="empty-panel">
      <p className="font-mono text-subheading text-content-muted">{heading}</p>
      {resetHref && (
        <Link
          href={resetHref}
          className="mt-4 inline-flex min-h-[24px] items-center font-mono text-sm text-accent hover:underline"
        >
          Show all projects
        </Link>
      )}
    </div>
  );
}
