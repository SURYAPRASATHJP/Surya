import { describe, expect, it } from "vitest";

import { portableTextToParagraphs } from "./content";
import { mockProjects } from "./mock-data";
import type { PortableTextBlock } from "./types";

/**
 * Standing project constraint (CLAUDE.md, phase2-build-plan.md §0.3): a
 * metric may only restate a number the project's own copy already states,
 * and a project still in progress has not been measured. This guards against
 * a future session inventing either.
 */
describe("mock-data no-fabrication invariant", () => {
  it("every numeric substring in a project's evaluationMetrics appears verbatim in its own copy", () => {
    for (const project of mockProjects) {
      const metrics = project.evaluationMetrics ?? [];
      if (metrics.length === 0) continue;

      const detailedParagraphs = portableTextToParagraphs(
        project.detailedDescription as PortableTextBlock[] | undefined,
      );
      const copy = [project.description, ...detailedParagraphs].join(" ");

      for (const metric of metrics) {
        const numbers = metric.result.match(/[\d.]+/g) ?? [];
        for (const number of numbers) {
          expect(
            copy.includes(number),
            `"${number}" from evaluationMetrics on "${project.slug}" is not in its description or detailedDescription: ${copy}`,
          ).toBe(true);
        }
      }
    }
  });

  it("no project marked isWIP carries evaluationMetrics", () => {
    const offenders = mockProjects.filter(
      (project) => project.isWIP && (project.evaluationMetrics?.length ?? 0) > 0,
    );

    expect(offenders.map((p) => p.slug)).toEqual([]);
  });

  it("at least one project actually exercises the populated path, so the assertions above are meaningful", () => {
    const withMetrics = mockProjects.filter(
      (project) => (project.evaluationMetrics?.length ?? 0) > 0,
    );

    expect(withMetrics.length).toBeGreaterThan(0);
  });
});
