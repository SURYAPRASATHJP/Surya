"use client";

import { useEffect, useLayoutEffect, useState } from "react";

// React warns if useLayoutEffect fires during SSR ("does nothing on the
// server"). Next server-renders this component once before hydration, so on
// the server this falls back to the no-op-during-render useEffect; in the
// browser it keeps the synchronous, pre-paint timing so the icon/label swap
// from the SSR guess to the real theme happens before anything is painted.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type Theme = "dark" | "light";

// Re-derives the same resolution the inline script in app/layout.tsx already
// ran against <html>. By the time this mounts the attribute is authoritative,
// so this only ever reads it back - it never makes the initial decision.
function readResolvedTheme(): Theme {
  const attr = document.documentElement.dataset.theme;
  if (attr === "light" || attr === "dark") return attr;
  return matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

/**
 * With JS disabled this button still renders (Next SSRs client components),
 * but its onClick can never fire, which would leave a control that looks
 * live but does nothing. The <noscript> below removes it from the page
 * entirely in that case - the OS preference still drives the theme through
 * the CSS fallback in globals.css, it just isn't user-switchable without JS.
 */
export function ThemeToggle() {
  // "dark" matches :root's own default, so this guess is never further off
  // than the light/dark boundary itself, and it's corrected before paint.
  const [theme, setTheme] = useState<Theme>("dark");

  useIsomorphicLayoutEffect(() => {
    setTheme(readResolvedTheme());
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private browsing / storage disabled - the theme still applies for
      // this page view, it just won't persist to the next one.
    }
  }

  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <>
      <button
        type="button"
        id="theme-toggle"
        onClick={toggle}
        aria-label={label}
        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-hairline text-content-muted transition-colors hover:border-accent/40 hover:text-accent"
      >
        {theme === "dark" ? <MoonIcon /> : <SunIcon />}
      </button>
      <noscript>
        <style>{"#theme-toggle{display:none}"}</style>
      </noscript>
    </>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M17.3 12.6a7.5 7.5 0 0 1-9.9-9.9.6.6 0 0 0-.8-.7 8.7 8.7 0 1 0 11.4 11.4.6.6 0 0 0-.7-.8Z" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.5 4.5l1.4 1.4M14.1 14.1l1.4 1.4M4.5 15.5l1.4-1.4M14.1 5.9l1.4-1.4" />
    </svg>
  );
}
