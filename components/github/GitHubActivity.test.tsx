import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { GitHubActivitySection } from "./GitHubActivity";
import type { GitHubActivity, GitHubRepo } from "@/lib/types";

afterEach(cleanup);

function repo(overrides: Partial<GitHubRepo> = {}): GitHubRepo {
  return {
    id: 1,
    name: "rag-pipeline",
    fullName: "SURYAPRASATHJP/rag-pipeline",
    description: null,
    url: "https://github.com/SURYAPRASATHJP/rag-pipeline",
    homepage: null,
    language: "Python",
    topics: [],
    pushedAt: "2026-07-01T00:00:00Z",
    isFork: false,
    isArchived: false,
    ...overrides,
  };
}

describe("GitHubActivitySection in calendar mode", () => {
  it("draws exactly one column per day supplied", () => {
    const days = Array.from({ length: 30 }, (_, i) => ({
      date: `2026-07-${String(i + 1).padStart(2, "0")}`,
      count: i % 3,
      level: (i % 3) as 0 | 1 | 2,
    }));
    const activity: GitHubActivity = {
      mode: "calendar",
      days,
      totalContributions: days.reduce((sum, d) => sum + d.count, 0),
      fetchedAt: "2026-07-30T00:00:00Z",
    };

    const { container } = render(<GitHubActivitySection activity={activity} repos={[repo()]} />);

    const strip = container.querySelector('[role="img"]');
    expect(strip?.children.length).toBe(30);
  });

  it("gives a zero-contribution day a token-backed track, not a raw literal", () => {
    // The empty track was `bg-white/[0.06]`, which is invisible on white and
    // erased the baseline the bars are read against. It is data-bearing: a
    // gap in the strip must never read as missing data.
    const activity: GitHubActivity = {
      mode: "calendar",
      days: [
        { date: "2026-07-29", count: 0, level: 0 },
        { date: "2026-07-30", count: 4, level: 2 },
      ],
      totalContributions: 4,
      fetchedAt: "2026-07-30T00:00:00Z",
    };

    const { container } = render(<GitHubActivitySection activity={activity} repos={[]} />);

    const [zeroCell] = Array.from(container.querySelectorAll('[role="img"] > div'));
    expect(zeroCell.className).toContain("bg-line-strong");
    expect(zeroCell.className).not.toMatch(/bg-(?:white|black)/);
  });

  it("still shows recently-pushed repo rows alongside the calendar", () => {
    const activity: GitHubActivity = {
      mode: "calendar",
      days: [{ date: "2026-07-30", count: 1, level: 1 }],
      totalContributions: 1,
      fetchedAt: "2026-07-30T00:00:00Z",
    };

    const { getByText } = render(
      <GitHubActivitySection activity={activity} repos={[repo({ name: "rag-pipeline" })]} />,
    );

    expect(getByText("rag-pipeline")).toBeTruthy();
  });
});

describe("GitHubActivitySection in events mode (no token)", () => {
  it("never draws the 30-column strip - events carry no daily granularity", () => {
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

    const { container, getByText } = render(
      <GitHubActivitySection activity={activity} repos={[]} />,
    );

    expect(container.querySelector('[role="img"]')).toBeNull();
    expect(getByText("Pushed 3 commits")).toBeTruthy();
  });

  it("falls back to bare repo rows when there are no events but repos exist", () => {
    const activity: GitHubActivity = {
      mode: "events",
      events: [],
      windowDays: 90,
      fetchedAt: "2026-07-30T00:00:00Z",
    };

    const { getByText, container } = render(
      <GitHubActivitySection activity={activity} repos={[repo({ name: "smart-doc-qa" })]} />,
    );

    expect(getByText("smart-doc-qa")).toBeTruthy();
    expect(container.querySelector('[role="img"]')).toBeNull();
  });

  it("renders nothing when there are neither events nor repos", () => {
    const activity: GitHubActivity = {
      mode: "events",
      events: [],
      windowDays: 90,
      fetchedAt: "2026-07-30T00:00:00Z",
    };

    const { container } = render(<GitHubActivitySection activity={activity} repos={[]} />);

    expect(container.innerHTML).toBe("");
  });
});

describe("GitHubActivitySection in unavailable mode (GITHUB_TOKEN unset / rate-limited / 404)", () => {
  it("renders nothing when repos is also empty - never an error box", () => {
    const activity: GitHubActivity = {
      mode: "unavailable",
      reason: "not-configured",
      fetchedAt: "2026-07-30T00:00:00Z",
    };

    const { container } = render(<GitHubActivitySection activity={activity} repos={[]} />);

    expect(container.innerHTML).toBe("");
    expect(container.textContent).not.toMatch(/error/i);
  });

  it("still shows recently-pushed repos, since that REST call is independent of activity", () => {
    const activity: GitHubActivity = {
      mode: "unavailable",
      reason: "rate-limited",
      fetchedAt: "2026-07-30T00:00:00Z",
    };

    const { getByText } = render(
      <GitHubActivitySection activity={activity} repos={[repo({ name: "ml-predictor-service" })]} />,
    );

    expect(getByText("ml-predictor-service")).toBeTruthy();
  });

  it("caps repo rows at three even when more are supplied", () => {
    const activity: GitHubActivity = {
      mode: "unavailable",
      reason: "not-found",
      fetchedAt: "2026-07-30T00:00:00Z",
    };
    const repos = Array.from({ length: 5 }, (_, i) => repo({ id: i, name: `repo-${i}` }));

    const { container } = render(<GitHubActivitySection activity={activity} repos={repos} />);

    expect(container.querySelectorAll("li")).toHaveLength(3);
  });
});
