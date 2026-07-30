import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPostBySlug, getPostSlugs, getSiteSettings } from "@/lib/queries";
import { buildBlogPostingSchema } from "@/lib/seo";

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostBySlug(params.slug);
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

// Portable Text rendering lands in Phase 2.
export default async function PostPage({ params }: Props) {
  const [post, settings] = await Promise.all([
    getPostBySlug(params.slug),
    getSiteSettings(),
  ]);
  if (!post) notFound();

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
      <article className="container-page max-w-prose py-12 text-content-muted">
        <p className="font-mono text-sm text-content-faint">
          Post body rendering arrives in Phase 2.
        </p>
      </article>
    </>
  );
}
