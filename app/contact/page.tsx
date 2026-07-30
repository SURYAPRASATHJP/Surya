import type { Metadata } from "next";

import { ContactForm } from "@/components/contact/ContactForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { getFaqs, getSiteSettings } from "@/lib/queries";

const TITLE = "Contact";
const DESCRIPTION =
  "Get in touch about GenAI and ML roles, collaboration or hiring.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/contact",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default async function ContactPage() {
  const [settings, faqs] = await Promise.all([getSiteSettings(), getFaqs()]);
  const linkedin = settings.socialLinks?.find(
    (l) => l.platform === "linkedin",
  )?.url;

  return (
    <>
      <PageHeader
        eyebrow="Get in touch"
        title="Contact"
        description="Send a message directly, or reach out over email or LinkedIn."
      />
      <div className="container-page space-y-14 py-12">
        <div className="flex flex-wrap gap-4">
          <a
            href={`mailto:${settings.email}`}
            className="rounded border border-accent/40 bg-accent/10 px-5 py-2.5 font-mono text-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow"
          >
            {settings.email}
          </a>
          {settings.phone && (
            <a
              href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
              className="rounded border border-hairline px-5 py-2.5 font-mono text-sm text-content-muted transition-colors hover:border-accent/30 hover:text-content"
            >
              {settings.phone}
            </a>
          )}
          {linkedin && (
            <a
              href={linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded border border-hairline px-5 py-2.5 font-mono text-sm text-content-muted transition-colors hover:border-accent/30 hover:text-content"
            >
              LinkedIn
            </a>
          )}
        </div>

        <section className="max-w-xl">
          <h2 className="label-mono mb-4">Send a message</h2>
          <ContactForm />
        </section>

        {faqs.length > 0 && (
          <section>
            <h2 className="label-mono mb-4">For recruiters</h2>
            <dl className="space-y-4">
              {faqs.map((faq) => (
                <div key={faq._id} className="surface-card p-5">
                  <dt className="text-base font-semibold">{faq.question}</dt>
                  <dd className="mt-2 max-w-prose text-sm leading-relaxed text-content-muted">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </>
  );
}
