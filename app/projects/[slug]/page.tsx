import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  getProjectBySlug,
  getProjectSlugs,
  getSiteSettings,
} from "@/lib/queries";
import { buildCreativeWorkSchema } from "@/lib/seo";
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

  const url = `/projects/${project.slug}`;
  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: url },
    openGraph: {
      title: project.title,
      description: project.description,
      url,
      type: "article",
      publishedTime: project.publishedAt,
      tags: project.techStack,
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description,
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const [project, settings] = await Promise.all([
    getProjectBySlug(params.slug),
    getSiteSettings(),
  ]);
  if (!project) notFound();

  return (
    <>
      <JsonLd schema={buildCreativeWorkSchema(project, settings)} />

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
