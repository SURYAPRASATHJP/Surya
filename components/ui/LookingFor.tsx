import type { LookingFor as LookingForData } from "@/lib/types";

/**
 * The four facts a recruiter disqualifies on before they read anything else.
 * Reads straight off `settings.lookingFor` - nothing here is inferred, and a
 * wrong work-authorization claim costs more than an absent one. Undefined
 * means the owner hasn't supplied the wording yet, and the whole block
 * returns null rather than rendering an empty shell.
 */
export function LookingFor({ data }: { data?: LookingForData }) {
  if (!data) return null;

  const facts = [
    { label: "Role", value: data.role },
    { label: "Location", value: data.location },
    { label: "Start date", value: data.startDate },
    { label: "Work authorization", value: data.workAuthorization },
  ].filter((fact): fact is { label: string; value: string } =>
    Boolean(fact.value?.trim()),
  );

  if (facts.length === 0) return null;

  return (
    <section className="section">
      <h2 className="section-heading mb-8">What I&apos;m looking for</h2>
      <dl className="max-w-2xl divide-y divide-hairline border-y border-hairline">
        {facts.map((fact) => (
          <div
            key={fact.label}
            className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6"
          >
            <dt className="label-mono sm:w-48 sm:shrink-0">{fact.label}</dt>
            <dd className="text-body text-content">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
