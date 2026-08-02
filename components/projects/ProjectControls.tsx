"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  ALL_CATEGORIES,
  DEFAULT_SORT,
  DEFAULT_VIEW,
  PROJECT_PARAM_KEYS,
  SORT_LABEL,
  SORT_MODES,
  VIEW_MODES,
  type CategoryFilter,
  type SortMode,
  type ViewMode,
} from "@/lib/project-filters";
import { CATEGORY_LABEL, type ProjectCategory } from "@/lib/types";

interface ProjectControlsProps {
  availableCategories: ProjectCategory[];
  current: {
    category: CategoryFilter;
    sort: SortMode;
    view: ViewMode;
  };
}

const VIEW_LABEL: Record<ViewMode, string> = {
  grid: "Grid view",
  list: "List view",
};

/** 12px glyphs, so the toggle reads as a setting rather than an action. */
function ViewIcon({ mode }: { mode: ViewMode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className="h-3 w-3">
      {mode === "grid" ? (
        <path
          d="M1 1h4v4H1zM7 1h4v4H7zM1 7h4v4H1zM7 7h4v4H7z"
          fill="currentColor"
        />
      ) : (
        <path
          d="M1 2h10M1 6h10M1 10h10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

function pillClasses(active: boolean): string {
  return `tag-pill min-h-[28px] transition-colors ${
    active
      ? "border-accent/60 bg-accent/10 text-accent"
      : "hover:border-accent/30 hover:text-content"
  }`;
}

/**
 * The only client-interactive piece of /projects. It never fetches or
 * filters data itself - it just reads the current URL search params and
 * writes new ones, via router.replace (not push, so toggling filters does
 * not spam the browser back-button history). The server page re-renders
 * with the new searchParams and does the actual filter/sort/render work.
 *
 * Deliberately unlabelled: seven projects don't warrant a settings panel, so
 * the controls carry their names in `aria-label` for assistive tech and lean
 * on shape - pills, a select, a segmented toggle - for everyone else.
 */
export function ProjectControls({
  availableCategories,
  current,
}: ProjectControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string, defaultValue: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === defaultValue) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  return (
    <div className="flex flex-col gap-4 border-b border-hairline pb-6 sm:flex-row sm:items-center sm:justify-between">
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filter projects by category"
      >
        <button
          type="button"
          aria-pressed={current.category === ALL_CATEGORIES}
          onClick={() =>
            updateParam(
              PROJECT_PARAM_KEYS.category,
              ALL_CATEGORIES,
              ALL_CATEGORIES,
            )
          }
          className={pillClasses(current.category === ALL_CATEGORIES)}
        >
          All
        </button>
        {availableCategories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={current.category === category}
            onClick={() =>
              updateParam(
                PROJECT_PARAM_KEYS.category,
                category,
                ALL_CATEGORIES,
              )
            }
            className={pillClasses(current.category === category)}
          >
            {CATEGORY_LABEL[category]}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <select
          aria-label="Sort projects"
          value={current.sort}
          onChange={(event) =>
            updateParam(
              PROJECT_PARAM_KEYS.sort,
              event.target.value,
              DEFAULT_SORT,
            )
          }
          className="min-h-[36px] rounded-md border border-line-strong bg-surface/40 px-3 font-mono text-xs text-content-muted"
        >
          {SORT_MODES.map((mode) => (
            <option key={mode} value={mode}>
              {SORT_LABEL[mode]}
            </option>
          ))}
        </select>

        <div
          className="flex items-center gap-0.5 rounded-md border border-line-strong bg-surface/40 p-0.5"
          role="group"
          aria-label="Switch between grid and list view"
        >
          {VIEW_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={current.view === mode}
              aria-label={VIEW_LABEL[mode]}
              onClick={() =>
                updateParam(PROJECT_PARAM_KEYS.view, mode, DEFAULT_VIEW)
              }
              // Solid `elevated`, not a tint: it is lighter than the group's
              // fill in dark and darker in light, so the pressed segment reads
              // as raised or recessed rather than vanishing on white the way
              // the old white/[0.07] did.
              className={`flex h-8 w-8 items-center justify-center rounded transition-colors ${
                current.view === mode
                  ? "bg-elevated text-content"
                  : "text-content-faint hover:text-content"
              }`}
            >
              <ViewIcon mode={mode} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
