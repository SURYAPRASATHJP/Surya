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
  );
}
