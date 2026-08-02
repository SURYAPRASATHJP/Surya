import type { Metadata } from "next";
import { Suspense } from "react";

import { ContributionGrid } from "@/components/github/ContributionGrid";
import { ProjectControls } from "@/components/projects/ProjectControls";
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { ProjectsEmptyState } from "@/components/projects/ProjectsEmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { buildRouteMetadata } from "@/lib/seo";
import {
  applyProjectFilters,
  DEFAULT_SORT,
  DEFAULT_VIEW,
  getAvailableCategories,
  parseProjectSearchParams,
  PROJECT_PARAM_KEYS,
  type RawSearchParams,
} from "@/lib/project-filters";
import { getGitHubActivity } from "@/lib/github";
import { getAllProjects, getSiteSettings } from "@/lib/queries";

// No `export const revalidate` here either: this route reads `searchParams`,
// so it renders per request and has no ISR period to configure. The repo
// list's hourly cache lives on its fetch in lib/github.ts, and the data cache
// applies just the same inside a request-rendered page.
const TITLE = "Projects";
const DESCRIPTION =
  "Retrieval pipelines, ML classifiers, agents and award-winning systems - " +
  "each version-controlled, evaluated and deployed.";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildRouteMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/projects",
    siteName: settings.ownerName,
  });
}

interface ProjectsPageProps {
  searchParams: Promise<RawSearchParams>;
}

/**
 * Server component: reads `searchParams`, fetches the full project list, and
 * runs it through the pure filter/sort helpers in lib/project-filters.ts.
 * The only client-side piece is <ProjectControls>, which just rewrites the
 * URL - this page still renders the correct, fully-filtered list with
 * JavaScript disabled, because filtering happens here on the server from
 * whatever `searchParams` the request arrived with.
 */
export default async function ProjectsPage({
  searchParams,
}: ProjectsPageProps) {
  const [projects, activity] = await Promise.all([
    getAllProjects(),
    getGitHubActivity(),
  ]);
  const availableCategories = getAvailableCategories(projects);
  const params = parseProjectSearchParams(
    await searchParams,
    availableCategories,
  );

  const filteredAndSorted = applyProjectFilters(projects, params);

  // Featured section reuses the same filtered+sorted list rather than a
  // separate always-rating-sorted view: it respects the active category
  // filter (a "design" filter shouldn't surface an unrelated featured "ai"
  // project) and the active sort mode, so the whole page behaves
  // predictably from one filter/sort pipeline instead of two.
  const featured = filteredAndSorted.filter((project) => project.isFeatured);
  const rest = filteredAndSorted.filter((project) => !project.isFeatured);

  // Drop only the category param so a visitor who filtered into a dead end
  // lands back on all 7 projects, not on a reset that also loses their
  // chosen sort/view.
  const resetParams = new URLSearchParams();
  if (params.sort !== DEFAULT_SORT) {
    resetParams.set(PROJECT_PARAM_KEYS.sort, params.sort);
  }
  if (params.view !== DEFAULT_VIEW) {
    resetParams.set(PROJECT_PARAM_KEYS.view, params.view);
  }
  const resetHref = resetParams.toString()
    ? `/projects?${resetParams.toString()}`
    : "/projects";

  return (
    <>
      <PageHeader
        eyebrow="Work"
        title="Projects"
        description="Filter by category, sort by rating/date/name, and switch between grid and list views."
      />
      <div className="container-page py-12">
        {/*
          Same .container-page as <PageHeader>, and the first thing inside it,
          so the grid's leftmost column sits on the same content edge as the
          "Projects" title at every width - no per-breakpoint margin to keep
          in sync. Renders nothing at all without a GITHUB_TOKEN; the margin
          rides on the component so a null render leaves no gap.
        */}
        <ContributionGrid
          activity={activity}
          label="Last 30 days"
          className="mb-10"
        />

        {/*
          ProjectControls uses next/navigation's useSearchParams(), which
          Next.js requires to sit under a Suspense boundary so a client
          navigation never forces the whole route to client-side render.
          The fallback mirrors the control bar's height to avoid layout
          shift; in practice searchParams is known at render time so the
          real controls render immediately.
        */}
        <Suspense
          fallback={
            <div
              className="h-[92px] border-b border-hairline pb-8 sm:h-[76px]"
              aria-hidden="true"
            />
          }
        >
          <ProjectControls
            availableCategories={availableCategories}
            current={params}
          />
        </Suspense>

        <div className="mt-10 space-y-12">
          {featured.length > 0 && (
            <section aria-labelledby="featured-projects-heading">
              <h2 id="featured-projects-heading" className="label-mono mb-4">
                Featured
              </h2>
              <ProjectGrid
                projects={featured}
                view={params.view}
                ariaLabel="Featured projects"
              />
            </section>
          )}

          <section aria-labelledby="all-projects-heading">
            <h2 id="all-projects-heading" className="label-mono mb-4">
              {featured.length > 0 ? "All projects" : "Projects"}
            </h2>
            {rest.length > 0 ? (
              <ProjectGrid
                projects={rest}
                view={params.view}
                ariaLabel="All projects"
              />
            ) : featured.length === 0 ? (
              <ProjectsEmptyState
                heading="No projects match this filter yet."
                resetHref={resetHref}
              />
            ) : null}
          </section>
        </div>
      </div>
    </>
  );
}
