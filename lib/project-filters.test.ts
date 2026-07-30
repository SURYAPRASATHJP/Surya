import { describe, expect, it } from "vitest";

import {
  ALL_CATEGORIES,
  applyProjectFilters,
  DEFAULT_CATEGORY,
  DEFAULT_SORT,
  DEFAULT_VIEW,
  filterByCategory,
  getAvailableCategories,
  parseCategoryParam,
  parseProjectSearchParams,
  parseSortParam,
  parseViewParam,
  sortProjects,
} from "./project-filters";
import type { Project } from "./types";

function makeProject(overrides: Partial<Project> & Pick<Project, "_id">): Project {
  return {
    title: overrides._id,
    slug: overrides._id,
    description: "desc",
    techStack: [],
    category: "web",
    screenshots: [],
    rating: 0,
    isFeatured: false,
    isWIP: false,
    isAutoImported: false,
    ...overrides,
  };
}

const projects: Project[] = [
  makeProject({
    _id: "b-mid",
    title: "Bravo Mid",
    category: "ai",
    rating: 5,
    publishedAt: "2025-06-01T00:00:00Z",
  }),
  makeProject({
    _id: "a-top",
    title: "Alpha Top",
    category: "web",
    rating: 9,
    publishedAt: "2024-01-01T00:00:00Z",
  }),
  makeProject({
    _id: "c-newest",
    title: "Charlie Newest",
    category: "ai",
    rating: 3,
    publishedAt: "2026-01-01T00:00:00Z",
  }),
  makeProject({
    _id: "d-undated-1",
    title: "Delta Undated",
    category: "tooling",
    rating: 7,
    // no publishedAt - undated WIP build
  }),
  makeProject({
    _id: "e-undated-2",
    title: "Echo Undated",
    category: "tooling",
    rating: 7,
    // no publishedAt - undated WIP build, same rating as Delta for tie-break coverage
  }),
];

describe("getAvailableCategories", () => {
  it("derives only categories actually present in the data", () => {
    const categories = getAvailableCategories(projects);
    expect(categories).toEqual(["web", "ai", "tooling"]);
  });

  it("follows the canonical CATEGORY_LABEL order, not insertion order", () => {
    // "ai" appears before "web" in the fixtures above (b-mid before a-top),
    // but CATEGORY_LABEL orders web before ai.
    const categories = getAvailableCategories(projects);
    expect(categories.indexOf("web")).toBeLessThan(categories.indexOf("ai"));
  });

  it("returns an empty list for an empty project array", () => {
    expect(getAvailableCategories([])).toEqual([]);
  });

  it("never includes a category with zero matching projects", () => {
    const onlyWeb = projects.filter((p) => p.category === "web");
    expect(getAvailableCategories(onlyWeb)).toEqual(["web"]);
  });
});

describe("filterByCategory", () => {
  it("returns everything for the 'all' pseudo-category", () => {
    expect(filterByCategory(projects, ALL_CATEGORIES)).toHaveLength(
      projects.length,
    );
  });

  it("filters down to only the matching category", () => {
    const web = filterByCategory(projects, "web");
    expect(web).toHaveLength(1);
    expect(web[0].category).toBe("web");
  });

  it("returns an empty array for a category with no matches", () => {
    expect(filterByCategory(projects, "design")).toEqual([]);
  });

  it("does not mutate the input array", () => {
    const copy = [...projects];
    filterByCategory(projects, "ai");
    expect(projects).toEqual(copy);
  });
});

describe("sortProjects - top-rated", () => {
  it("sorts by rating, high to low", () => {
    const sorted = sortProjects(projects, "top-rated");
    expect(sorted.map((p) => p.rating)).toEqual([9, 7, 7, 5, 3]);
  });

  it("breaks rating ties alphabetically by title, deterministically", () => {
    const sorted = sortProjects(projects, "top-rated");
    const tied = sorted.filter((p) => p.rating === 7);
    expect(tied.map((p) => p.title)).toEqual(["Delta Undated", "Echo Undated"]);
  });

  it("does not mutate the input array", () => {
    const copy = [...projects];
    sortProjects(projects, "top-rated");
    expect(projects).toEqual(copy);
  });
});

describe("sortProjects - newest", () => {
  it("sorts dated projects newest first", () => {
    const dated = projects.filter((p) => p.publishedAt);
    const sorted = sortProjects(dated, "newest");
    expect(sorted.map((p) => p.title)).toEqual([
      "Charlie Newest",
      "Bravo Mid",
      "Alpha Top",
    ]);
  });

  it("never throws on undefined publishedAt and pushes undated entries last", () => {
    expect(() => sortProjects(projects, "newest")).not.toThrow();
    const sorted = sortProjects(projects, "newest");
    const lastTwo = sorted.slice(-2).map((p) => p.title);
    expect(lastTwo.sort()).toEqual(["Delta Undated", "Echo Undated"]);
    // dated entries all precede the undated ones
    const firstUndatedIndex = sorted.findIndex((p) => !p.publishedAt);
    expect(
      sorted.slice(0, firstUndatedIndex).every((p) => p.publishedAt),
    ).toBe(true);
  });

  it("breaks undated-vs-undated ties alphabetically, deterministically", () => {
    const sorted = sortProjects(projects, "newest");
    const undated = sorted.filter((p) => !p.publishedAt);
    expect(undated.map((p) => p.title)).toEqual([
      "Delta Undated",
      "Echo Undated",
    ]);
  });
});

