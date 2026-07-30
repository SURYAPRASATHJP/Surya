import Link from "next/link";

import { getSiteSettings } from "@/lib/queries";

import { NavLinks } from "./NavLinks";

// /studio and /admin are deliberately absent - never linked publicly.
export const NAV_ITEMS = [
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Resume" },
  { href: "/chat", label: "Chat" },
  { href: "/contact", label: "Contact" },
] as const;

export async function Header() {
  const settings = await getSiteSettings();

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-base/80 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Link
          href="/"
          className="inline-flex min-h-[24px] items-center font-mono text-sm font-semibold tracking-tight text-content transition-colors hover:text-accent"
        >
          <span className="text-accent">/</span>
          {settings.ownerName.split(" ")[0].toLowerCase()}
        </Link>
        <NavLinks items={NAV_ITEMS} />
      </div>
    </header>
  );
}
