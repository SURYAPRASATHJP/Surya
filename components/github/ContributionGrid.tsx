import type { ContributionDay, GitHubActivity } from "@/lib/types";

const STRIP_HEIGHT_PX = 64;
/** A zero day is a track, not a bar. */
const ZERO_TRACK_PX = 3;
/**
 * Floor for any day with at least one contribution. It has to clear the zero
 * track by more than a rounding error: on a busy month a single-contribution
 * day rounds to 3px, which is the zero track's own height, and then colour is
 * the only thing left telling "nothing happened" apart from "something did".
 */
const MIN_ACTIVE_BAR_PX = 8;

interface Props {
  activity: GitHubActivity;
  /**
   * Heading rendered above the grid, with the window's contribution total
   * beside it. Omit where the surrounding section already carries both.
   */
  label?: string;
  /** Outer spacing, so a null render leaves no empty margin behind. */
  className?: string;
}

/**
 * The 30-day contribution grid, shared by `/` and `/projects` so the same data
 * never appears in two different colours on two pages.
 *
 * The union check is the point of the component, not a guard clause: daily
 * squares assert daily granularity, and only `calendar` mode has any. The
 * token-less `events` feed does not, so this renders nothing at all rather
 * than zero-filling a shape nobody fetched. Callers do not get to override it.
 */
export function ContributionGrid({ activity, label, className }: Props) {
  if (activity.mode !== "calendar" || activity.days.length === 0) return null;

  const { days, totalContributions } = activity;
  const peak = days.reduce(
    (best, day) => (day.count > best.count ? day : best),
    days[0],
  );
  const max = Math.max(peak.count, 1);

  return (
    <div className={className}>
      {label && (
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="label-mono">{label}</h2>
          <p className="font-mono text-micro text-content-faint">
            <span className="text-accent">{totalContributions}</span>{" "}
            {totalContributions === 1 ? "contribution" : "contributions"}
          </p>
        </div>
      )}

      <div
        role="img"
        aria-label={`${totalContributions} GitHub contributions in the last ${days.length} days; most active ${formatDay(peak.date)} with ${peak.count}`}
        className="grid h-16 items-end gap-[2px] sm:gap-[3px]"
        style={{
          gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`,
        }}
      >
        {days.map((day) => (
          <div
            key={day.date}
            title={dayLabel(day)}
            // No transform on hover: a bar that grows shifts the baseline of
            // every bar beside it.
            className={`rounded-[2px] outline-1 outline-accent/40 transition-opacity duration-100 hover:outline ${barTone(day.count)}`}
            style={{ height: `${barHeight(day.count, max)}px` }}
          />
        ))}
      </div>

      <div className="mt-2 flex justify-between border-t border-hairline pt-2 font-mono text-micro text-content-faint">
        <span>{days.length} days ago</span>
        <span>today</span>
      </div>

      {/* role="img" hides the bars from assistive tech, so this is the whole
          reading of the graph, not a supplement to it. */}
      <ul className="sr-only">
        {days.map((day) => (
          <li key={day.date}>{dayLabel(day)}</li>
        ))}
      </ul>
    </div>
  );
}

function barHeight(count: number, max: number): number {
  if (count === 0) return ZERO_TRACK_PX;
  return Math.max(
    MIN_ACTIVE_BAR_PX,
    Math.round((STRIP_HEIGHT_PX * count) / max),
  );
}

/**
 * Green by owner decision (2026-08-02), overriding the gold-means-proof rule
 * for this one graphic - see the accent-discipline note in CLAUDE.md.
 *
 * Every alpha is measured against that theme's own `--base`, not estimated.
 * Bars are separated by a 2-3px gap of `base`, so `base` is the only colour
 * each one is adjacent to and the 3:1 floor in SC 1.4.11 applies there:
 *
 *              dark    light
 *   zero       3.47:1  3.71:1   (line-strong)
 *   /70        6.17:1  3.30:1
 *   /85        8.81:1  4.50:1
 *   full      12.09:1  6.08:1
 *
 * One shared alpha per tier rather than a per-theme split, because all four
 * clear 3:1 in the harder case (light) - which is what keeps colour resolving
 * through tokens instead of `dark:`-style conditionals.
 *
 * Rung to rung the ramp steps 1.35:1 or better, with one exception: in light,
 * the grey zero track (3.71:1) and the lowest green (3.30:1) are within
 * 1.12:1 of each other. No alpha of this green fixes that - light's accent
 * tops out at 6.08:1 on white, so everything above the 3:1 floor sits inside
 * 1.64:1 of everything else. Hue separates them, and height carries the rest:
 * see MIN_ACTIVE_BAR_PX, which is the non-colour channel doing the work.
 *
 * The zero track stays `line-strong` at full opacity - this palette's measured
 * 3:1-on-base neutral in both themes. Any alpha on it lands back under 3:1,
 * and it is data-bearing: a gap in the strip must never read as missing data.
 */
function barTone(count: number): string {
  if (count === 0) return "bg-line-strong";
  if (count <= 2) return "bg-accent/70";
  if (count <= 5) return "bg-accent/85";
  return "bg-accent";
}

const dayFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function formatDay(isoDate: string): string {
  return dayFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}

function dayLabel(day: ContributionDay): string {
  return `${formatDay(day.date)} - ${day.count} ${day.count === 1 ? "contribution" : "contributions"}`;
}