describe("sortProjects - alphabetical", () => {
  it("sorts titles A to Z", () => {
    const sorted = sortProjects(projects, "alphabetical");
    expect(sorted.map((p) => p.title)).toEqual([
      "Alpha Top",
      "Bravo Mid",
      "Charlie Newest",
      "Delta Undated",
      "Echo Undated",
    ]);
  });
});

describe("sortProjects - fallback", () => {
  it("falls back to top-rated for an unrecognised mode", () => {
    // @ts-expect-error - deliberately passing an invalid mode to test the runtime guard
    const sorted = sortProjects(projects, "bogus-mode");
    expect(sorted.map((p) => p.rating)).toEqual([9, 7, 7, 5, 3]);
  });
});

describe("parseCategoryParam", () => {
  const available = getAvailableCategories(projects);

  it("accepts a known category", () => {
    expect(parseCategoryParam("ai", available)).toBe("ai");
  });

  it("falls back to 'all' for an unknown category", () => {
    expect(parseCategoryParam("design", available)).toBe(ALL_CATEGORIES);
  });

  it("falls back to 'all' when missing", () => {
    expect(parseCategoryParam(undefined, available)).toBe(DEFAULT_CATEGORY);
  });

  it("takes the first value when given an array (duplicate query keys)", () => {
    expect(parseCategoryParam(["ai", "web"], available)).toBe("ai");
  });

  it("falls back to 'all' for garbage input", () => {
    expect(parseCategoryParam("<script>", available)).toBe(ALL_CATEGORIES);
  });
});

describe("parseSortParam", () => {
  it("accepts each known sort mode", () => {
    expect(parseSortParam("top-rated")).toBe("top-rated");
    expect(parseSortParam("newest")).toBe("newest");
    expect(parseSortParam("alphabetical")).toBe("alphabetical");
  });

  it("falls back to the default for missing or garbage values", () => {
    expect(parseSortParam(undefined)).toBe(DEFAULT_SORT);
    expect(parseSortParam("oldest")).toBe(DEFAULT_SORT);
    expect(parseSortParam("")).toBe(DEFAULT_SORT);
  });
});

describe("parseViewParam", () => {
  it("accepts each known view mode", () => {
    expect(parseViewParam("grid")).toBe("grid");
    expect(parseViewParam("list")).toBe("list");
  });

  it("falls back to the default for missing or garbage values", () => {
    expect(parseViewParam(undefined)).toBe(DEFAULT_VIEW);
    expect(parseViewParam("carousel")).toBe(DEFAULT_VIEW);
  });
});

describe("parseProjectSearchParams", () => {
  const available = getAvailableCategories(projects);

  it("parses a full valid searchParams object", () => {
    expect(
      parseProjectSearchParams(
        { category: "ai", sort: "newest", view: "list" },
        available,
      ),
    ).toEqual({ category: "ai", sort: "newest", view: "list" });
  });

  it("returns all defaults for an undefined searchParams object", () => {
    expect(parseProjectSearchParams(undefined, available)).toEqual({
      category: DEFAULT_CATEGORY,
      sort: DEFAULT_SORT,
      view: DEFAULT_VIEW,
    });
  });

  it("returns all defaults for an empty object", () => {
    expect(parseProjectSearchParams({}, available)).toEqual({
      category: DEFAULT_CATEGORY,
      sort: DEFAULT_SORT,
      view: DEFAULT_VIEW,
    });
  });

  it("never throws on unexpected shapes like stray array values", () => {
    expect(() =>
      parseProjectSearchParams(
        { category: ["bogus"], sort: ["also-bogus"], view: [] },
        available,
      ),
    ).not.toThrow();
    expect(
      parseProjectSearchParams(
        { category: ["bogus"], sort: ["also-bogus"], view: [] },
        available,
      ),
    ).toEqual({
      category: DEFAULT_CATEGORY,
      sort: DEFAULT_SORT,
      view: DEFAULT_VIEW,
    });
  });
});

describe("applyProjectFilters", () => {
  it("filters then sorts in one pass", () => {
    const result = applyProjectFilters(projects, {
      category: "tooling",
      sort: "alphabetical",
    });
    expect(result.map((p) => p.title)).toEqual([
      "Delta Undated",
      "Echo Undated",
    ]);
  });

  it("applying 'all' with top-rated matches sortProjects(projects, 'top-rated')", () => {
    const result = applyProjectFilters(projects, {
      category: ALL_CATEGORIES,
      sort: "top-rated",
    });
    expect(result).toEqual(sortProjects(projects, "top-rated"));
  });
});
