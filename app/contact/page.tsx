import type { Metadata } from "next";

import { ContactForm } from "@/components/contact/ContactForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { LookingFor } from "@/components/ui/LookingFor";
import { buildRouteMetadata } from "@/lib/seo";
import { getFaqs, getSiteSettings } from "@/lib/queries";

const TITLE = "Contact";
const DESCRIPTION =
  "Get in touch about GenAI and ML roles, collaboration or hiring.";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildRouteMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/contact",
    siteName: settings.ownerName,
  });
}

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
      <div className="container-page divide-y divide-hairline">
        <div className="section-tight flex flex-wrap gap-4">
          <a
            href={`mailto:${settings.email}`}
            className="inline-flex min-h-[44px] items-center rounded border border-accent/40 bg-accent/10 px-5 font-mono text-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow"
          >
            {settings.email}
          </a>
          {settings.phone && (
            <a
              href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
              className="inline-flex min-h-[44px] items-center rounded border border-hairline px-5 font-mono text-sm text-content-muted transition-colors hover:border-accent/30 hover:text-content"
            >
              {settings.phone}
            </a>
          )}
          {linkedin && (
            <a
              href={linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded border border-hairline px-5 font-mono text-sm text-content-muted transition-colors hover:border-accent/30 hover:text-content"
            >
              LinkedIn
            </a>
          )}
        </div>

        <LookingFor data={settings.lookingFor} />

        <section className="section">
          <h2 className="section-heading mb-8">Send a message</h2>
          <div className="max-w-xl">
            <ContactForm />
          </div>
        </section>

        {faqs.length > 0 && (
          <section className="section">
            <h2 className="section-heading mb-8">For recruiters</h2>
            <dl className="space-y-4">
              {faqs.map((faq) => (
                <div key={faq._id} className="surface-card p-5">
                  <dt className="text-subheading">{faq.question}</dt>
                  <dd className="mt-2 max-w-prose text-body-sm text-content-muted">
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
