import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/PageHeader";
import { PhasePlaceholder } from "@/components/ui/PhasePlaceholder";

const TITLE = "Chat";
const DESCRIPTION =
  "Ask my AI about my work, experience and background. Answers come only " +
  "from my resume, bio, projects and posts.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/chat" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/chat",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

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
