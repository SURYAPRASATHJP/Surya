import type { ProofPoint } from "@/lib/types";

/**
 * Sits on the hero's bottom border rather than getting its own section - it's
 * a footnote to the claim above it, not a new topic. Gold because every value
 * here is something already shipped (a count, a score, an award, a degree),
 * never a projection.
 */
export function ProofLine({ points }: { points: ProofPoint[] }) {
  if (points.length === 0) return null;

  return (
    <div className="border-b border-hairline">
      <div className="container-page">
        <dl className="grid grid-cols-2 divide-x divide-y divide-hairline sm:grid-cols-4 sm:divide-y-0">
          {points.map((point) => (
            <div key={point.label} className="px-4 py-5 first:pl-0 sm:py-6">
              <dt className="label-mono mb-1.5">{point.label}</dt>
              <dd className="font-mono text-heading text-accent-gold">
                {point.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
