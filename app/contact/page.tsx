import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/PageHeader";
import { PhasePlaceholder } from "@/components/ui/PhasePlaceholder";
import { getSiteSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch about work, collaboration or hiring.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const linkedin = settings.socialLinks?.find(
    (l) => l.platform === "linkedin",
  )?.url;

  return (
    <>
      <PageHeader
        eyebrow="Get in touch"
        title="Contact"
        description="The form lands in Phase 1. Email works today."
      />
      <div className="container-page py-12">
        <div className="flex flex-wrap gap-4">
          <a
            href={`mailto:${settings.email}`}
            className="rounded border border-accent/40 bg-accent/10 px-5 py-2.5 font-mono text-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow"
          >
            {settings.email}
          </a>
          {linkedin && (
            <a
              href={linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-hairline px-5 py-2.5 font-mono text-sm text-content-muted transition-colors hover:border-accent/30 hover:text-content"
            >
              LinkedIn
            </a>
          )}
        </div>
      </div>
      <PhasePlaceholder phase="Phase 1 — contact form" />
    </>
  );
}
