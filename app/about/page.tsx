import type { Metadata } from "next";

import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatTimelineRange, portableTextToParagraphs } from "@/lib/content";
import {
  getCapabilities,
  getCertifications,
  getSiteSettings,
  getSkillGroups,
  getSkills,
  getTestimonials,
  getTimeline,
} from "@/lib/queries";
import { buildPersonSchema } from "@/lib/seo";
import { TIMELINE_TYPE_LABEL } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = "About";
  const description =
    `${settings.ownerName} - background, capabilities, skills and career ` +
    `timeline. ${settings.ownerOneLiner}`;

  return {
    title,
    description,
    alternates: { canonical: "/about" },
    openGraph: {
      title: `${title} - ${settings.ownerName}`,
      description,
      url: "/about",
      siteName: settings.ownerName,
      type: "profile",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} - ${settings.ownerName}`,
      description,
    },
  };
}

export default async function AboutPage() {
  const [
    settings,
    capabilities,
    skillGroups,
    skills,
    certifications,
    timeline,
    testimonials,
  ] = await Promise.all([
    getSiteSettings(),
    getCapabilities(),
    getSkillGroups(),
    getSkills(),
    getCertifications(),
    getTimeline(),
    getTestimonials(),
  ]);

  const bio = portableTextToParagraphs(settings.bio);

  return (
    <>
      <JsonLd schema={buildPersonSchema(settings)} />

      <PageHeader
        eyebrow="Background"
        title="About"
        description={settings.ownerOneLiner}
      />

      <div className="container-page space-y-14 py-12">
        {bio.length > 0 && (
          <section>
            <h2 className="label-mono mb-4">Bio</h2>
            <div className="max-w-prose space-y-4">
              {bio.map((paragraph) => (
                <p
                  key={paragraph}
                  className="leading-relaxed text-content-muted"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="label-mono mb-4">Capabilities</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((capability) => (
              <li key={capability._id} className="surface-card p-5">
                <p className="num-mono">{capability.num}</p>
                <h3 className="mt-3 text-base font-semibold">
                  {capability.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-content-muted">
                  {capability.description}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="label-mono mb-4">Toolbox</h2>
          <ul className="space-y-4">
            {skillGroups.map((group) => (
              <li key={group._id} className="surface-card p-5">
                <div className="flex items-baseline gap-3">
                  <span className="num-mono">{group.num}</span>
                  <h3 className="text-base font-semibold">{group.title}</h3>
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li key={item} className="tag-pill">
                      {item}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="label-mono mb-4">Timeline</h2>
          <ol className="space-y-6 border-l border-hairline pl-6">
            {timeline.map((entry) => (
              <li key={entry._id} className="relative">
                <span className="absolute -left-[1.6875rem] top-2 h-1.5 w-1.5 rounded-full bg-accent" />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {/* Undated milestones ("Now", "Next") fall back to yearLabel. */}
                  <p className="font-mono text-xs text-content-faint">
                    {formatTimelineRange(entry) ?? entry.yearLabel ?? "—"}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-content-faint">
                    {TIMELINE_TYPE_LABEL[entry.type]}
                  </p>
                </div>
                <h3 className="mt-1 text-base font-semibold">{entry.title}</h3>
                {entry.organization && (
                  <p className="text-sm text-content-muted">
                    {entry.organization}
                  </p>
                )}
                {entry.description && (
                  <ul className="mt-2 max-w-prose space-y-1">
                    {entry.description.split("\n").map((line) => (
                      <li
                        key={line}
                        className="text-sm leading-relaxed text-content-muted"
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>

        {/* Legacy flat skill list. Superseded by the Toolbox above; kept so the
            existing `skill` documents still render until they are migrated. */}
        {skills.length > 0 && (
          <section>
            <h2 className="label-mono mb-4">Skills</h2>
            <ul className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <li key={skill._id} className="tag-pill">
                  {skill.name}
                </li>
              ))}
            </ul>
          </section>
        )}

        {certifications.length > 0 && (
          <section>
            <h2 className="label-mono mb-4">Certifications</h2>
            <ul className="space-y-2">
              {certifications.map((cert) => (
                <li key={cert._id} className="text-sm text-content-muted">
                  <span className="text-content">{cert.name}</span> —{" "}
                  {cert.issuer}
                </li>
              ))}
            </ul>
          </section>
        )}

        {testimonials.length > 0 && (
          <section>
            <h2 className="label-mono mb-4">Testimonials</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {testimonials.map((t) => (
                <li key={t._id} className="surface-card p-5">
                  <blockquote className="text-sm leading-relaxed text-content-muted">
                    “{t.quote}”
                  </blockquote>
                  <p className="mt-3 font-mono text-xs text-content-faint">
                    {t.personName}
                    {t.personRole ? ` · ${t.personRole}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
