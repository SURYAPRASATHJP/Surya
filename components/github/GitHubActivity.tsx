import type { ReactNode } from "react";

import type { ContributionDay, GitHubActivity, GitHubRepo } from "@/lib/types";

const STRIP_HEIGHT_PX = 64;
const MIN_BAR_PX = 3;
const REPO_ROWS = 3;

interface Props {
  activity: GitHubActivity;
  repos: GitHubRepo[];
}

/**
 * Three genuinely different renderings, because the data layer returns three
 * genuinely different things (see the `GitHubActivity` union in lib/types.ts).
 *
 * The one rule that must not bend: the 30-column strip is drawn only in
 * `calendar` mode. Daily bars assert daily granularity, and the token-less
 * `events` feed never had any - drawing a flat or zero-filled strip from it
 * would be a claim about the account that nobody measured.
 */
export function GitHubActivitySection({ activity, repos }: Props) {
  const recent = repos.slice(0, REPO_ROWS);

  if (activity.mode === "calendar") {
    return (
      <Frame heading="Last 30 days" meta={contributionMeta(activity.totalContributions)}>
        <ContributionStrip
          days={activity.days}
          total={activity.totalContributions}
        />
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

function contributionMeta(total: number) {
  return (
    <>
      <span className="text-accent-gold">{total}</span>{" "}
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

function ContributionStrip({
  days,
  total,
}: {
  days: ContributionDay[];
  total: number;
}) {
  const peak = days.reduce(
    (best, day) => (day.count > best.count ? day : best),
    days[0],
  );
  const max = Math.max(peak.count, 1);

  return (
    <div>
      <div
        role="img"
        aria-label={`${total} GitHub contributions in the last ${days.length} days; most active ${formatDay(peak.date)} with ${peak.count}`}
        className="grid h-16 items-end gap-[2px] sm:gap-[3px]"
        style={{
          gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`,
        }}
      >
        {days.map((day) => (
          <div
            key={day.date}
            title={`${formatDay(day.date)} - ${day.count} ${day.count === 1 ? "contribution" : "contributions"}`}
            // No transform on hover: a bar that grows shifts the baseline of
            // every bar beside it.
            className={`rounded-[2px] outline-1 outline-accent-gold/40 transition-opacity duration-100 hover:outline ${barTone(day.count)}`}
            style={{
              height: `${Math.max(MIN_BAR_PX, Math.round((STRIP_HEIGHT_PX * day.count) / max))}px`,
            }}
          />
        ))}
      </div>

      <div className="mt-2 flex justify-between border-t border-hairline pt-2 font-mono text-micro text-content-faint">
        <span>{days.length} days ago</span>
        <span>today</span>
      </div>

      <ul className="sr-only">
        {days.map((day) => (
          <li key={day.date}>
            {formatDay(day.date)}: {day.count}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * An empty day is a visible empty track - a gap must never read as missing
 * data.
 *
 * The alphas below are measured against `--base`, not estimated, and the
 * old /35 and /60 fail SC 1.4.11's 3:1 floor in both themes, not just
 * light - they were only ever verified by eye against black:
 *
 *   /35  ~2.24:1 dark, ~1.67:1 light
 *   /60  ~4.49:1 dark, ~2.56:1 light
 *   /75  ~6.51:1 dark, ~3.39:1 light  (new low tier)
 *   /90  ~9.07:1 dark, ~4.58:1 light  (new mid tier)
 *
 * /75 and /90 both clear 3:1 in the harder case (light), which is what
 * makes one shared value per tier work rather than a data-theme split -
 * matching this codebase's rule that colour resolves through tokens, not
 * `dark:`-style conditionals.
 *
 * The zero track is `line-strong` for the same reason the tiers are what
 * they are: it is this palette's measured 3:1-on-base neutral (3.47:1 dark,
 * 3.71:1 light), so the baseline the bars are read against survives both
 * themes. It is borrowed from its usual control-edge job because the rung
 * is what matters here, not the border semantics - and it must stay at full
 * opacity, since any alpha on it lands back under 3:1. The previous
 * `bg-white/[0.06]` was invisible on white, which erased the baseline in
 * light exactly the way the old gold tiers were unreadable in it.
 */
function barTone(count: number): string {
  if (count === 0) return "bg-line-strong";
  if (count <= 2) return "bg-accent-gold/75";
  if (count <= 5) return "bg-accent-gold/90";
  return "bg-accent-gold";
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

const dayFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function formatDay(isoDate: string): string {
  return dayFormatter.format(new Date(`${isoDate}T00:00:00Z`));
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
