import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/ui/PageHeader";
import { buildRouteMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/queries";

const TITLE = "Resume";
const DESCRIPTION = "Download my resume as a PDF.";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildRouteMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/resume",
    siteName: settings.ownerName,
  });
}

export default async function ResumePage() {
  const settings = await getSiteSettings();

  return (
    <>
      <PageHeader eyebrow="Document" title="Resume" />
      <div className="container-page section">
        {settings.resumeUrl ? (
          <div className="max-w-prose">
            <a
              href={settings.resumeUrl}
              download
              className="inline-flex min-h-[44px] items-center rounded border border-accent/40 bg-accent/10 px-5 font-mono text-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow"
            >
              Download PDF
            </a>
            <p className="mt-4 text-body-sm text-content-muted">
              The same background - timeline, capabilities and toolbox - is on
              the{" "}
              <Link
                href="/about"
                className="underline underline-offset-4 hover:text-content"
              >
                about page
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="empty-panel max-w-prose">
            <h2 className="text-subheading text-content-muted">
              No PDF posted yet.
            </h2>
            <p className="mt-3 text-body-sm text-content-faint">
              The full background - timeline, capabilities and toolbox - is on
              the{" "}
              <Link
                href="/about"
                className="text-content-muted underline underline-offset-4 hover:text-content"
              >
                about page
              </Link>
              . Reach out directly for a copy.
            </p>
            <a
              href={`mailto:${settings.email}?subject=Resume request`}
              className="mt-6 inline-flex min-h-[44px] items-center rounded border border-accent/40 bg-accent/10 px-5 font-mono text-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow"
            >
              Email for a copy
            </a>
          </div>
        )}
      </div>
    </>
  );
}
