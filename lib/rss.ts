/**
 * Medium / Substack RSS ingestion for the unified /blog feed.
 *
 * Two rules shape this file:
 *
 * 1. Only title, excerpt, date and link ever leave here, and every one of
 *    them is plain text. Feed bodies are third-party HTML that a compromised
 *    account could fill with markup, so instead of sanitising it we strip it
 *    to text and let React escape it. Nothing produced here may be passed to
 *    dangerouslySetInnerHTML - by the time it's a string it has no tags left.
 * 2. One dead feed must never blank /blog. Sources are fetched with
 *    Promise.allSettled, failures are recorded rather than thrown, and the
 *    last good result for a source is served while it's down.
 */

import { XMLParser, XMLValidator } from "fast-xml-parser";

import type {
  ExternalFeedFailure,
  ExternalFeedResult,
  ExternalPost,
  ExternalPostSource,
} from "./types";

const FETCH_TIMEOUT_MS = 5_000;
const EXCERPT_MAX_CHARS = 200;
const MAX_POSTS_PER_FEED = 10;

/**
 * A real Medium or Substack feed is tens of KB; the timeout alone would let a
 * hostile host stream far more than that into memory and then into the parser.
 * Anything past this is refused before a byte of it is parsed.
 */
const MAX_FEED_BYTES = 1_000_000;

/**
 * Per-field ceiling. Titles and post bodies are prose, so 20 KB is already
 * generous - the cap exists so the markup stripping below only ever runs over
 * a bounded string, whatever the feed claims a field contains.
 */
const MAX_FIELD_CHARS = 20_000;

/** Feeds move rarely; hourly matches the repo list's cadence. */
export const FEED_REVALIDATE_SECONDS = 3600;

interface FeedSource {
  source: ExternalPostSource;
  url: string;
}

/**
 * Last-known-good posts per source, so a feed going down doesn't remove
 * already-fetched posts from /blog. Same caveat as lib/rate-limit.ts: this
 * lives in one process's memory, so on Vercel a cold instance starts empty.
 * Next's own ISR cache is the real durable layer; this only covers the case
 * where a fetch fails inside an otherwise warm instance.
 */
const lastKnownGood = new Map<ExternalPostSource, ExternalPost[]>();

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: true,
  // Namespaced tags stay prefixed, so content:encoded keeps its prefix.
  removeNSPrefix: false,
});

export async function getExternalPosts(): Promise<ExternalFeedResult> {
  const sources = configuredFeeds();
  if (sources.sources.length === 0) {
    return { posts: [], failures: sources.failures, servedStale: false };
  }

  const settled = await Promise.allSettled(
    sources.sources.map((feed) => loadFeed(feed)),
  );

  const posts: ExternalPost[] = [];
  const failures = [...sources.failures];
  let servedStale = false;

  settled.forEach((outcome, index) => {
    const feed = sources.sources[index];

    if (outcome.status === "rejected") {
      // loadFeed catches its own errors, so this is a bug rather than a
      // feed being down - still not worth breaking /blog over.
      failures.push({
        source: feed.source,
        reason: "fetch-failed",
        detail: String(outcome.reason),
      });
      return;
    }

    const { posts: fetched, failure } = outcome.value;
    if (failure) {
      failures.push(failure);
      const cached = lastKnownGood.get(feed.source);
      if (cached?.length) {
        posts.push(...cached);
        servedStale = true;
      }
      return;
    }

    lastKnownGood.set(feed.source, fetched);
    posts.push(...fetched);
  });

  posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return { posts, failures, servedStale };
}

function configuredFeeds(): {
  sources: FeedSource[];
  failures: ExternalFeedFailure[];
} {
  const sources: FeedSource[] = [];
  const failures: ExternalFeedFailure[] = [];

  const candidates: { source: ExternalPostSource; raw?: string }[] = [
    { source: "medium", raw: process.env.MEDIUM_RSS_URL },
    { source: "substack", raw: process.env.SUBSTACK_RSS_URL },
  ];

  for (const { source, raw } of candidates) {
    const url = raw?.trim();
    if (!url) continue;
    if (!isHttpUrl(url)) {
      failures.push({ source, reason: "invalid-url", detail: url });
      continue;
    }
    sources.push({ source, url });
  }

  return { sources, failures };
}

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

