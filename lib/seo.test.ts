import { describe, expect, it } from "vitest";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

import { getAllProjects, getSiteSettings } from "./queries";
import {
  absoluteUrl,
  buildBlogPostingSchema,
  buildCreativeWorkSchema,
  buildPersonSchema,
  buildWebSiteSchema,
} from "./seo";
import type { Post } from "./types";

describe("absoluteUrl", () => {
  it("builds absolute URLs and tolerates a missing leading slash", () => {
    expect(absoluteUrl("/about")).toMatch(/^https?:\/\/.+\/about$/);
    expect(absoluteUrl("about")).toBe(absoluteUrl("/about"));
  });

  it("returns the bare origin with no path", () => {
    expect(absoluteUrl()).not.toMatch(/\/$/);
  });
});

describe("Person schema", () => {
  it("carries the real identity and links every social profile", async () => {
    const settings = await getSiteSettings();
    const schema = buildPersonSchema(settings);

    expect(schema["@type"]).toBe("Person");
    expect(schema.name).toBe("Surya Prasath Jayaprakash");
    expect(schema.jobTitle).toBe("GenAI & ML Engineer");
    expect(schema.email).toBe("mailto:suryawork1282@gmail.com");
    expect(schema.address).toMatchObject({ addressLocality: "San Jose, CA" });
    // sameAs must list every configured profile or Google ignores the rest.
    expect(schema.sameAs).toHaveLength(settings.socialLinks.length);
    expect(schema.sameAs.join(" ")).toContain("github.com/SURYAPRASATHJP");
  });
});

describe("WebSite schema", () => {
  it("is a WebSite rooted at the site origin", async () => {
    const schema = buildWebSiteSchema(await getSiteSettings());
    expect(schema["@type"]).toBe("WebSite");
    expect(schema.url).toBe(absoluteUrl());
  });
});

describe("CreativeWork schema", () => {
  it("describes a project with an absolute canonical URL", async () => {
    const [settings, projects] = await Promise.all([
      getSiteSettings(),
      getAllProjects(),
    ]);
    const project = projects[0];
    const schema = buildCreativeWorkSchema(project, settings);

    expect(schema["@type"]).toBe("CreativeWork");
    expect(schema.name).toBe(project.title);
    expect(schema.url).toBe(absoluteUrl(`/projects/${project.slug}`));
    expect(schema.author).toMatchObject({ name: settings.ownerName });
  });

  it("omits undefined links rather than emitting nulls", async () => {
    const [settings, projects] = await Promise.all([
      getSiteSettings(),
      getAllProjects(),
    ]);
    // The three WIP builds have no liveUrl - sameAs must not contain holes.
    for (const project of projects) {
      const { sameAs } = buildCreativeWorkSchema(project, settings);
      expect(sameAs.every(Boolean)).toBe(true);
    }
  });
});

describe("BlogPosting schema", () => {
  it("describes a post with a published date and author", async () => {
    const settings = await getSiteSettings();
    // The blog has no posts yet, so this schema-builder test uses a
    // synthetic fixture rather than depending on real content existing.
    const post: Post = {
      _id: "test-post",
      title: "Test post",
      slug: "test-post",
      excerpt: "A test post excerpt.",
      publishedAt: "2026-01-01T00:00:00Z",
      isExternal: false,
    };
    const schema = buildBlogPostingSchema(post, settings);

    expect(schema["@type"]).toBe("BlogPosting");
    expect(schema.headline).toBe(post.title);
    expect(schema.datePublished).toBe(post.publishedAt);
    expect(schema.author).toMatchObject({ name: settings.ownerName });
  });
});

describe("robots.txt", () => {
  it("still blocks /studio and /admin", () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules[0] : result.rules;
    const disallow = Array.isArray(rules.disallow)
      ? rules.disallow
      : [rules.disallow];

    expect(disallow).toContain("/studio");
    expect(disallow).toContain("/admin");
  });

  it("allows the public site and points at the sitemap", () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules[0] : result.rules;
    expect(rules.allow).toBe("/");
    expect(result.sitemap).toContain("/sitemap.xml");
  });
});

describe("sitemap.xml", () => {
  it("includes every public route", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);

    for (const route of [
      "",
      "/projects",
      "/blog",
      "/about",
      "/resume",
      "/contact",
      "/chat",
    ]) {
      expect(urls).toContain(absoluteUrl(route));
    }
  });

  it("includes every project detail page", async () => {
    const [urls, projects] = await Promise.all([
      sitemap().then((entries) => entries.map((e) => e.url)),
      getAllProjects(),
    ]);

    expect(projects).toHaveLength(7);
    for (const project of projects) {
      expect(urls).toContain(absoluteUrl(`/projects/${project.slug}`));
    }
  });

  it("never exposes /studio or /admin", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls.some((u) => u.includes("/studio"))).toBe(false);
    expect(urls.some((u) => u.includes("/admin"))).toBe(false);
  });
});
