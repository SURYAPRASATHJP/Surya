import Link from "next/link";

import { CopyEmail } from "@/components/ui/CopyEmail";
import { getSiteSettings } from "@/lib/queries";

const PLATFORM_LABEL: Record<string, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  twitter: "X",
  medium: "Medium",
  substack: "Substack",
  other: "Link",
};

export async function Footer() {
  const settings = await getSiteSettings();

  return (
    <>
      {/* The permanent conversion action. It lives here, once, on every route,
          so the hero and each page body don't have to keep re-asking. First use
          of `elevated` in the codebase. */}
      <section className="border-y border-hairline bg-elevated/40 py-10">
        <div className="container-page flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-subheading text-content">
            Looking for a GenAI/ML engineer?
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <CopyEmail email={settings.email} />
            <Link
              href="/resume"
              className="inline-flex min-h-[44px] items-center rounded border border-accent/40 bg-accent/10 px-5 font-mono text-body-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow"
            >
              Résumé (PDF)
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-hairline">
        <div className="container-page flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-xs text-content-faint">
            &copy; {new Date().getFullYear()} {settings.ownerName}
          </p>
          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            {settings.socialLinks?.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[24px] items-center font-mono text-xs text-content-muted transition-colors hover:text-accent"
              >
                {PLATFORM_LABEL[link.platform] ?? link.platform}
              </a>
            ))}
            <a
              href={`mailto:${settings.email}`}
              className="inline-flex min-h-[24px] items-center font-mono text-xs text-content-muted transition-colors hover:text-accent"
            >
              Email
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
