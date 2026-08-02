import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getGitHubActivity, getGitHubRepos } from "./github";

const USERNAME = "SURYAPRASATHJP";

function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: init.headers,
  });
}

function calendarResponse(
  days: { date: string; contributionCount: number; contributionLevel: string }[],
) {
  return jsonResponse({
    data: {
      user: {
        contributionsCollection: {
          contributionCalendar: {
            weeks: [{ contributionDays: days }],
          },
        },
      },
    },
  });
}

function isoDaysAgo(offset: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - offset);
  return date.toISOString().slice(0, 10);
}

const pushEvent = {
  id: "1001",
  type: "PushEvent",
  created_at: "2026-07-30T12:00:00Z",
  repo: { name: "SURYAPRASATHJP/Surya" },
  payload: { size: 3 },
};

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.stubEnv("GITHUB_USERNAME", USERNAME);
  vi.stubEnv("GITHUB_TOKEN", "");
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("getGitHubActivity - no credentials", () => {
  it("reports not-configured without making a request", async () => {
    vi.stubEnv("GITHUB_USERNAME", "");

    const activity = await getGitHubActivity();

    expect(activity.mode).toBe("unavailable");
    expect(activity).toMatchObject({ reason: "not-configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a malformed username instead of building a URL from it", async () => {
    vi.stubEnv("GITHUB_USERNAME", "../../etc/passwd");

    const activity = await getGitHubActivity();

    expect(activity).toMatchObject({ reason: "not-configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("falls back to the public events feed, never to a synthetic calendar", async () => {
    fetchMock.mockResolvedValue(jsonResponse([pushEvent]));

    const activity = await getGitHubActivity();

    expect(activity.mode).toBe("events");
    expect(fetchMock.mock.calls[0][0]).toBe(
      `https://api.github.com/users/${USERNAME}/events/public`,
    );
    if (activity.mode !== "events") throw new Error("expected events mode");
    expect(activity.events).toHaveLength(1);
    expect(activity.events[0]).toMatchObject({
      kind: "push",
      repo: "SURYAPRASATHJP/Surya",
      repoUrl: "https://github.com/SURYAPRASATHJP/Surya",
      summary: "Pushed 3 commits",
    });
  });

  it("keeps events mode when the account has no recent activity", async () => {
    fetchMock.mockResolvedValue(jsonResponse([]));

    const activity = await getGitHubActivity();

    expect(activity).toMatchObject({ mode: "events", events: [] });
  });

  it("skips events missing a repo or timestamp", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse([pushEvent, { id: "2", type: "PushEvent" }, null]),
    );

    const activity = await getGitHubActivity();

    if (activity.mode !== "events") throw new Error("expected events mode");
    expect(activity.events).toHaveLength(1);
  });
});

describe("getGitHubActivity - with a token", () => {
  beforeEach(() => {
    vi.stubEnv("GITHUB_TOKEN", "ghp_test");
  });

  it("returns real daily counts from the GraphQL calendar", async () => {
    fetchMock.mockResolvedValue(
      calendarResponse([
        {
          date: isoDaysAgo(1),
          contributionCount: 4,
          contributionLevel: "SECOND_QUARTILE",
        },
        {
          date: isoDaysAgo(0),
          contributionCount: 0,
          contributionLevel: "NONE",
        },
      ]),
    );

    const activity = await getGitHubActivity();

    expect(activity.mode).toBe("calendar");
    if (activity.mode !== "calendar") throw new Error("expected calendar mode");
    expect(activity.days).toHaveLength(2);
    expect(activity.days[0].level).toBe(2);
    expect(activity.totalContributions).toBe(4);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.github.com/graphql");
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "Bearer ghp_test",
    );
  });

  it("drops padding days that fall outside the 30-day window", async () => {
    fetchMock.mockResolvedValue(
      calendarResponse([
        {
          date: isoDaysAgo(45),
          contributionCount: 9,
          contributionLevel: "FOURTH_QUARTILE",
        },
        {
          date: isoDaysAgo(2),
          contributionCount: 1,
          contributionLevel: "FIRST_QUARTILE",
        },
      ]),
    );

    const activity = await getGitHubActivity();

    if (activity.mode !== "calendar") throw new Error("expected calendar mode");
    expect(activity.days).toHaveLength(1);
    expect(activity.totalContributions).toBe(1);
  });

  it("degrades to events when GraphQL answers 200 with an errors array", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ errors: [{ message: "Bad credentials" }] }))
      .mockResolvedValueOnce(jsonResponse([pushEvent]));

    const activity = await getGitHubActivity();

    expect(activity.mode).toBe("events");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("degrades to events when the token is rejected with a 401", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ message: "Bad credentials" }, { status: 401 }))
      .mockResolvedValueOnce(jsonResponse([pushEvent]));

    const activity = await getGitHubActivity();

    expect(activity.mode).toBe("events");
  });

  it("degrades to events when the GraphQL request times out", async () => {
    const timeout = new Error("The operation was aborted due to timeout");
    timeout.name = "TimeoutError";
    fetchMock
      .mockRejectedValueOnce(timeout)
      .mockResolvedValueOnce(jsonResponse([pushEvent]));

    const activity = await getGitHubActivity();

    expect(activity.mode).toBe("events");
  });
});

