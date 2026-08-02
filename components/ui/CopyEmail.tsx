"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The email address as a mono line plus a copy button. A recruiter reading on a
 * desktop usually wants the address on their clipboard, not a `mailto:` handing
 * them off to whatever mail client the OS decided on - so both are offered and
 * the address itself stays selectable text either way.
 */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    // Older Safari and any non-secure origin have no clipboard API; the mailto
    // link beside this button is the fallback, so failing quietly is correct.
    if (!navigator.clipboard) return;
    await navigator.clipboard.writeText(email);
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      <a
        href={`mailto:${email}`}
        className="inline-flex min-h-[24px] items-center font-mono text-body-sm text-content underline decoration-hairline underline-offset-4 transition-colors hover:decoration-accent"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex min-h-[24px] min-w-[24px] items-center rounded border border-hairline px-2 py-1 font-mono text-micro uppercase text-content-muted transition-colors hover:border-accent/40 hover:text-accent"
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </span>
  );
}
