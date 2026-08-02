import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ContributionGrid } from "./ContributionGrid";
import type { GitHubActivity } from "@/lib/types";

afterEach(cleanup);

function calendar(
  counts: number[],
  from = new Date("2026-07-01T00:00:00Z"),
): GitHubActivity {
  const days = counts.map((count, i) => {
    const date = new Date(from);
    date.setUTCDate(date.getUTCDate() + i);
    return {
      date: date.toISOString().slice(0, 10),
      count,
      level: Math.min(count, 4) as 0 | 1 | 2 | 3 | 4,
    };
  });

  return {
    mode: "calendar",
    days,
    totalContributions: counts.reduce((sum, n) => sum + n, 0),
    fetchedAt: "2026-07-31T00:00:00Z",
  };
}

function cells(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll('[role="img"] > div'));
}

describe("ContributionGrid in calendar mode", () => {
  it("draws exactly one column per day supplied", () => {
    const { container } = render(
      <ContributionGrid activity={calendar(Array.from({ length: 30 }, (_, i) => i % 4))} />,
    );

    expect(cells(container)).toHaveLength(30);
  });

  it("ramps colour through accent tiers, never a literal or the gold proof token", () => {
    const { container } = render(<ContributionGrid activity={calendar([1, 4, 9])} />);
    const tones = cells(container).map((cell) => cell.className);

    expect(tones[0]).toContain("bg-accent/70");
    expect(tones[1]).toContain("bg-accent/85");
    expect(tones[2]).toMatch(/bg-accent(?![\w/-])/);
    expect(tones.join(" ")).not.toContain("accent-gold");
  });

  it("labels every day with its date and count, in text as well as colour", () => {
    const { container, getByText } = render(<ContributionGrid activity={calendar([0, 1, 7])} />);

    expect(cells(container).map((cell) => cell.getAttribute("title"))).toEqual([
      "Jul 1 - 0 contributions",
      "Jul 2 - 1 contribution",
      "Jul 3 - 7 contributions",
    ]);
    // role="img" hides the bars from assistive tech, so the sr-only list is
    // the only reading of the graph a screen reader gets.
    expect(getByText("Jul 2 - 1 contribution").tagName).toBe("LI");
    expect(container.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe(
      "8 GitHub contributions in the last 3 days; most active Jul 3 with 7",
    );
  });

  it("renders the label and total only when a label is asked for", () => {
    const { queryByText, rerender, getByText } = render(
      <ContributionGrid activity={calendar([2, 3])} />,
    );
    expect(queryByText("Last 30 days")).toBeNull();

    rerender(<ContributionGrid activity={calendar([2, 3])} label="Last 30 days" />);
    expect(getByText("Last 30 days").tagName).toBe("H2");
    expect(getByText("5")).toBeTruthy();
  });
});

describe("the zero-contribution day", () => {
  it("keeps a token-backed track rather than a raw literal", () => {
    const { container } = render(<ContributionGrid activity={calendar([0, 4])} />);
    const [zero] = cells(container);

    expect(zero.className).toContain("bg-line-strong");
    expect(zero.className).not.toMatch(/bg-(?:white|black)/);
  });

  it("stays shorter than a single-contribution day even when the peak is high", () => {
    // Scaled alone, one contribution against a 40-contribution peak rounds to
    // the zero track's own height and colour becomes the only difference.
    const { container } = render(<ContributionGrid activity={calendar([0, 1, 40])} />);
    const heights = cells(container).map((cell) => Number.parseInt(cell.style.height, 10));

    expect(heights[0]).toBe(3);
    expect(heights[1]).toBeGreaterThanOrEqual(8);
    expect(heights[2]).toBe(64);
  });
});

describe("without a contribution calendar", () => {
  it("renders nothing in events mode - the feed has no daily granularity to draw", () => {
    const activity: GitHubActivity = {
      mode: "events",
      events: [
        {
          id: "1",
          kind: "push",
          repo: "SURYAPRASATHJP/rag-pipeline",
          repoUrl: "https://github.com/SURYAPRASATHJP/rag-pipeline",
          createdAt: "2026-07-30T00:00:00Z",
          summary: "Pushed 3 commits",
        },
      ],
      windowDays: 90,
      fetchedAt: "2026-07-30T00:00:00Z",
    };

    const { container } = render(<ContributionGrid activity={activity} label="Last 30 days" />);

    expect(container.innerHTML).toBe("");
  });

  it("renders nothing when GITHUB_TOKEN is unset, label and all", () => {
    const activity: GitHubActivity = {
      mode: "unavailable",
      reason: "not-configured",
      fetchedAt: "2026-07-30T00:00:00Z",
    };

    const { container } = render(<ContributionGrid activity={activity} label="Last 30 days" />);

    expect(container.innerHTML).toBe("");
  });

  it("renders nothing for a calendar that came back empty", () => {
    const { container } = render(<ContributionGrid activity={calendar([])} />);

    expect(container.innerHTML).toBe("");
  });
});
