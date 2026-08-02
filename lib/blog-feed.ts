/**
 * The unified /blog feed: Sanity posts plus syndicated Medium/Substack posts
 * in one date-sorted list, shaped as `Post` so the page renders both the same
 * way. Sanity stays authoritative - a post curated there wins over the same
 * URL arriving from RSS.
 */

import { getAllPosts } from "./queries";
import { getExternalPosts } from "./rss";
import type {
  ExternalFeedFailure,
  ExternalPost,
  ExternalPostSource,
  Post,
} from "./types";

const SOURCE_LABEL: Record<ExternalPostSource, string> = {
  medium: "Medium",
  substack: "Substack",
};

export async function getBlogFeed(): Promise<{
  posts: Post[];
  failures: ExternalFeedFailure[];
}> {
  const [ownPosts, external] = await Promise.all([
    getAllPosts(),
    getExternalPosts(),
  ]);

  return {
    posts: mergeBlogFeed(ownPosts, external.posts),
    failures: external.failures,
  };
}

export function mergeBlogFeed(
  ownPosts: Post[],
  external: ExternalPost[],
): Post[] {
  const curatedUrls = new Set(
    ownPosts
      .map((post) => post.externalUrl)
      .filter((url): url is string => Boolean(url))
      .map(normaliseUrl),
  );

  const syndicated = external
    .filter((post) => !curatedUrls.has(normaliseUrl(post.url)))
    .map(externalPostToPost);

  return [...ownPosts, ...syndicated].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
}

export function externalPostToPost(post: ExternalPost): Post {
  return {
    _id: `external:${post.source}:${post.id}`,
    title: post.title,
    // External posts have no page of their own (/blog/[slug] 404s them on
    // purpose); this only has to be stable and unique.
    slug: `${post.source}-${slugFromUrl(post.url)}`,
    excerpt: post.excerpt,
    publishedAt: post.publishedAt,
    isExternal: true,
    externalUrl: post.url,
    externalSource: SOURCE_LABEL[post.source],
  };
}

function normaliseUrl(url: string): string {
  return url.trim().replace(/\/+$/, "").toLowerCase();
}

function slugFromUrl(url: string): string {
  const path = url.split("?")[0].replace(/\/+$/, "");
  const lastSegment = path.slice(path.lastIndexOf("/") + 1);
  return (
    lastSegment
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "post"
  );
}