describe("getGitHubActivity - upstream failures", () => {
  it("reports rate-limited on a 403 with no remaining quota", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        { message: "API rate limit exceeded" },
        { status: 403, headers: { "x-ratelimit-remaining": "0" } },
      ),
    );

    const activity = await getGitHubActivity();

    expect(activity).toMatchObject({
      mode: "unavailable",
      reason: "rate-limited",
    });
  });

  it("reports not-found for an unknown user", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Not Found" }, { status: 404 }));

    const activity = await getGitHubActivity();

    expect(activity).toMatchObject({
      mode: "unavailable",
      reason: "not-found",
    });
  });

  it("reports request-failed when the network call throws", async () => {
    fetchMock.mockRejectedValue(new Error("ECONNRESET"));

    const activity = await getGitHubActivity();

    expect(activity).toMatchObject({
      mode: "unavailable",
      reason: "request-failed",
    });
  });

  it("reports request-failed when the events feed is not valid JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>502</html>", { status: 200 }));

    const activity = await getGitHubActivity();

    expect(activity).toMatchObject({
      mode: "unavailable",
      reason: "request-failed",
    });
  });
});

describe("getGitHubRepos", () => {
  const repo = {
    id: 1,
    name: "Surya",
    full_name: "SURYAPRASATHJP/Surya",
    description: "Portfolio",
    html_url: "https://github.com/SURYAPRASATHJP/Surya",
    homepage: "",
    language: "TypeScript",
    topics: ["nextjs", 42],
    pushed_at: "2026-07-30T23:36:40Z",
    stargazers_count: 2,
    fork: false,
    archived: false,
  };

  it("maps the single repos call and never exposes star counts", async () => {
    fetchMock.mockResolvedValue(jsonResponse([repo]));

    const feed = await getGitHubRepos();

    expect(feed.status).toBe("ok");
    expect(feed.repos[0]).toEqual({
      id: 1,
      name: "Surya",
      fullName: "SURYAPRASATHJP/Surya",
      description: "Portfolio",
      url: "https://github.com/SURYAPRASATHJP/Surya",
      homepage: null,
      language: "TypeScript",
      topics: ["nextjs"],
      pushedAt: "2026-07-30T23:36:40Z",
      isFork: false,
      isArchived: false,
    });
    expect(JSON.stringify(feed)).not.toContain("stargazers");
  });

  it("makes exactly one request - no per-repo languages follow-up", async () => {
    fetchMock.mockResolvedValue(jsonResponse([repo, { ...repo, id: 2, name: "other" }]));

    await getGitHubRepos();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain("sort=pushed");
    expect(fetchMock.mock.calls[0][0]).toContain("per_page=100");
  });

  it("sorts most recently pushed first", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse([
        { ...repo, id: 2, name: "older", pushed_at: "2026-01-01T00:00:00Z" },
        { ...repo, id: 3, name: "newer", pushed_at: "2026-07-01T00:00:00Z" },
      ]),
    );

    const feed = await getGitHubRepos();

    expect(feed.repos.map((r) => r.name)).toEqual(["newer", "older"]);
  });

  it("returns not-configured with no username set", async () => {
    vi.stubEnv("GITHUB_USERNAME", "");

    const feed = await getGitHubRepos();

    expect(feed).toMatchObject({ status: "not-configured", repos: [] });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns unavailable rather than throwing when rate limited", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({}, { status: 403, headers: { "x-ratelimit-remaining": "0" } }),
    );

    const feed = await getGitHubRepos();

    expect(feed).toMatchObject({ status: "unavailable", repos: [] });
  });

  it("returns unavailable when the response is malformed", async () => {
    fetchMock.mockResolvedValue(new Response("not json", { status: 200 }));

    const feed = await getGitHubRepos();

    expect(feed).toMatchObject({ status: "unavailable", repos: [] });
  });

  it("warns when the remaining API quota is nearly gone", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    fetchMock.mockResolvedValue(
      jsonResponse([repo], {
        headers: { "x-ratelimit-remaining": "3", "x-ratelimit-reset": "1780000000" },
      }),
    );

    await getGitHubRepos();

    expect(warn).toHaveBeenCalledWith(expect.stringContaining("3 requests left"));
  });

  it("stays quiet when GitHub sends no quota header", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    fetchMock.mockResolvedValue(jsonResponse([repo]));

    await getGitHubRepos();

    expect(warn).not.toHaveBeenCalled();
  });

  it("drops entries that aren't usable repos", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse([repo, { id: "nope" }, { ...repo, id: 9, private: true }]),
    );

    const feed = await getGitHubRepos();

    expect(feed.repos).toHaveLength(1);
  });
});
