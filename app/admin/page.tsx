import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/PageHeader";
import { PhasePlaceholder } from "@/components/ui/PhasePlaceholder";

// Never linked from the public site. Blocked in robots.txt.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <>
      <PageHeader eyebrow="Private" title="Admin dashboard" />
      <PhasePlaceholder phase="Phase 3 - admin dashboard + auth middleware" />
    </>
  );
}
