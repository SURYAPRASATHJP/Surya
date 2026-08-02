import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/ui/PageHeader";
import { getBlogFeed } from "@/lib/blog-feed";
import { portableTextToParagraphs } from "@/lib/content";
import { buildRouteMetadata } from "@/lib/seo";
import { getSiteSettings } from "@/lib/queries";
import type { PortableTextBlock, Post } from "@/lib/types";

const TITLE = "Blog";
const DESCRIPTION =
  "Writing on building software, machine learning and shipping - own posts " +
  "and syndicated writing in one feed.";

const WORDS_PER_MINUTE = 220;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return buildRouteMetadata({
    title: TITLE,
    description: DESCRIPTION,
    path: "/blog",
    siteName: settings.ownerName,
  });
}

export default async function BlogPage() {
  const { posts, failures } = await getBlogFeed();

  // A dead feed is not the visitor's problem - the page just shows fewer
  // posts. It is the owner's problem, so it goes to the server log where the
  // admin dashboard will eventually read it from.
  if (failures.length > 0) {
    const summary = failures.map((f) => `${f.source}: ${f.reason}`).join(", ");
    console.warn(`[blog] ${failures.length} feed(s) unavailable - ${summary}`);
  }

  return (
    <>
      <PageHeader
        eyebrow="Writing"
        title="Blog"
        description="Own posts and syndicated writing in one feed."
      />
      <div className="container-page section">
        {posts.length === 0 ? (
          <EmptyFeed />
        ) : (
          <ul className="divide-y divide-hairline">
            {posts.map((post) => (
              <li key={post._id} className="group">
                <PostRow post={post} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function EmptyFeed() {
  return (
    <div className="empty-panel max-w-prose">
      <h2 className="text-subheading text-content-muted">
        Nothing published yet.
      </h2>
      <Link
        href="/projects"
        className="mt-6 inline-flex min-h-[44px] items-center rounded border border-accent/40 bg-accent/10 px-5 font-mono text-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow"
      >
        View projects →
      </Link>
    </div>
  );
}

/**
 * One feed row. External posts leave the site and are the only ones that get a
 * source badge - the rule the reader learns is "badge = this opens elsewhere".
 * Every field here is plain text, including anything sourced from RSS.
 */
function PostRow({ post }: { post: Post }) {
  const external = post.isExternal && post.externalUrl;
  const readingTime = estimateReadingTime(post.body);

  const body = (
    <>
      <div className="sm:w-24 sm:shrink-0">
        <time
          dateTime={post.publishedAt}
          className="block text-micro text-content-faint"
        >
          {formatFeedDate(post.publishedAt)}
        </time>
        {readingTime !== null && (
          <span className="mt-1 block text-micro text-content-faint">
            {readingTime} min
          </span>
        )}
      </div>
      <div className="min-w-0">
        <h2 className="text-subheading text-content group-hover:text-accent group-hover:underline group-hover:decoration-accent/40 group-hover:underline-offset-4">
          {post.title}
          {post.isExternal && (
            <span className="tag-pill ml-2.5 whitespace-nowrap border-accent-gold/30 align-middle text-accent-gold">
              {post.externalSource ?? "External"} ↗
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
          )}
        </h2>
        {post.excerpt && (
          <p className="mt-2 line-clamp-2 max-w-[62ch] text-body-sm text-content-muted">
            {post.excerpt}
          </p>
        )}
      </div>
    </>
  );

  // A row is not a card: the hover is a wash, never a lift or a border change.
  // `elevated/40` is the same wash the footer hire-strip uses, and it inverts
  // with the theme - a white tint would have been invisible in light.
  const rowClass =
    "-mx-4 flex flex-col gap-2 rounded px-4 py-7 transition-colors group-hover:bg-elevated/40 sm:flex-row sm:gap-6";

  return external ? (
    <a
      href={post.externalUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={rowClass}
    >
      {body}
    </a>
  ) : (
    <Link href={`/blog/${post.slug}`} className={rowClass}>
      {body}
    </Link>
  );
}

/** "2026 · JUN". Fixed to UTC so the string never depends on where it renders. */
function formatFeedDate(iso: string): string {
  const date = new Date(iso);
  const month = date
    .toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })
    .toUpperCase();
  return `${date.getUTCFullYear()} · ${month}`;
}

/** Null for syndicated posts - we only hold their excerpt, not their body. */
function estimateReadingTime(body: unknown[] | undefined): number | null {
  const paragraphs = portableTextToParagraphs(
    body as PortableTextBlock[] | undefined,
  );
  if (paragraphs.length === 0) return null;
  const words = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
