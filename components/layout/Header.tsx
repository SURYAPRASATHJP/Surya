import Link from "next/link";

import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";

// /studio and /admin are deliberately absent - never linked publicly.
// /chat is absent too until the RAG chatbot ships in Phase 3: linking a route
// that tells visitors it isn't built yet costs more trust than it earns.
// Home sits alongside the rest rather than being implied by the logo, now
// that the logo is a mark (SPJ) rather than a text wordmark.
export const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Resume" },
  { href: "/contact", label: "Contact" },
] as const;

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-base/80 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Link
          href="/"
          aria-label="Home"
          className="inline-flex min-h-[24px] items-center text-content transition-colors hover:text-accent"
        >
          <Logo className="h-6 w-auto" />
        </Link>
        <div className="flex items-center gap-2">
          <NavLinks items={NAV_ITEMS} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
