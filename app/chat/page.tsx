import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/PageHeader";
import { PhasePlaceholder } from "@/components/ui/PhasePlaceholder";

export const metadata: Metadata = {
  title: "Chat",
  description: "Ask my AI about my work, experience and background.",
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
