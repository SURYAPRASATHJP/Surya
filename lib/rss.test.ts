import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  __resetFeedCacheForTests,
  getExternalPosts,
  parseFeed,
  toPlainText,
} from "./rss";

const MEDIUM_URL = "https://medium.com/feed/@suryaprasath";
const SUBSTACK_URL = "https://suryaprasath.substack.com/feed";

function feedXml(items: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Feed</title>
    ${items}
  </channel>
</rss>`;
}

const ITEM = `
  <item>
    <title>Shipping a RAG chatbot</title>
    <link>https://medium.com/@suryaprasath/shipping-a-rag-chatbot-abc123</link>
    <guid isPermaLink="false">https://medium.com/p/abc123</guid>
    <pubDate>Wed, 30 Jul 2026 09:00:00 GMT</pubDate>
    <content:encoded><![CDATA[<p>First <strong>paragraph</strong> of the post.</p><p>Second one.</p>]]></content:encoded>
  </item>`;

function xmlResponse(xml: string, init: ResponseInit = {}): Response {
  return new Response(xml, {
    status: init.status ?? 200,
    headers: { "content-type": "application/rss+xml" },
  });
}

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  __resetFeedCacheForTests();
  vi.stubEnv("MEDIUM_RSS_URL", "");
  vi.stubEnv("SUBSTACK_RSS_URL", "");
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("toPlainText", () => {
  it("strips tags and collapses whitespace", () => {
    expect(toPlainText("<p>Hello   <em>there</em></p>\n<p>friend</p>")).toBe(
      "Hello there friend",
    );
  });

  it("drops script and style bodies entirely", () => {
    const html = "<p>Safe</p><script>alert('xss')</script><style>p{color:red}</style>";
    const text = toPlainText(html);

    expect(text).toBe("Safe");
    expect(text).not.toContain("alert");
  });

  it("leaves no angle brackets even when tags are entity-encoded", () => {
    const text = toPlainText("&lt;img src=x onerror=alert(1)&gt; caption");

    expect(text).not.toContain("<");
    expect(text).not.toContain(">");
  });

  it("decodes the entities a feed actually uses", () => {
    // This test asserts that the HTML entity &#8212; decodes to an em dash.
    // The em dash character in the expected string below is the decoded result
    // and must not be replaced with a hyphen in future sweeps.
    expect(toPlainText("<p>Tools &amp; toys &#8212; &quot;fun&quot;</p>")).toBe(
      'Tools & toys — "fun"',
    );
  });

  // A run of unclosed `<` used to make the tag pattern rescan to the end of
  // the string from every bracket: 60k of them took ~5.6s here.
  it("stays fast on a run of unclosed angle brackets", () => {
    const started = performance.now();
    const text = toPlainText("<".repeat(60_000));

    expect(performance.now() - started).toBeLessThan(1_000);
    expect(text).toBe("");
  });
});

describe("parseFeed", () => {
  it("returns plain-text title, excerpt, ISO date and link", () => {
    const [post] = parseFeed(feedXml(ITEM), "medium");

    expect(post).toEqual({
      id: "https://medium.com/p/abc123",
      title: "Shipping a RAG chatbot",
      excerpt: "First paragraph of the post. Second one.",
      publishedAt: "2026-07-30T09:00:00.000Z",
      url: "https://medium.com/@suryaprasath/shipping-a-rag-chatbot-abc123",
      source: "medium",
    });
  });

  it("exposes no HTML from the post body", () => {
    const hostile = `
      <item>
        <title><![CDATA[Post <script>alert(1)</script>]]></title>
        <link>https://example.com/post</link>
        <pubDate>Wed, 30 Jul 2026 09:00:00 GMT</pubDate>
        <content:encoded><![CDATA[<img src=x onerror="alert(1)"><p>Body</p>]]></content:encoded>
      </item>`;

    const [post] = parseFeed(feedXml(hostile), "substack");

    expect(JSON.stringify(post)).not.toMatch(/<[a-z]/i);
    expect(post.excerpt).toBe("Body");
  });

  it("truncates a long excerpt on a word boundary", () => {
    const body = `<p>${"word ".repeat(120)}</p>`;
    const item = ITEM.replace(
      /<content:encoded>[\s\S]*<\/content:encoded>/,
      `<content:encoded><![CDATA[${body}]]></content:encoded>`,
    );

    const [post] = parseFeed(feedXml(item), "medium");

    expect(post.excerpt.length).toBeLessThanOrEqual(201);
    expect(post.excerpt.endsWith("…")).toBe(true);
    expect(post.excerpt).not.toMatch(/\s…$/);
  });

  it("prefers a real description over the full body when the feed has one", () => {
    const item = ITEM.replace(
      "<pubDate>",
      "<description><![CDATA[<p>A short summary.</p>]]></description><pubDate>",
    );

    const [post] = parseFeed(feedXml(item), "substack");

    expect(post.excerpt).toBe("A short summary.");
  });

  it("handles a single-item feed, which the parser hands back unwrapped", () => {
    expect(parseFeed(feedXml(ITEM), "medium")).toHaveLength(1);
  });

  it("sorts newest first and caps the item count", () => {
    const items = Array.from({ length: 14 }, (_, i) =>
      ITEM.replace(
        "<pubDate>Wed, 30 Jul 2026 09:00:00 GMT</pubDate>",
        `<pubDate>Wed, ${String(i + 1).padStart(2, "0")} Jul 2026 09:00:00 GMT</pubDate>`,
      ).replace("abc123</link>", `abc${i}</link>`),
    ).join("");

    const posts = parseFeed(feedXml(items), "medium");

    expect(posts).toHaveLength(10);
    expect(posts[0].publishedAt > posts[1].publishedAt).toBe(true);
  });

  it("drops items whose link is not an http(s) URL", () => {
    const item = ITEM.replace(
      "<link>https://medium.com/@suryaprasath/shipping-a-rag-chatbot-abc123</link>",
      "<link>javascript:alert(1)</link>",
    );

    expect(parseFeed(feedXml(item), "medium")).toEqual([]);
  });

  it("drops items with an unparseable date rather than defaulting to now", () => {
    const item = ITEM.replace(
      "<pubDate>Wed, 30 Jul 2026 09:00:00 GMT</pubDate>",
      "<pubDate>whenever</pubDate>",
    );

    expect(parseFeed(feedXml(item), "medium")).toEqual([]);
  });

  it("throws on a document that isn't an RSS channel", () => {
    expect(() => parseFeed("<html><body>502 Bad Gateway</body></html>", "medium")).toThrow();
  });

  it("throws on truncated XML", () => {
    expect(() => parseFeed('<?xml version="1.0"?><rss><channel><item>', "medium")).toThrow();
  });

  it("shrugs off an item whose title is 60k unclosed angle brackets", () => {
    const item = ITEM.replace(
      "<title>Shipping a RAG chatbot</title>",
      `<title><![CDATA[${"<".repeat(60_000)}]]></title>`,
    );

    const started = performance.now();
    const posts = parseFeed(feedXml(item), "medium");

    expect(performance.now() - started).toBeLessThan(1_000);
    // The title strips down to nothing, and an untitled item is dropped.
    expect(posts).toEqual([]);
  });

  it("caps a single field so the rest of the item still parses", () => {
    const item = ITEM.replace(
      /<content:encoded>[\s\S]*<\/content:encoded>/,
      `<content:encoded><![CDATA[<p>Lead sentence.</p>${"padding ".repeat(50_000)}]]></content:encoded>`,
    );

    const started = performance.now();
    const [post] = parseFeed(feedXml(item), "medium");

    expect(performance.now() - started).toBeLessThan(1_000);
    expect(post.excerpt.startsWith("Lead sentence.")).toBe(true);
  });
});

describe("getExternalPosts", () => {
  it("returns nothing and calls nothing when no feed is configured", async () => {
    const feed = await getExternalPosts();

    expect(feed).toEqual({ posts: [], failures: [], servedStale: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("follows redirects, which Substack needs for custom domains", async () => {
    vi.stubEnv("SUBSTACK_RSS_URL", SUBSTACK_URL);
    // Mirrors the live behaviour: .substack.com/feed 301s to the custom
    // domain, and fetch resolves at the redirected URL.
    const redirected = xmlResponse(feedXml(ITEM));
    Object.defineProperty(redirected, "url", {
      value: "https://writing.example.com/feed",
    });
    fetchMock.mockResolvedValue(redirected);

    const feed = await getExternalPosts();

    expect(fetchMock.mock.calls[0][1].redirect).toBe("follow");
    expect(feed.posts).toHaveLength(1);
    expect(feed.posts[0].source).toBe("substack");
  });

  it("keeps one platform's posts when the other feed is dead", async () => {
    vi.stubEnv("MEDIUM_RSS_URL", MEDIUM_URL);
    vi.stubEnv("SUBSTACK_RSS_URL", SUBSTACK_URL);
    fetchMock.mockImplementation((url: string) =>
      url === MEDIUM_URL
        ? Promise.resolve(xmlResponse(feedXml(ITEM)))
        : Promise.resolve(xmlResponse("", { status: 503 })),
    );

    const feed = await getExternalPosts();

    expect(feed.posts).toHaveLength(1);
    expect(feed.failures).toEqual([
      { source: "substack", reason: "http-error", detail: "HTTP 503" },
    ]);
  });

  it("records a timeout separately from other fetch failures", async () => {
    vi.stubEnv("MEDIUM_RSS_URL", MEDIUM_URL);
    const timeout = new Error("The operation was aborted due to timeout");
    timeout.name = "TimeoutError";
    fetchMock.mockRejectedValue(timeout);

    const feed = await getExternalPosts();

    expect(feed.posts).toEqual([]);
    expect(feed.failures[0]).toMatchObject({ source: "medium", reason: "timeout" });
  });

  it("records a parse failure separately from a fetch failure", async () => {
    vi.stubEnv("MEDIUM_RSS_URL", MEDIUM_URL);
    fetchMock.mockResolvedValue(xmlResponse("<rss><channel><item>"));

    const feed = await getExternalPosts();

    expect(feed.failures[0]).toMatchObject({
      source: "medium",
      reason: "parse-failed",
    });
  });

  it("serves the last known good posts while a feed is down", async () => {
    vi.stubEnv("MEDIUM_RSS_URL", MEDIUM_URL);
    fetchMock.mockResolvedValueOnce(xmlResponse(feedXml(ITEM)));
    await getExternalPosts();

    fetchMock.mockRejectedValueOnce(new Error("ENOTFOUND"));
    const feed = await getExternalPosts();

    expect(feed.posts).toHaveLength(1);
    expect(feed.servedStale).toBe(true);
    expect(feed.failures[0]).toMatchObject({ reason: "fetch-failed" });
  });

  it("flags a misconfigured feed URL without attempting a request", async () => {
    vi.stubEnv("MEDIUM_RSS_URL", "not-a-url");

    const feed = await getExternalPosts();

    expect(feed.failures).toEqual([
      { source: "medium", reason: "invalid-url", detail: "not-a-url" },
    ]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("merges both platforms into one date-sorted list", async () => {
    vi.stubEnv("MEDIUM_RSS_URL", MEDIUM_URL);
    vi.stubEnv("SUBSTACK_RSS_URL", SUBSTACK_URL);
    const older = ITEM.replace(
      "Wed, 30 Jul 2026 09:00:00 GMT",
      "Mon, 01 Jun 2026 09:00:00 GMT",
    ).replace("abc123</link>", "older</link>");
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve(xmlResponse(feedXml(url === MEDIUM_URL ? ITEM : older))),
    );

    const feed = await getExternalPosts();

    expect(feed.posts.map((post) => post.source)).toEqual(["medium", "substack"]);
  });

  it("refuses an oversized body without parsing it, and keeps the other feed", async () => {
    vi.stubEnv("MEDIUM_RSS_URL", MEDIUM_URL);
    vi.stubEnv("SUBSTACK_RSS_URL", SUBSTACK_URL);
    // Valid XML with a real item, padded past the cap - if any of it were
    // parsed there would be a medium post in the result.
    const oversized = feedXml(`${ITEM}<!--${"pad".repeat(400_000)}-->`);
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve(
        xmlResponse(url === MEDIUM_URL ? oversized : feedXml(ITEM)),
      ),
    );

    const feed = await getExternalPosts();

    expect(feed.posts.map((post) => post.source)).toEqual(["substack"]);
    expect(feed.failures[0]).toMatchObject({
      source: "medium",
      reason: "fetch-failed",
    });
    expect(feed.failures[0].detail).toMatch(/exceeded the \d+-byte cap/);
  });

  it("rejects on a declared content-length without reading the body", async () => {
    vi.stubEnv("MEDIUM_RSS_URL", MEDIUM_URL);
    const lying = new Response(feedXml(ITEM), {
      headers: {
        "content-type": "application/rss+xml",
        "content-length": "50000000",
      },
    });
    fetchMock.mockResolvedValue(lying);

    const feed = await getExternalPosts();

    expect(feed.posts).toEqual([]);
    expect(feed.failures[0]).toMatchObject({ reason: "fetch-failed" });
    expect(lying.bodyUsed).toBe(false);
  });
});
