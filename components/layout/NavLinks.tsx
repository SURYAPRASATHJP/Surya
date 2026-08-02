"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface NavItem {
  href: string;
  label: string;
}

export function NavLinks({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // "/" needs its own check - startsWith(`//`) would never match, but more
  // importantly a prefix match on the root would mark every route active.
  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <nav className="hidden items-center gap-1 md:flex">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded px-3 py-1.5 font-mono text-sm transition-colors ${
              isActive(item.href)
                ? "text-accent"
                : "text-content-muted hover:text-content"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <button
        type="button"
        aria-expanded={open}
        aria-label="Toggle navigation"
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-hairline font-mono text-xs text-content-muted transition-colors hover:text-content md:hidden"
      >
        {open ? "close" : "menu"}
      </button>

      {open && (
        <nav className="absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-hairline bg-base px-5 pb-4 md:hidden">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`block py-2.5 font-mono text-sm ${
                isActive(item.href) ? "text-accent" : "text-content-muted"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