async function loadFeed(
  feed: FeedSource,
): Promise<{ posts: ExternalPost[]; failure?: ExternalFeedFailure }> {
  let response: Response;
  try {
    response = await fetch(feed.url, {
      // Substack 301s {pub}.substack.com/feed to the publication's custom
      // domain when one is configured. Without following that redirect
      // ingestion silently returns nothing. Explicit because it matters.
      redirect: "follow",
      headers: { Accept: "application/rss+xml, application/xml, text/xml" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      next: { revalidate: FEED_REVALIDATE_SECONDS },
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return {
      posts: [],
      failure: {
        source: feed.source,
        reason: timedOut ? "timeout" : "fetch-failed",
        detail: error instanceof Error ? error.message : String(error),
      },
    };
  }

  if (!response.ok) {
    return {
      posts: [],
      failure: {
        source: feed.source,
        reason: "http-error",
        detail: `HTTP ${response.status}`,
      },
    };
  }

  let xml: string | null;
  try {
    xml = await readCappedBody(response);
  } catch (error) {
    return {
      posts: [],
      failure: {
        source: feed.source,
        reason: "fetch-failed",
        detail: error instanceof Error ? error.message : String(error),
      },
    };
  }

  if (xml === null) {
    // Reported as a fetch failure rather than a parse failure because we
    // never got a body we were willing to look at - nothing was parsed.
    return {
      posts: [],
      failure: {
        source: feed.source,
        reason: "fetch-failed",
        detail: `response exceeded the ${MAX_FEED_BYTES}-byte cap`,
      },
    };
  }

  // A feed can answer 200 with truncated XML - parse failures are their own
  // category so /admin can tell "feed is down" from "feed is broken".
  try {
    return { posts: parseFeed(xml, feed.source) };
  } catch (error) {
    return {
      posts: [],
      failure: {
        source: feed.source,
        reason: "parse-failed",
        detail: error instanceof Error ? error.message : String(error),
      },
    };
  }
}

/**
 * Reads the body up to `MAX_FEED_BYTES`, returning null once the feed goes
 * over. The stream is consumed chunk by chunk and cancelled at the ceiling, so
 * an oversized feed is never fully buffered - `response.text()` would have
 * pulled the whole thing down first and only then let us measure it.
 */
async function readCappedBody(response: Response): Promise<string | null> {
  const declared = Number(response.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_FEED_BYTES) return null;

  if (!response.body) {
    const body = await response.text();
    return body.length > MAX_FEED_BYTES ? null : body;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let xml = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;

    bytes += value.byteLength;
    if (bytes > MAX_FEED_BYTES) {
      await reader.cancel();
      return null;
    }
    xml += decoder.decode(value, { stream: true });
  }

  return xml + decoder.decode();
}

/** Exported for tests: turns raw feed XML into the plain-text post contract. */
export function parseFeed(
  xml: string,
  source: ExternalPostSource,
): ExternalPost[] {
  // XMLParser is lenient - it happily "parses" a truncated document by
  // closing the dangling tags, which would look like an empty feed rather
  // than a broken one. Validate first so that case is reported honestly.
  const validation = XMLValidator.validate(xml);
  if (validation !== true) {
    throw new Error(validation.err.msg);
  }

  const parsed = parser.parse(xml) as Record<string, unknown>;
  const channel = (parsed?.rss as { channel?: unknown } | undefined)?.channel;
  const items = toArray((channel as { item?: unknown } | undefined)?.item);

  if (items.length === 0 && !channel) {
    throw new Error("no RSS channel in document");
  }

  return items
    .map((item) => toExternalPost(item, source))
    .filter((post): post is ExternalPost => post !== null)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, MAX_POSTS_PER_FEED);
}

function toExternalPost(
  raw: unknown,
  source: ExternalPostSource,
): ExternalPost | null {
  if (typeof raw !== "object" || raw === null) return null;
  const item = raw as Record<string, unknown>;

  const link = textOf(item.link);
  // The link becomes an href, so anything that isn't plain http(s) - a
  // javascript: URL, say - is dropped rather than rendered.
  if (!link || !isHttpUrl(link)) return null;

  const title = toPlainText(textOf(item.title));
  if (!title) return null;

  const publishedAt = toIsoDate(
    textOf(item.pubDate) ||
      textOf(item["dc:date"]) ||
      textOf(item.published) ||
      textOf(item.updated),
  );
  // An item with no readable date can't be placed in a date-sorted feed, and
  // defaulting it to "now" would push stale posts to the top.
  if (!publishedAt) return null;

  const description = toPlainText(textOf(item.description));
  const body = description || toPlainText(textOf(item["content:encoded"]));

  return {
    id: textOf(item.guid) || link,
    title,
    excerpt: truncate(body, EXCERPT_MAX_CHARS),
    publishedAt,
    url: link,
    source,
  };
}

function toArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  // fast-xml-parser collapses a single <item> to an object, not an array.
  return value === undefined || value === null ? [] : [value];
}

/**
 * Feed values arrive as strings, numbers, or objects when the tag carried
 * attributes or CDATA alongside text (`{ "#text": "...", "@_isPermaLink": ... }`).
 *
 * Every field the parser hands us comes through here, which makes it the one
 * place to bound field length before any of it reaches the markup stripping.
 */
function textOf(value: unknown): string {
  if (typeof value === "string") return value.slice(0, MAX_FIELD_CHARS);
  if (typeof value === "number") return String(value);
  if (typeof value === "object" && value !== null) {
    const text = (value as Record<string, unknown>)["#text"];
    if (typeof text === "string") return text.slice(0, MAX_FIELD_CHARS);
    if (typeof text === "number") return String(text);
  }
  return "";
}

const ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
};

/**
 * Strips markup to text. Tags are removed after entity decoding as well as
 * before it, so an encoded `&lt;script&gt;` can't survive as literal angle
 * brackets in the output.
 *
 * The tag patterns exclude `<` as well as `>`. With `[^>]*` a run of unclosed
 * `<` characters made every one of them scan to the end of the string, which
 * turned a 60 KB feed into seconds of CPU; excluding `<` stops each attempt at
 * the next bracket and keeps the pass linear.
 */
export function toPlainText(html: string): string {
  if (!html) return "";
  return html
    .replace(/<(script|style)\b[^<>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^<>]*>/g, " ")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number(code)),
    )
    .replace(/&[a-z]+;/gi, (entity) => ENTITIES[entity.toLowerCase()] ?? " ")
    .replace(/<[^<>]*>/g, " ")
    .replace(/[<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

function toIsoDate(value: string): string {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString();
}

/** Test-only: clears the last-known-good cache between cases. */
export function __resetFeedCacheForTests(): void {
  lastKnownGood.clear();
}
