import type { Metadata } from "next";
import Link from "next/link";

import HeroCanvas from "@/components/hero/HeroCanvas";
import { JsonLd } from "@/components/seo/JsonLd";
import { getFeaturedProjects, getSiteSettings } from "@/lib/queries";
import { buildPersonSchema, buildWebSiteSchema } from "@/lib/seo";
import { AVAILABILITY_LABEL } from "@/lib/types";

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

// All copy here comes from siteSettings, never from JSX strings. The hero
// section has a subtle Three.js particle accent behind the copy - see
// components/hero/. It is decoration only: aria-hidden, pointer-events:none,
// and it bails out entirely under prefers-reduced-motion.
export default async function HomePage() {
  const [settings, featured] = await Promise.all([
    getSiteSettings(),
    getFeaturedProjects(),
  ]);

  return (
    <div className="animate-fade-up">
      <JsonLd schema={buildPersonSchema(settings)} />
      <JsonLd schema={buildWebSiteSchema(settings)} />

      <section className="relative border-b border-hairline">
        <HeroCanvas />
        <div className="container-page py-20 sm:py-28">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <p className="label-mono inline-flex items-center gap-2 rounded-full border border-hairline px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-glow" />
              {AVAILABILITY_LABEL[settings.availabilityStatus]}
            </p>
            {settings.location && (
              <p className="label-mono">{settings.location}</p>
            )}
          </div>

          <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-tight sm:text-6xl">
            {settings.ownerName}
          </h1>
          {settings.ownerRole && (
            <p className="mt-3 font-mono text-sm text-accent sm:text-base">
              {settings.ownerRole}
            </p>
          )}
          <p className="mt-5 max-w-prose text-lg text-content-muted">
            {settings.ownerOneLiner}
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/projects"
              className="rounded border border-accent/40 bg-accent/10 px-5 py-2.5 font-mono text-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow"
            >
              View my work
            </Link>
            <Link
              href="/chat"
              className="rounded border border-hairline px-5 py-2.5 font-mono text-sm text-content-muted transition-colors hover:border-accent/30 hover:text-content"
            >
              Chat with my AI
            </Link>
            <Link
              href="/resume"
              className="rounded border border-hairline px-5 py-2.5 font-mono text-sm text-content-muted transition-colors hover:border-accent/30 hover:text-content"
            >
              Resume
            </Link>
          </div>
        </div>
      </section>

      {settings.currentlyWorkingOn && (
        <section className="border-b border-hairline">
          <div className="container-page py-10">
            <p className="label-mono mb-2">Currently working on</p>
            <p className="max-w-prose text-content-muted">
              {settings.currentlyWorkingOn}
            </p>
          </div>
        </section>
      )}

      <section className="container-page py-14">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold">Featured work</h2>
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
                  <h3 className="text-base font-semibold">{project.title}</h3>
                  {project.isWIP && (
                    <span className="rounded border border-accent-gold/40 px-1.5 py-0.5 font-mono text-[10px] uppercase text-accent-gold">
                      WIP
                    </span>
                  )}
                </div>
                <p className="text-sm leading-relaxed text-content-muted">
                  {project.description}
                </p>
                <p className="mt-4 font-mono text-[11px] text-content-faint">
                  {project.techStack.slice(0, 4).join(" · ")}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
