import type { Metadata } from "next";
import Link from "next/link";

import { GitHubActivitySection } from "@/components/github/GitHubActivity";
import { Hero } from "@/components/hero/Hero";
import { ProofLine } from "@/components/home/ProofLine";
import { JsonLd } from "@/components/seo/JsonLd";
import { LookingFor } from "@/components/ui/LookingFor";
import { getGitHubActivity, getGitHubRepos } from "@/lib/github";
import { getFeaturedProjects, getSiteSettings } from "@/lib/queries";
import { buildPersonSchema, buildWebSiteSchema } from "@/lib/seo";

// There is deliberately no `export const revalidate` here. Next only reads a
// literal from that export, and the GitHub fetches in lib/github.ts already
// carry `next: { revalidate: 300 }`, which is what sets this route's ISR
// period - the build output reports 5m for `/`. Repeating 300 here would give
// the same policy two homes that could drift apart.

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = `${settings.ownerName} - ${settings.ownerRole ?? "Portfolio"}`;
  const description = settings.seoDescription ?? settings.ownerOneLiner;

  return {
    // The root layout already sets this title; declaring `absolute` stops the
    // "%s - Name" template from doubling the name on the home page.
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description,
      url: "/",
      siteName: settings.ownerName,
      type: "website",
      locale: "en_US",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

// All copy here comes from siteSettings, never from JSX strings. The Three.js
// particle accent that used to sit behind this hero now lives on /chat - the
// portrait wants the same region, and a face earns more trust than particles.
export default async function HomePage() {
  const [settings, featured, activity, repoFeed] = await Promise.all([
    getSiteSettings(),
    getFeaturedProjects(),
    getGitHubActivity(),
    getGitHubRepos(),
  ]);

  return (
    <div>
      <JsonLd schema={buildPersonSchema(settings)} />
      <JsonLd schema={buildWebSiteSchema(settings)} />

      <Hero settings={settings} />
      <ProofLine points={settings.proofPoints} />

      {settings.currentlyWorkingOn && (
        <section className="section-tight border-b border-hairline">
          <div className="container-page">
            <p className="label-mono mb-2">Currently working on</p>
            <p className="max-w-prose text-body text-content-muted">
              {settings.currentlyWorkingOn}
            </p>
          </div>
        </section>
      )}

      <GitHubActivitySection activity={activity} repos={repoFeed.repos} />

      <section className="container-page section">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 className="section-heading">Featured work</h2>
          <Link
            href="/projects"
            className="inline-flex min-h-[24px] items-center font-mono text-xs text-content-muted transition-colors hover:text-accent"
          >
            All projects →
          </Link>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((project) => (
            <li key={project._id}>
              <Link
                href={`/projects/${project.slug}`}
                className="surface-card block h-full p-5"
              >
                <div className="mb-2 flex items-center gap-2">
                  <h3 className="text-subheading">{project.title}</h3>
                  {project.isWIP && (
                    <span className="rounded border border-accent-gold/40 px-1.5 py-0.5 font-mono text-micro uppercase text-accent-gold">
                      WIP
                    </span>
                  )}
                </div>
                <p className="text-body-sm leading-relaxed text-content-muted">
                  {project.description}
                </p>
                <p className="mt-4 font-mono text-micro text-content-faint">
                  {project.techStack.slice(0, 4).join(" · ")}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="container-page">
        <LookingFor data={settings.lookingFor} />
      </div>
    </div>
  );
}
