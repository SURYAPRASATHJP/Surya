import type { EvaluationMetric } from "@/lib/types";

interface EvaluationMetricsProps {
  metrics: EvaluationMetric[];
}

/**
 * The result block on a case study. Gold carries it, because gold is the
 * "things he has done" accent - a number that was actually measured is the
 * only thing on this page a reader can check.
 *
 * Renders nothing on an empty array so a caller never has to guard: a project
 * without a measured result gets no heading, no empty panel, no placeholder.
 */
export function EvaluationMetrics({ metrics }: EvaluationMetricsProps) {
  if (metrics.length === 0) return null;

  return (
    <section aria-labelledby="project-result-heading" className="section">
      <p className="label-mono mb-2">Measured</p>
      <h2 id="project-result-heading" className="section-heading mb-8">
        Result
      </h2>
      {/* gap-px over a gold container background draws the dividers, so the
          rule count stays right at one column and at two. */}
      <dl className="grid gap-px overflow-hidden rounded-lg border border-accent-gold/25 bg-accent-gold/20 sm:grid-cols-2">
        {metrics.map((metric) => (
          <div key={metric.method} className="bg-base p-5 sm:p-6">
            <dt className="label-mono">{metric.method}</dt>
            <dd className="mt-3 font-mono text-display-l text-accent-gold">
              {metric.result}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
