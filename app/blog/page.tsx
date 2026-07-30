import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/ui/PageHeader";
import { getAllPosts } from "@/lib/queries";

const TITLE = "Blog";
const DESCRIPTION =
  "Writing on building software, machine learning and shipping - own posts " +
  "and syndicated writing in one feed.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/blog",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

// Phase 2 adds the Medium/Substack RSS merge.
export default async function BlogPage() {
  const posts = await getAllPosts();

  return (
    <>
      <PageHeader
        eyebrow="Writing"
        title="Blog"
        description="Own posts and syndicated writing in one feed."
      />
      <div className="container-page py-12">
        <ul className="divide-y divide-hairline">
          {posts.map((post) => {
            const label = post.isExternal
              ? (post.externalSource ?? "External")
              : "Own";
            const inner = (
              <>
                <div className="flex items-center gap-3">
                  <span className="label-mono">{label}</span>
                  <time
                    dateTime={post.publishedAt}
                    className="font-mono text-xs text-content-faint"
                  >
                    {new Date(post.publishedAt).toLocaleDateString("en-GB", {
                      year: "numeric",
                      month: "short",
                    })}
                  </time>
                </div>
                <h2 className="mt-2 text-base font-semibold group-hover:text-accent">
                  {post.title}
                </h2>
                {post.excerpt && (
                  <p className="mt-1.5 max-w-prose text-sm text-content-muted">
                    {post.excerpt}
                  </p>
                )}
              </>
            );

            return (
              <li key={post._id} className="group py-6 first:pt-0">
                {post.isExternal && post.externalUrl ? (
                  <a
                    href={post.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    {inner}
                  </a>
                ) : (
                  <Link href={`/blog/${post.slug}`} className="block">
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
