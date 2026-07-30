import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/ui/PageHeader";
import { getProjectBySlug, getProjectSlugs } from "@/lib/queries";
import { CATEGORY_LABEL } from "@/lib/types";

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProjectBySlug(params.slug);
  if (!project) return { title: "Project not found" };
  return { title: project.title, description: project.description };
}

export default async function ProjectDetailPage({ params }: Props) {
  const project = await getProjectBySlug(params.slug);
  if (!project) notFound();

  return (
    <>
      <PageHeader
        eyebrow={CATEGORY_LABEL[project.category]}
        title={project.title}
        description={project.description}
      />
      <div className="container-page py-12">
        <dl className="grid gap-6 sm:grid-cols-2">
          <div>
            <dt className="label-mono mb-2">Tech stack</dt>
            <dd className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded border border-hairline px-2 py-1 font-mono text-xs text-content-muted"
                >
                  {tech}
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt className="label-mono mb-2">Links</dt>
            <dd className="flex flex-wrap gap-4">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm text-accent hover:underline"
                >
                  Live demo
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm text-accent hover:underline"
                >
                  GitHub
                </a>
              )}
              {!project.liveUrl && !project.githubUrl && (
                <span className="font-mono text-sm text-content-faint">
                  None yet
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </>
  );
}
