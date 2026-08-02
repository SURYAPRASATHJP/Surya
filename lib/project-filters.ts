/**
 * Pure, unit-testable helpers for the /projects filter + sort + view state.
 *
 * Everything here is a plain function over data - no React, no Next.js
 * imports - so it can be tested in isolation and reused by both the server
 * page (initial render) and the client controls (deriving the next URL).
 *
 * Parsing functions never throw: any missing or unrecognised search-param
 * value falls back to a documented default, because a shared/bookmarked URL
 * with a stale or hand-edited query string must still render the page.
 */

import { CATEGORY_LABEL, type Project, type ProjectCategory } from "./types";

/* ------------------------------------------------------------------ */
/* Types + constants                                                   */
/* ------------------------------------------------------------------ */

export const ALL_CATEGORIES = "all" as const;

export type CategoryFilter = ProjectCategory | typeof ALL_CATEGORIES;

export const SORT_MODES = ["top-rated", "newest", "alphabetical"] as const;
export type SortMode = (typeof SORT_MODES)[number];

export const VIEW_MODES = ["grid", "list"] as const;
export type ViewMode = (typeof VIEW_MODES)[number];

export const DEFAULT_CATEGORY: CategoryFilter = ALL_CATEGORIES;
export const DEFAULT_SORT: SortMode = "top-rated";
export const DEFAULT_VIEW: ViewMode = "grid";

export const SORT_LABEL: Record<SortMode, string> = {
  "top-rated": "Top rated",
  newest: "Newest",
  alphabetical: "A - Z",
};

/** Canonical category order, taken from CATEGORY_LABEL so it stays in sync. */
const CATEGORY_ORDER = Object.keys(CATEGORY_LABEL) as ProjectCategory[];

/** The URL search-param keys the controls read/write. Kept in one place so
 * the server page and the client controls never drift on naming. */
export const PROJECT_PARAM_KEYS = {
  category: "category",
  sort: "sort",
  view: "view",
} as const;

export interface ProjectSearchParams {
  category: CategoryFilter;
  sort: SortMode;
  view: ViewMode;
}

/** Shape Next.js hands a server page's `searchParams` prop. */
export type RawSearchParams = Record<string, string | string[] | undefined>;

/* ------------------------------------------------------------------ */
/* Category derivation + filtering                                    */
/* ------------------------------------------------------------------ */

/**
 * Categories to show as filter options, derived from the projects actually
 * present - never the full CATEGORY_LABEL map - so an empty category never
 * renders as a dead filter button. Order follows CATEGORY_LABEL's canonical
 * order for a stable, predictable button layout.
 */
export function getAvailableCategories(projects: Project[]): ProjectCategory[] {
  const present = new Set(projects.map((project) => project.category));
  return CATEGORY_ORDER.filter((category) => present.has(category));
}

export function filterByCategory(
  projects: Project[],
  category: CategoryFilter,
): Project[] {
  if (category === ALL_CATEGORIES) return projects;
  return projects.filter((project) => project.category === category);
}

/* ------------------------------------------------------------------ */
/* Sorting                                                             */
/* ------------------------------------------------------------------ */

function compareAlphabetical(a: Project, b: Project): number {
  return a.title.localeCompare(b.title);
}

function compareTopRated(a: Project, b: Project): number {
  return b.rating - a.rating || compareAlphabetical(a, b);
}

/**
 * Newest first. `publishedAt` is optional - three of the seven mock projects
 * are undated WIP builds - so undated entries are always pushed to the end,
 * and undated-vs-undated ties fall back to an alphabetical compare so the
 * order is deterministic rather than depending on array insertion order.
 */
function compareNewest(a: Project, b: Project): number {
  if (!a.publishedAt && !b.publishedAt) return compareAlphabetical(a, b);
  if (!a.publishedAt) return 1;
  if (!b.publishedAt) return -1;
  return b.publishedAt.localeCompare(a.publishedAt) || compareAlphabetical(a, b);
}

const COMPARATORS: Record<SortMode, (a: Project, b: Project) => number> = {
  "top-rated": compareTopRated,
  newest: compareNewest,
  alphabetical: compareAlphabetical,
};

/** Never mutates the input array. */
export function sortProjects(projects: Project[], mode: SortMode): Project[] {
  const comparator = COMPARATORS[mode] ?? COMPARATORS[DEFAULT_SORT];
  return [...projects].sort(comparator);
}

/* ------------------------------------------------------------------ */
/* Param parsing - garbage / missing values fall back to defaults      */
/* ------------------------------------------------------------------ */

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseCategoryParam(
  value: string | string[] | undefined,
  availableCategories: ProjectCategory[],
): CategoryFilter {
  const candidate = firstValue(value);
  if (
    candidate &&
    (availableCategories as string[]).includes(candidate)
  ) {
    return candidate as ProjectCategory;
  }
  return DEFAULT_CATEGORY;
}

export function parseSortParam(value: string | string[] | undefined): SortMode {
  const candidate = firstValue(value);
  return (SORT_MODES as readonly string[]).includes(candidate ?? "")
    ? (candidate as SortMode)
    : DEFAULT_SORT;
}

export function parseViewParam(value: string | string[] | undefined): ViewMode {
  const candidate = firstValue(value);
  return (VIEW_MODES as readonly string[]).includes(candidate ?? "")
    ? (candidate as ViewMode)
    : DEFAULT_VIEW;
}

/** Parses all three params at once from a Next.js `searchParams` prop. */
export function parseProjectSearchParams(
  raw: RawSearchParams | undefined,
  availableCategories: ProjectCategory[],
): ProjectSearchParams {
  const safe = raw ?? {};
  return {
    category: parseCategoryParam(safe[PROJECT_PARAM_KEYS.category], availableCategories),
    sort: parseSortParam(safe[PROJECT_PARAM_KEYS.sort]),
    view: parseViewParam(safe[PROJECT_PARAM_KEYS.view]),
  };
}

/* ------------------------------------------------------------------ */
/* Convenience pipeline                                                */
/* ------------------------------------------------------------------ */

/** Applies the active category filter, then the active sort mode. */
export function applyProjectFilters(
  projects: Project[],
  params: Pick<ProjectSearchParams, "category" | "sort">,
): Project[] {
  return sortProjects(filterByCategory(projects, params.category), params.sort);
}
