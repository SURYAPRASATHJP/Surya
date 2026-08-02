import type { Metadata } from "next";
import Link from "next/link";

import HeroCanvas from "@/components/hero/HeroCanvas";
import { PageHeader } from "@/components/ui/PageHeader";
import { getSiteSettings } from "@/lib/queries";
import { buildRouteMetadata } from "@/lib/seo";

const TITLE = "Ask about my work";
const DESCRIPTION =
  "A chatbot that will answer questions from the resume, projects and " +
  "posts on this site. Not live yet.";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildRouteMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/chat",
    siteName: settings.ownerName,
  });
}

export default function ChatPage() {
  return (
    <>
      <PageHeader
        eyebrow="RAG chatbot"
        title={TITLE}
        description="A chatbot that will answer from the resume, projects and posts on this site - not live yet."
      />

      {/* The particle field needs a positioned, sized parent: it mounts itself
          absolutely at inset-0. `isolate` keeps its -z-10 scoped to this
          section rather than racing the page background. */}
      <section className="section relative isolate overflow-hidden">
        <HeroCanvas />
        <div className="container-page">
          <div className="empty-panel max-w-prose">
            <h2 className="text-subheading text-content-muted">
              Not answering questions yet.
            </h2>
            <p className="mt-3 text-body-sm text-content-faint">
              The same material this will draw from - resume, projects and
              posts - is already on the site.
            </p>
            <Link
              href="/projects"
              className="mt-6 inline-flex min-h-[44px] items-center rounded border border-accent/40 bg-accent/10 px-5 font-mono text-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow"
            >
              Browse the projects →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
