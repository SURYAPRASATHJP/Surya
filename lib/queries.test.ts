import { describe, expect, it } from "vitest";

import {
  getAllPosts,
  getAllProjects,
  getFeaturedProjects,
  getProjectBySlug,
  getSiteSettings,
} from "./queries";
import { AVAILABILITY_LABEL } from "./types";

describe("data layer in mock mode", () => {
  it("returns site settings with a valid availability status", async () => {
    const settings = await getSiteSettings();
    expect(settings.ownerName).toBeTruthy();
    expect(Object.keys(AVAILABILITY_LABEL)).toContain(
      settings.availabilityStatus,
    );
  });

  it("returns projects sorted by rating, high to low", async () => {
    const projects = await getAllProjects();
    expect(projects.length).toBeGreaterThan(0);
    const ratings = projects.map((p) => p.rating);
    expect([...ratings].sort((a, b) => b - a)).toEqual(ratings);
  });

  it("only returns featured projects from the featured query", async () => {
    const featured = await getFeaturedProjects();
    expect(featured.every((p) => p.isFeatured)).toBe(true);
  });

  it("returns posts newest first", async () => {
    const posts = await getAllPosts();
    const dates = posts.map((p) => p.publishedAt);
    expect([...dates].sort((a, b) => b.localeCompare(a))).toEqual(dates);
  });

  it("resolves a project by slug and returns null for unknown slugs", async () => {
    const [first] = await getAllProjects();
    await expect(getProjectBySlug(first.slug)).resolves.toMatchObject({
      slug: first.slug,
    });
    await expect(getProjectBySlug("no-such-project")).resolves.toBeNull();
  });
});
