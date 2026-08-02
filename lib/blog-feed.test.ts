import { describe, expect, it } from "vitest";

import { externalPostToPost, mergeBlogFeed } from "./blog-feed";
import type { ExternalPost, Post } from "./types";

const ownPost: Post = {
  _id: "post-1",
  title: "Own post",
  slug: "own-post",
  publishedAt: "2026-07-01T00:00:00.000Z",
  isExternal: false,
};

const external: ExternalPost = {
  id: "https://medium.com/p/abc123",
  title: "Syndicated post",
  excerpt: "A summary.",
  publishedAt: "2026-07-15T00:00:00.000Z",
  url: "https://medium.com/@surya/syndicated-post-abc123",
  source: "medium",
};

describe("externalPostToPost", () => {
  it("maps onto the Post shape the blog page already renders", () => {
    const post = externalPostToPost(external);

    expect(post).toMatchObject({
      title: "Syndicated post",
      excerpt: "A summary.",
      isExternal: true,
      externalUrl: external.url,
      externalSource: "Medium",
    });
    expect(post.slug).toBe("medium-syndicated-post-abc123");
    expect(post.body).toBeUndefined();
  });

  it("keeps ids unique across sources sharing a guid", () => {
    const a = externalPostToPost(external);
    const b = externalPostToPost({ ...external, source: "substack" });

    expect(a._id).not.toBe(b._id);
  });
});

describe("mergeBlogFeed", () => {
  it("interleaves both sources newest first", () => {
    const merged = mergeBlogFeed([ownPost], [external]);

    expect(merged.map((post) => post.title)).toEqual(["Syndicated post", "Own post"]);
  });

  it("lets a curated Sanity post win over the same URL from RSS", () => {
    const curated: Post = {
      ...ownPost,
      _id: "post-2",
      title: "Curated version",
      isExternal: true,
      externalUrl: `${external.url}/`,
    };

    const merged = mergeBlogFeed([curated], [external]);

    expect(merged).toHaveLength(1);
    expect(merged[0].title).toBe("Curated version");
  });

  it("returns the Sanity posts unchanged when no feed is configured", () => {
    expect(mergeBlogFeed([ownPost], [])).toEqual([ownPost]);
  });

  it("returns syndicated posts when no Sanity posts exist yet", () => {
    const merged = mergeBlogFeed([], [external]);

    expect(merged).toHaveLength(1);
    expect(merged[0].title).toBe("Syndicated post");
  });

  it("returns an empty array, not undefined or a placeholder, when both sources are empty", () => {
    expect(mergeBlogFeed([], [])).toEqual([]);
  });
});
