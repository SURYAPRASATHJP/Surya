import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/PageHeader";
import { getSiteSettings } from "@/lib/queries";
import { buildRouteMetadata } from "@/lib/seo";
import { PhasePlaceholder } from "@/components/ui/PhasePlaceholder";

const TITLE = "Chat";
const DESCRIPTION =
  "Ask my AI about my work, experience and background. Answers come only " +
  "from my resume, bio, projects and posts.";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildRouteMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/chat",
    siteName: settings.ownerName,
  });
}

export default function ChatPage() {
  return (
    <>
      <PageHeader
        eyebrow="RAG chatbot"
        title="Chat with my AI"
        description="Answers come only from my resume, bio, projects and posts."
      />
      <PhasePlaceholder phase="Phase 3 — RAG chatbot" />
    </>
  );
}
