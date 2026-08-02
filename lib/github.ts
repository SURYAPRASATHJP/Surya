/**
 * GitHub data for the activity graph and the auto-imported repo list.
 *
 * Both fetchers follow the same rule as the contact route's integrations:
 * an unset `GITHUB_USERNAME`/`GITHUB_TOKEN`, a rate limit, or a dead API
 * degrades to an explicit "nothing to show" value. Neither ever throws at a
 * caller, so a page rendering these can't 500 on GitHub having a bad day.
 *
 * The contribution calendar exists only in GraphQL, which has no
 * unauthenticated tier. Without a token we fall back to the public events
 * REST feed and say so via `mode` - we never zero-fill a calendar grid,
 * because a fabricated 30-square graph misrepresents the account.
 */

import type {
  ContributionDay,
  GitHubActivity,
  GitHubActivityEvent,
  GitHubEventKind,
  GitHubRepo,
  GitHubRepoFeed,
} from "./types";

const REST_BASE = "https://api.github.com";
const GRAPHQL_URL = "https://api.github.com/graphql";

// Both periods are applied on the fetches below and nowhere else. A route
// segment's `revalidate` export has to be a literal, so it cannot import
// these; a prerendered route instead inherits the lowest `revalidate` of the
// fetches it makes, which is what gives `/` its 5-minute ISR period.

/** GitHub serves public events with `Cache-Control: max-age=300` - match it. */
export const ACTIVITY_REVALIDATE_SECONDS = 300;
/** pushed_at moving mid-hour isn't visible to a visitor who isn't refreshing. */
export const REPOS_REVALIDATE_SECONDS = 3600;

// GitHub failures here are driven by visitor traffic (a rate limit, a dead
// API, a stale token), not by a code defect - logging them in production is
// noise proportional to how many people load the home page, not a signal
// anyone acts on. Kept for local debugging only.
const isDev = process.env.NODE_ENV === "development";

const REQUEST_TIMEOUT_MS = 5_000;
const CALENDAR_WINDOW_DAYS = 30;
/** Documented ceiling of the public events feed, for honest UI labelling. */
const EVENTS_WINDOW_DAYS = 90;
const MAX_FALLBACK_EVENTS = 12;
const MAX_REPOS = 100;
/** Unauthenticated REST is only 60/hr per IP, so warn well before zero. */
const QUOTA_WARN_THRESHOLD = 10;

/** GitHub's own rule: usernames are alphanumeric with hyphens, max 39 chars. */
const USERNAME_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;

