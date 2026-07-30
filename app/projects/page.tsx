import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/ui/PageHeader";
import { getAllProjects } from "@/lib/queries";
import { CATEGORY_LABEL } from "@/lib/types";

export const metadata: Metadata = {
  title: "Projects",
  description: "Things I have designed, built and shipped.",
};

// Phase 1 adds category filters, grid/list toggle and hover-expand cards.
export default async function ProjectsPage() {
  const projects = await getAllProjects();

  return (
    <>
      <PageHeader
        eyebrow="Work"
        title="Projects"
        description="Sorted by rating. Filters and view toggle land in Phase 1."
      />
      <div className="container-page py-12">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <li key={project._id}>
              <Link
                href={`/projects/${project.slug}`}
                className="surface-card block h-full p-5"
              >
                <p className="label-mono mb-2">
                  {CATEGORY_LABEL[project.category]}
                </p>
                <h2 className="text-base font-semibold">{project.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-content-muted">
                  {project.description}
                </p>
                <p className="mt-4 font-mono text-[11px] text-content-faint">
                  {project.techStack.slice(0, 4).join(" · ")}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
