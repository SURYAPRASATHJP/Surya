import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EvaluationMetrics } from "@/components/projects/EvaluationMetrics";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { isGitHubProfileRoot } from "@/lib/content";
import {
  getProjectBySlug,
  getProjectSlugs,
  getSiteSettings,
} from "@/lib/queries";
import { buildCreativeWorkSchema } from "@/lib/seo";
import { CATEGORY_LABEL } from "@/lib/types";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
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
  const { slug } = await params;
  const [project, settings] = await Promise.all([
    getProjectBySlug(slug),
    getSiteSettings(),
  ]);
  if (!project) notFound();

  const hasRepoLink = Boolean(
    project.githubUrl && !isGitHubProfileRoot(project.githubUrl),
  );
  const hasLinks = Boolean(project.liveUrl || hasRepoLink);

  return (
    <>
      <JsonLd schema={buildCreativeWorkSchema(project, settings)} />

      <PageHeader
        eyebrow={CATEGORY_LABEL[project.category]}
        title={project.title}
        description={project.description}
      />

      {/*
        There is no `problem` or `approach` field yet - `description` above,
        in the header, is the only prose most projects have. Result, Links
        and "What I'd do differently" are each real fields that render only
        when populated, so a project with none of the three still ends
        cleanly on Stack instead of an empty heading or a restated
        description under a new label.
      */}
      <div className="container-page divide-y divide-hairline">
        {project.isWIP && (
          <section className="section-tight">
            <span className="rounded border border-accent-gold/40 px-1.5 py-0.5 font-mono text-micro uppercase text-accent-gold">
              WIP
            </span>
          </section>
        )}

        <EvaluationMetrics metrics={project.evaluationMetrics ?? []} />

        <section className="section">
          <h2 className="section-heading mb-8">Stack</h2>
          <ul className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <li key={tech} className="tag-pill">
                {tech}
              </li>
            ))}
          </ul>
        </section>

        {hasLinks && (
          <section className="section">
            <h2 className="section-heading mb-8">Links</h2>
            <div className="flex flex-wrap gap-4">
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
          </section>
        )}

        {project.lessonsLearned && (
          <section className="section">
            <h2 className="section-heading mb-8">
              {"What I'd do differently"}
            </h2>
            <p className="max-w-prose text-body text-content-muted">
              {project.lessonsLearned}
            </p>
          </section>
        )}
      </div>
    </>
  );
}
