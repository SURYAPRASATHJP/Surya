import type { Metadata } from "next";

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
      <div className="container-page py-12">
        {settings.resumeUrl ? (
          <a
            href={settings.resumeUrl}
            download
            className="inline-block rounded border border-accent/40 bg-accent/10 px-5 py-2.5 font-mono text-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow"
          >
            Download PDF
          </a>
        ) : (
          <p className="font-mono text-sm text-content-faint">
            Upload a resume in Sanity Studio to enable the download.
          </p>
        )}
      </div>
    </>
  );
}
