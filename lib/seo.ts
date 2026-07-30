import type { Metadata } from "next";

import type { Post, Project, SiteSettings } from "./types";

/**
 * SEO helpers. Structured-data builders live here rather than inline in the
 * route files so the shapes stay consistent and testable.
 *
 * Schema types used, per PROJECT_SPEC.md section 8:
 *   Person       -> / and /about
 *   WebSite      -> /
 *   BlogPosting  -> /blog/[slug]
 *   CreativeWork -> /projects/[slug]
 */

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

/** Absolute URL for a site-relative path. Structured data requires absolute. */
export function absoluteUrl(path = ""): string {
  const base = getSiteUrl().replace(/\/$/, "");
  if (!path) return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

type RouteMetadata = Pick<
  Metadata,
  "title" | "description" | "alternates" | "openGraph" | "twitter"
>;

/**
 * Per-route metadata with canonical, Open Graph and Twitter tags.
 *
 * Next does NOT deep-merge `openGraph` - a page-level object replaces the
 * layout's entirely. Without this helper every page silently dropped the
 * layout's `siteName`, so each route must restate it.
 */
export function buildRouteMetadata(opts: {
  title: string;
  description: string;
  path: string;
  siteName: string;
  /** Title used in the OG/Twitter card, which has no title template applied. */
  cardTitle?: string;
  type?: "website" | "article" | "profile";
}): RouteMetadata {
  const { title, description, path, siteName } = opts;
  const cardTitle = opts.cardTitle ?? `${title} - ${siteName}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: cardTitle,
      description,
      url: path,
      siteName,
      type: opts.type ?? "website",
      locale: "en_US",
    },
    twitter: { card: "summary_large_image", title: cardTitle, description },
  };
}

/** Social profile URLs, used as `sameAs` on the Person node. */
function profileUrls(settings: SiteSettings): string[] {
  return (settings.socialLinks ?? []).map((link) => link.url).filter(Boolean);
}

export function buildPersonSchema(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: settings.ownerName,
    url: absoluteUrl(),
    email: settings.email ? `mailto:${settings.email}` : undefined,
    telephone: settings.phone,
    jobTitle: settings.ownerRole,
    description: settings.seoDescription ?? settings.ownerOneLiner,
    address: settings.location
      ? { "@type": "PostalAddress", addressLocality: settings.location }
      : undefined,
    sameAs: profileUrls(settings),
  };
}

export function buildWebSiteSchema(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.ownerName,
    url: absoluteUrl(),
    description: settings.seoDescription ?? settings.ownerOneLiner,
    author: { "@type": "Person", name: settings.ownerName },
  };
}

export function buildCreativeWorkSchema(
  project: Project,
  settings: SiteSettings,
) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    url: absoluteUrl(`/projects/${project.slug}`),
    description: project.description,
    dateCreated: project.publishedAt,
    keywords: project.techStack?.join(", ") || undefined,
    author: { "@type": "Person", name: settings.ownerName },
    // Only the live demo and repo are genuinely "the work itself".
    sameAs: [project.liveUrl, project.githubUrl].filter(Boolean),
  };
}

export function buildBlogPostingSchema(post: Post, settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    url: absoluteUrl(`/blog/${post.slug}`),
    description: post.excerpt,
    datePublished: post.publishedAt,
    author: { "@type": "Person", name: settings.ownerName },
  };
}
