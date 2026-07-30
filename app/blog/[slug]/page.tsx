import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/ui/PageHeader";
import { getPostBySlug, getPostSlugs } from "@/lib/queries";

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
  return { title: post.title, description: post.excerpt };
}

// Portable Text rendering lands in Phase 2.
export default async function PostPage({ params }: Props) {
  const post = await getPostBySlug(params.slug);
  if (!post) notFound();

  return (
    <>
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
