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

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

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
        className="rounded border border-hairline p-2 font-mono text-xs text-content-muted transition-colors hover:text-content md:hidden"
      >
        {open ? "close" : "menu"}
      </button>

      {open && (
        <nav className="absolute inset-x-0 top-16 border-b border-hairline bg-base px-5 pb-4 md:hidden">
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