const CONTRIBUTION_LEVELS: Record<string, ContributionDay["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const CALENDAR_QUERY = `
  query ContributionCalendar($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`;

function restHeaders(token?: string): HeadersInit {
  // GitHub rejects REST requests without a User-Agent.
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "show-people-portfolio",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function configuredUsername(): string | null {
  const username = process.env.GITHUB_USERNAME?.trim();
  if (!username) return null;
  if (!USERNAME_PATTERN.test(username)) {
    if (isDev) {
      console.error("GitHub: GITHUB_USERNAME is not a valid username, ignoring.");
    }
    return null;
  }
  return username;
}

function isRateLimited(response: Response): boolean {
  if (response.status === 429) return true;
  return (
    response.status === 403 &&
    response.headers.get("x-ratelimit-remaining") === "0"
  );
}

/**
 * The only cost signal GitHub gives us. Logged when the quota is nearly gone
 * so a runaway revalidate shows up in the logs before it starts 403ing.
 */
function warnIfQuotaLow(response: Response, label: string): void {
  const header = response.headers.get("x-ratelimit-remaining");
  if (header === null) return;

  const remaining = Number(header);
  if (Number.isFinite(remaining) && remaining < QUOTA_WARN_THRESHOLD) {
    console.warn(
      `GitHub: ${label} quota nearly exhausted - ${remaining} requests left, ` +
        `resets at ${response.headers.get("x-ratelimit-reset") ?? "unknown"}`,
    );
  }
}

function logFailure(what: string, error: unknown): void {
  if (!isDev) return;
  console.error(
    `GitHub: ${what}:`,
    error instanceof Error ? error.message : String(error),
  );
}

/* ------------------------------------------------------------------ */
/* Activity                                                            */
/* ------------------------------------------------------------------ */

export async function getGitHubActivity(): Promise<GitHubActivity> {
  const fetchedAt = new Date().toISOString();
  const username = configuredUsername();
  if (!username) {
    return { mode: "unavailable", reason: "not-configured", fetchedAt };
  }

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    const days = await fetchContributionDays(username, token);
    if (days) {
      return {
        mode: "calendar",
        days,
        totalContributions: days.reduce((sum, day) => sum + day.count, 0),
        fetchedAt,
      };
    }
    // A revoked or mistyped token shouldn't blank the section - the
    // unauthenticated events feed is still a truthful thing to show.
  }

  return fetchPublicEvents(username, token, fetchedAt);
}

async function fetchContributionDays(
  login: string,
  token: string,
): Promise<ContributionDay[] | null> {
  const to = new Date();
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - (CALENDAR_WINDOW_DAYS - 1));
  from.setUTCHours(0, 0, 0, 0);

  let response: Response;
  try {
    response = await fetch(GRAPHQL_URL, {
      method: "POST",
      headers: {
        ...restHeaders(token),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: CALENDAR_QUERY,
        variables: {
          login,
          from: from.toISOString(),
          to: to.toISOString(),
        },
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      next: { revalidate: ACTIVITY_REVALIDATE_SECONDS },
    });
  } catch (error) {
    logFailure("contribution calendar request failed", error);
    return null;
  }

  if (!response.ok) {
    logFailure("contribution calendar", `HTTP ${response.status}`);
    return null;
  }

  // GraphQL answers 200 with an `errors` array for bad tokens and unknown
  // users alike, so a 200 is not on its own a success.
  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    logFailure("contribution calendar returned invalid JSON", error);
    return null;
  }

  const payload = body as {
    errors?: { message?: string }[];
    data?: {
      user?: {
        contributionsCollection?: {
          contributionCalendar?: {
            weeks?: { contributionDays?: unknown[] }[];
          };
        };
      } | null;
    };
  };

  if (payload.errors?.length) {
    logFailure("contribution calendar", payload.errors[0]?.message ?? "error");
    return null;
  }

  const weeks =
    payload.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (!Array.isArray(weeks)) {
    logFailure("contribution calendar", "unexpected response shape");
    return null;
  }

  const fromDate = from.toISOString().slice(0, 10);
  const days = weeks
    .flatMap((week) => week?.contributionDays ?? [])
    .map(toContributionDay)
    .filter((day): day is ContributionDay => day !== null)
    // GitHub pads the calendar out to whole weeks, so trim back to the window.
    .filter((day) => day.date >= fromDate)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-CALENDAR_WINDOW_DAYS);

  return days.length > 0 ? days : null;
}

function toContributionDay(raw: unknown): ContributionDay | null {
  if (typeof raw !== "object" || raw === null) return null;
  const day = raw as {
    date?: unknown;
    contributionCount?: unknown;
    contributionLevel?: unknown;
  };
  if (typeof day.date !== "string") return null;

  const level =
    typeof day.contributionLevel === "string"
      ? CONTRIBUTION_LEVELS[day.contributionLevel]
      : undefined;

  return {
    date: day.date,
    count: typeof day.contributionCount === "number" ? day.contributionCount : 0,
    level: level ?? 0,
  };
}

async function fetchPublicEvents(
  username: string,
  token: string | undefined,
  fetchedAt: string,
): Promise<GitHubActivity> {
  const url = `${REST_BASE}/users/${encodeURIComponent(username)}/events/public`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: restHeaders(token),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      next: { revalidate: ACTIVITY_REVALIDATE_SECONDS },
    });
  } catch (error) {
    logFailure("public events request failed", error);
    return { mode: "unavailable", reason: "request-failed", fetchedAt };
  }

  if (isRateLimited(response)) {
    // Unauthenticated REST is 60/hr keyed by egress IP, which is shared on
    // Vercel's free tier - this is expected to happen occasionally.
    return { mode: "unavailable", reason: "rate-limited", fetchedAt };
  }
  warnIfQuotaLow(response, "public events");
  if (response.status === 404) {
    return { mode: "unavailable", reason: "not-found", fetchedAt };
  }
  if (!response.ok) {
    logFailure("public events", `HTTP ${response.status}`);
    return { mode: "unavailable", reason: "request-failed", fetchedAt };
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    logFailure("public events returned invalid JSON", error);
    return { mode: "unavailable", reason: "request-failed", fetchedAt };
  }

  if (!Array.isArray(body)) {
    return { mode: "unavailable", reason: "request-failed", fetchedAt };
  }

  const events = body
    .map(toActivityEvent)
    .filter((event): event is GitHubActivityEvent => event !== null)
    .slice(0, MAX_FALLBACK_EVENTS);

  return { mode: "events", events, windowDays: EVENTS_WINDOW_DAYS, fetchedAt };
}

const EVENT_KINDS: Record<string, GitHubEventKind> = {
  PushEvent: "push",
  PullRequestEvent: "pull_request",
  IssuesEvent: "issue",
  IssueCommentEvent: "issue",
  ReleaseEvent: "release",
  WatchEvent: "star",
  ForkEvent: "fork",
  CreateEvent: "create",
};

function toActivityEvent(raw: unknown): GitHubActivityEvent | null {
  if (typeof raw !== "object" || raw === null) return null;
  const event = raw as {
    id?: unknown;
    type?: unknown;
    created_at?: unknown;
    repo?: { name?: unknown };
    payload?: Record<string, unknown>;
  };

  const repo = typeof event.repo?.name === "string" ? event.repo.name : null;
  if (!repo || typeof event.created_at !== "string") return null;

  const type = typeof event.type === "string" ? event.type : "";
  const kind = EVENT_KINDS[type] ?? "other";

  return {
    id: typeof event.id === "string" ? event.id : `${repo}-${event.created_at}`,
    kind,
    repo,
    repoUrl: `https://github.com/${repo}`,
    createdAt: event.created_at,
    summary: summariseEvent(kind, event.payload ?? {}),
  };
}

