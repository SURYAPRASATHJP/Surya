import type { Metadata } from "next";
import { Suspense } from "react";

import { ProjectControls } from "@/components/projects/ProjectControls";
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  applyProjectFilters,
  getAvailableCategories,
  parseProjectSearchParams,
  type RawSearchParams,
} from "@/lib/project-filters";
import { getAllProjects } from "@/lib/queries";

const TITLE = "Projects";
const DESCRIPTION =
  "Retrieval pipelines, ML classifiers, agents and award-winning systems - " +
  "each version-controlled, evaluated and deployed.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/projects" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/projects",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

interface ProjectsPageProps {
  searchParams: RawSearchParams;
}

/**
 * Server component: reads `searchParams`, fetches the full project list, and
 * runs it through the pure filter/sort helpers in lib/project-filters.ts.
 * The only client-side piece is <ProjectControls>, which just rewrites the
 * URL - this page still renders the correct, fully-filtered list with
 * JavaScript disabled, because filtering happens here on the server from
 * whatever `searchParams` the request arrived with.
 */
export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const projects = await getAllProjects();
  const availableCategories = getAvailableCategories(projects);
  const params = parseProjectSearchParams(searchParams, availableCategories);

  const filteredAndSorted = applyProjectFilters(projects, params);

  // Featured section reuses the same filtered+sorted list rather than a
  // separate always-rating-sorted view: it respects the active category
  // filter (a "design" filter shouldn't surface an unrelated featured "ai"
  // project) and the active sort mode, so the whole page behaves
  // predictably from one filter/sort pipeline instead of two.
  const featured = filteredAndSorted.filter((project) => project.isFeatured);
  const rest = filteredAndSorted.filter((project) => !project.isFeatured);

  return (
    <>
      <PageHeader
        eyebrow="Work"
        title="Projects"
        description="Filter by category, sort by rating/date/name, and switch between grid and list views."
      />
      <div className="container-page py-12">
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
              <p className="text-sm text-content-muted">
                No projects match this filter yet.
              </p>
            ) : null}
          </section>
        </div>
      </div>
    </>
  );
}
