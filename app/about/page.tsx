import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/PageHeader";
import {
  getCertifications,
  getSiteSettings,
  getSkills,
  getTestimonials,
  getTimeline,
} from "@/lib/queries";

export const metadata: Metadata = {
  title: "About",
  description: "Background, skills, certifications and career timeline.",
};

export default async function AboutPage() {
  const [settings, skills, certifications, timeline, testimonials] =
    await Promise.all([
      getSiteSettings(),
      getSkills(),
      getCertifications(),
      getTimeline(),
      getTestimonials(),
    ]);

  return (
    <>
      <PageHeader
        eyebrow="Background"
        title="About"
        description={settings.ownerOneLiner}
      />

      <div className="container-page space-y-14 py-12">
        <section>
          <h2 className="label-mono mb-4">Skills</h2>
          <ul className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li
                key={skill._id}
                className="rounded border border-hairline px-2.5 py-1 font-mono text-xs text-content-muted"
              >
                {skill.name}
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
                <p className="font-mono text-xs text-content-faint">
                  {entry.startDate.slice(0, 7)} –{" "}
                  {entry.endDate ? entry.endDate.slice(0, 7) : "present"}
                </p>
                <h3 className="mt-1 text-base font-semibold">{entry.title}</h3>
                {entry.organization && (
                  <p className="text-sm text-content-muted">
                    {entry.organization}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="label-mono mb-4">Certifications</h2>
          <ul className="space-y-2">
            {certifications.map((cert) => (
              <li key={cert._id} className="text-sm text-content-muted">
                <span className="text-content">{cert.name}</span> — {cert.issuer}
              </li>
            ))}
          </ul>
        </section>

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
