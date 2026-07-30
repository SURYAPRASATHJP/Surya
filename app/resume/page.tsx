import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/PageHeader";
import { getSiteSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Resume",
  description: "Download my resume as a PDF.",
};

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
