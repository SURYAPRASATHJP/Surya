import type { ReactNode } from "react";

import { ContributionGrid } from "@/components/github/ContributionGrid";
import type { GitHubActivity, GitHubRepo } from "@/lib/types";

const REPO_ROWS = 3;

interface Props {
  activity: GitHubActivity;
  repos: GitHubRepo[];
}

/**
 * Three genuinely different renderings, because the data layer returns three
 * genuinely different things (see the `GitHubActivity` union in lib/types.ts).
 *
 * The strip itself lives in <ContributionGrid>, shared with /projects, and it
 * enforces the one rule that must not bend: daily bars are drawn only in
 * `calendar` mode. The token-less `events` feed never had daily granularity,
 * so a flat or zero-filled strip from it would be a claim about the account
 * that nobody measured.
 */
export function GitHubActivitySection({ activity, repos }: Props) {
  const recent = repos.slice(0, REPO_ROWS);

  if (activity.mode === "calendar") {
    return (
      <Frame heading="Last 30 days" meta={contributionMeta(activity.totalContributions)}>
        <ContributionGrid activity={activity} />
        <RepoRows repos={recent} />
      </Frame>
    );
  }

  if (activity.mode === "events" && activity.events.length > 0) {
    return (
      <Frame
        heading="Recent activity"
        meta={`public events · last ${activity.windowDays} days`}
      >
        <ul className="divide-y divide-hairline">
          {activity.events.map((event) => (
            <li
              key={event.id}
              className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3"
            >
              <a
                href={event.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-body-sm text-content transition-colors hover:text-accent"
              >
                {event.repo}
              </a>
              <span className="text-body-sm text-content-muted">
                {event.summary}
              </span>
              <time
                dateTime={event.createdAt}
                className="ml-auto font-mono text-micro text-content-faint"
              >
                {relativeTime(event.createdAt)}
              </time>
            </li>
          ))}
        </ul>
      </Frame>
    );
  }

  // Nothing measurable came back. Recently-pushed repos are still real, so
  // show those alone rather than an error box - and nothing at all if even
  // that list is empty.
  if (recent.length > 0) {
    return (
      <Frame heading="Recently pushed">
        <RepoRows repos={recent} bare />
      </Frame>
    );
  }

  return null;
}

// Accent, not gold: the count belongs to the grid below it, and the grid is
// green by owner decision (see barTone in ContributionGrid.tsx).
function contributionMeta(total: number) {
  return (
    <>
      <span className="text-accent">{total}</span>{" "}
      {total === 1 ? "contribution" : "contributions"}
    </>
  );
}

function Frame({
  heading,
  meta,
  children,
}: {
  heading: string;
  meta?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id="activity" className="section-tight border-b border-hairline">
      <div className="container-page">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 className="section-heading">{heading}</h2>
          {meta && (
            <p className="font-mono text-micro text-content-faint">{meta}</p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}

function RepoRows({ repos, bare }: { repos: GitHubRepo[]; bare?: boolean }) {
  if (repos.length === 0) return null;

  return (
    <ul
      className={`divide-y divide-hairline ${bare ? "" : "mt-8 border-t border-hairline"}`}
    >
      {repos.map((repo) => (
        <li
          key={repo.id}
          className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3"
        >
          <a
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-body-sm text-content transition-colors hover:text-accent"
          >
            {repo.name}
          </a>
          {repo.language && (
            <span className="inline-flex items-center gap-1.5 font-mono text-micro text-content-muted">
              <span
                aria-hidden
                className="h-1.5 w-1.5 rounded-full bg-content-faint"
              />
              {repo.language}
            </span>
          )}
          <time
            dateTime={repo.pushedAt}
            className="ml-auto font-mono text-micro text-content-faint"
          >
            {relativeTime(repo.pushedAt)}
          </time>
        </li>
      ))}
    </ul>
  );
}

const relativeFormatter = new Intl.RelativeTimeFormat("en-US", {
  numeric: "auto",
});

const RELATIVE_STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

function relativeTime(iso: string): string {
  const seconds = (Date.parse(iso) - Date.now()) / 1000;
  if (!Number.isFinite(seconds)) return "";

  for (const [unit, size] of RELATIVE_STEPS) {
    if (Math.abs(seconds) >= size) {
      return relativeFormatter.format(Math.round(seconds / size), unit);
    }
  }
  return "just now";
}