function summariseEvent(
  kind: GitHubEventKind,
  payload: Record<string, unknown>,
): string {
  switch (kind) {
    case "push": {
      const count =
        typeof payload.size === "number"
          ? payload.size
          : Array.isArray(payload.commits)
            ? payload.commits.length
            : 0;
      return `Pushed ${count} commit${count === 1 ? "" : "s"}`;
    }
    case "pull_request":
      return payload.action === "closed"
        ? "Closed a pull request"
        : "Opened a pull request";
    case "issue":
      return "Worked on an issue";
    case "release":
      return "Published a release";
    case "star":
      return "Starred a repository";
    case "fork":
      return "Forked a repository";
    case "create":
      return typeof payload.ref_type === "string"
        ? `Created a ${payload.ref_type}`
        : "Created a repository";
    default:
      return "Activity on GitHub";
  }
}

/* ------------------------------------------------------------------ */
/* Repos                                                               */
/* ------------------------------------------------------------------ */

export async function getGitHubRepos(): Promise<GitHubRepoFeed> {
  const fetchedAt = new Date().toISOString();
  const username = configuredUsername();
  if (!username) {
    return { repos: [], status: "not-configured", fetchedAt };
  }

  // One call returns language, topics, description, homepage and pushed_at.
  // Never follow up with /repos/{owner}/{repo}/languages - that's the N+1.
  const url =
    `${REST_BASE}/users/${encodeURIComponent(username)}/repos` +
    `?type=owner&sort=pushed&direction=desc&per_page=${MAX_REPOS}`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: restHeaders(process.env.GITHUB_TOKEN?.trim()),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      next: { revalidate: REPOS_REVALIDATE_SECONDS },
    });
  } catch (error) {
    logFailure("repo list request failed", error);
    return { repos: [], status: "unavailable", fetchedAt };
  }

  if (!response.ok) {
    logFailure(
      "repo list",
      isRateLimited(response) ? "rate limited" : `HTTP ${response.status}`,
    );
    return { repos: [], status: "unavailable", fetchedAt };
  }

  warnIfQuotaLow(response, "repo list");

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    logFailure("repo list returned invalid JSON", error);
    return { repos: [], status: "unavailable", fetchedAt };
  }

  if (!Array.isArray(body)) {
    return { repos: [], status: "unavailable", fetchedAt };
  }

  const repos = body
    .map(toRepo)
    .filter((repo): repo is GitHubRepo => repo !== null)
    .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt));

  return { repos, status: "ok", fetchedAt };
}

function toRepo(raw: unknown): GitHubRepo | null {
  if (typeof raw !== "object" || raw === null) return null;
  const repo = raw as Record<string, unknown>;

  if (typeof repo.id !== "number" || typeof repo.name !== "string") return null;
  if (typeof repo.html_url !== "string") return null;
  if (repo.private === true) return null;

  const homepage =
    typeof repo.homepage === "string" && repo.homepage.trim()
      ? repo.homepage.trim()
      : null;

  return {
    id: repo.id,
    name: repo.name,
    fullName: typeof repo.full_name === "string" ? repo.full_name : repo.name,
    description:
      typeof repo.description === "string" ? repo.description : null,
    url: repo.html_url,
    homepage,
    language: typeof repo.language === "string" ? repo.language : null,
    topics: Array.isArray(repo.topics)
      ? repo.topics.filter((topic): topic is string => typeof topic === "string")
      : [],
    pushedAt:
      typeof repo.pushed_at === "string"
        ? repo.pushed_at
        : typeof repo.updated_at === "string"
          ? repo.updated_at
          : "",
    isFork: repo.fork === true,
    isArchived: repo.archived === true,
  };
}
