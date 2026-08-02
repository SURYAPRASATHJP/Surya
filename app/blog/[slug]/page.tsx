import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPostBySlug, getPostSlugs, getSiteSettings } from "@/lib/queries";
import { buildBlogPostingSchema } from "@/lib/seo";
import type { PortableTextComponents } from "@portabletext/react";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Post.body is `unknown[]` in lib/types.ts - Sanity's own block shape, minus the ceremony of pulling in @portabletext/types as a direct dependency for one cast. */
type PortableTextValue = { _type: string; _key?: string }[];

/** Only http(s) may reach an anchor - a `javascript:` href in post content must not render as a link. */
function isSafeHref(href: string): boolean {
  try {
    const url = new URL(href, "https://placeholder.invalid");
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

const portableTextComponents: PortableTextComponents = {
  block: {
    h1: ({ children }) => (
      <h2 className="section-heading mt-10 first:mt-0">{children}</h2>
    ),
    h2: ({ children }) => (
      <h2 className="section-heading mt-10 first:mt-0">{children}</h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-8 font-mono text-subheading text-content first:mt-0">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="mt-6 font-mono text-body text-content first:mt-0">
        {children}
      </h4>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-accent/30 pl-4 text-content-muted">
        {children}
      </blockquote>
    ),
    normal: ({ children }) => (
      <p className="text-body text-content">{children}</p>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc space-y-2 pl-5 text-body text-content">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal space-y-2 pl-5 text-body text-content">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li>{children}</li>,
    number: ({ children }) => <li>{children}</li>,
  },
  marks: {
    strong: ({ children }) => (
      <strong className="font-semibold text-content">{children}</strong>
    ),
    em: ({ children }) => <em>{children}</em>,
    code: ({ children }) => (
      <code className="rounded border border-hairline bg-surface/60 px-1.5 py-0.5 font-mono text-body-sm text-accent-gold">
        {children}
      </code>
    ),
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : "";
      if (!href || !isSafeHref(href)) return <>{children}</>;
      const isExternal = /^https?:\/\//i.test(href);
      return (
        <a
          href={href}
          className="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
          {...(isExternal
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {children}
        </a>
      );
    },
  },
  types: {
    image: ({ value }) => {
      const url = typeof value?.url === "string" ? value.url : null;
      if (!url) return null;
      const alt = typeof value?.alt === "string" ? value.alt : "";
      return (
        // Dimensions are unknown at author time, which next/image requires up front.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={alt}
          loading="lazy"
          className="rounded-lg border border-hairline"
        />
      );
    },
  },
};

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post not found" };

  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      type: "article",
      publishedTime: post.publishedAt,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPostBySlug(slug),
    getSiteSettings(),
  ]);
  if (!post) notFound();

  const body = post.body;
  // Dynamic per-route import: this dependency should only ship in the
  // /blog/[slug] server bundle, not get pulled into a shared chunk the way
  // next-sanity's client exports once were (see CLAUDE.md's change log).
  const { PortableText } = body?.length
    ? await import("@portabletext/react")
    : { PortableText: null };

  return (
    <>
      <JsonLd schema={buildBlogPostingSchema(post, settings)} />

      <PageHeader
        eyebrow={new Date(post.publishedAt).toLocaleDateString("en-GB", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })}
        title={post.title}
        description={post.excerpt}
      />
      {PortableText && body && (
        <article className="container-page section">
          <div className="max-w-prose space-y-5">
            <PortableText
              value={body as unknown as PortableTextValue}
              components={portableTextComponents}
            />
          </div>
        </article>
      )}
    </>
  );
}
