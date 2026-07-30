"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  ALL_CATEGORIES,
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

const VIEW_ICON_LABEL: Record<ViewMode, string> = {
  grid: "Grid view",
  list: "List view",
};

/**
 * The only client-interactive piece of /projects. It never fetches or
 * filters data itself - it just reads the current URL search params and
 * writes new ones, via router.replace (not push, so toggling filters does
 * not spam the browser back-button history). The server page re-renders
 * with the new searchParams and does the actual filter/sort/render work.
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
    <div className="flex flex-col gap-6 border-b border-hairline pb-8 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p className="label-mono mb-3">Filter by category</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
          <button
            type="button"
            aria-pressed={current.category === ALL_CATEGORIES}
            onClick={() =>
              updateParam(PROJECT_PARAM_KEYS.category, ALL_CATEGORIES, ALL_CATEGORIES)
            }
            className={`tag-pill transition-colors ${
              current.category === ALL_CATEGORIES
                ? "border-accent/60 bg-accent/10 text-accent"
                : "hover:border-accent/30 hover:text-content"
            }`}
          >
            All
          </button>
          {availableCategories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={current.category === category}
              onClick={() =>
                updateParam(PROJECT_PARAM_KEYS.category, category, ALL_CATEGORIES)
              }
              className={`tag-pill transition-colors ${
                current.category === category
                  ? "border-accent/60 bg-accent/10 text-accent"
                  : "hover:border-accent/30 hover:text-content"
              }`}
            >
              {CATEGORY_LABEL[category]}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-6">
        <div>
          <label htmlFor="project-sort" className="label-mono mb-3 block">
            Sort by
          </label>
          <select
            id="project-sort"
            value={current.sort}
            onChange={(event) =>
              updateParam(
                PROJECT_PARAM_KEYS.sort,
                event.target.value,
                "top-rated",
              )
            }
            className="rounded border border-hairline bg-surface/60 px-3 py-1.5 font-mono text-xs text-content-muted"
          >
            {SORT_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {SORT_LABEL[mode]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <p className="label-mono mb-3">View</p>
          <div
            className="flex gap-2"
            role="group"
            aria-label="Switch between grid and list view"
          >
            {VIEW_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={current.view === mode}
                aria-label={VIEW_ICON_LABEL[mode]}
                onClick={() => updateParam(PROJECT_PARAM_KEYS.view, mode, "grid")}
                className={`tag-pill transition-colors ${
                  current.view === mode
                    ? "border-accent/60 bg-accent/10 text-accent"
                    : "hover:border-accent/30 hover:text-content"
                }`}
              >
                {mode === "grid" ? "Grid" : "List"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
