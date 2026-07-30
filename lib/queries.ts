import { groq } from "next-sanity";

import {
  mockCertifications,
  mockPosts,
  mockProjects,
  mockSiteSettings,
  mockSkills,
  mockTestimonials,
  mockTimeline,
} from "./mock-data";
import { getSanityClient } from "./sanity.client";
import type {
  Certification,
  Post,
  Project,
  SiteSettings,
  Skill,
  Testimonial,
  TimelineEntry,
} from "./types";

/* ------------------------------------------------------------------ */
/* GROQ queries - all Sanity queries live here, never inline in JSX.   */
/* ------------------------------------------------------------------ */

const projectFields = groq`
  _id,
  title,
  "slug": slug.current,
  description,
  detailedDescription,
  techStack,
  category,
  "screenshots": screenshots[]{ "url": asset->url, alt },
  liveUrl,
  githubUrl,
  rating,
  isFeatured,
  isWIP,
  isAutoImported,
  publishedAt
`;

const postFields = groq`
  _id,
  title,
  "slug": slug.current,
  excerpt,
  "coverImage": coverImage{ "url": asset->url, alt },
  body,
  publishedAt,
  isExternal,
  externalUrl,
  externalSource
`;

export const allProjectsQuery = groq`
  *[_type == "project"] | order(rating desc, publishedAt desc) { ${projectFields} }
`;

export const featuredProjectsQuery = groq`
  *[_type == "project" && isFeatured == true] | order(rating desc) { ${projectFields} }
`;

export const projectBySlugQuery = groq`
  *[_type == "project" && slug.current == $slug][0] { ${projectFields} }
`;

export const projectSlugsQuery = groq`*[_type == "project" && defined(slug.current)].slug.current`;

export const allPostsQuery = groq`
  *[_type == "post"] | order(publishedAt desc) { ${postFields} }
`;

export const postBySlugQuery = groq`
  *[_type == "post" && slug.current == $slug && isExternal != true][0] { ${postFields} }
`;

export const postSlugsQuery = groq`*[_type == "post" && isExternal != true && defined(slug.current)].slug.current`;

export const siteSettingsQuery = groq`
  *[_type == "siteSettings"][0] {
    ownerName,
    ownerOneLiner,
    ownerRole,
    availabilityStatus,
    currentlyWorkingOn,
    bio,
    email,
    "resumeUrl": resumeUrl.asset->url,
    socialLinks,
    seoDescription,
    "ogImage": ogImage{ "url": asset->url }
  }
`;

export const testimonialsQuery = groq`
  *[_type == "testimonial"] | order(order asc) {
    _id, quote, personName, personRole,
    "personAvatar": personAvatar{ "url": asset->url }, order
  }
`;

export const skillsQuery = groq`
  *[_type == "skill"] | order(category asc, order asc) {
    _id, name, category, proficiencyLevel, order
  }
`;

export const certificationsQuery = groq`
  *[_type == "certification"] | order(dateEarned desc) {
    _id, name, issuer, dateEarned, credentialUrl
  }
`;

export const timelineQuery = groq`
  *[_type == "timelineEntry"] | order(startDate desc) {
    _id, title, organization, type, startDate, endDate, description
  }
`;

/* ------------------------------------------------------------------ */
/* Fetchers - fall back to fixtures when Sanity is not configured.     */
/* ------------------------------------------------------------------ */

/**
 * Fixtures are authored in a readable order, not a sorted one. These mirror
 * the `order(...)` clauses in the GROQ queries above so mock mode and live
 * Sanity mode return rows in the same sequence.
 */
const byRatingDesc = (a: Project, b: Project) =>
  b.rating - a.rating ||
  (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");

const byPublishedDesc = (a: Post, b: Post) =>
  b.publishedAt.localeCompare(a.publishedAt);

async function fetchOrMock<T>(
  query: string,
  fallback: T,
  params: Record<string, unknown> = {},
): Promise<T> {
  const client = getSanityClient();
  if (!client) return fallback;
  try {
    const result = await client.fetch<T>(query, params);
    return result ?? fallback;
  } catch (error) {
    console.error("Sanity query failed, using fallback:", error);
    return fallback;
  }
}

export const getSiteSettings = () =>
  fetchOrMock<SiteSettings>(siteSettingsQuery, mockSiteSettings);

export const getAllProjects = () =>
  fetchOrMock<Project[]>(allProjectsQuery, [...mockProjects].sort(byRatingDesc));

export const getFeaturedProjects = () =>
  fetchOrMock<Project[]>(
    featuredProjectsQuery,
    mockProjects.filter((p) => p.isFeatured).sort(byRatingDesc),
  );

export const getProjectBySlug = (slug: string) =>
  fetchOrMock<Project | null>(
    projectBySlugQuery,
    mockProjects.find((p) => p.slug === slug) ?? null,
    { slug },
  );

export const getProjectSlugs = () =>
  fetchOrMock<string[]>(
    projectSlugsQuery,
    mockProjects.map((p) => p.slug),
  );

export const getAllPosts = () =>
  fetchOrMock<Post[]>(allPostsQuery, [...mockPosts].sort(byPublishedDesc));

export const getPostBySlug = (slug: string) =>
  fetchOrMock<Post | null>(
    postBySlugQuery,
    mockPosts.find((p) => p.slug === slug && !p.isExternal) ?? null,
    { slug },
  );

export const getPostSlugs = () =>
  fetchOrMock<string[]>(
    postSlugsQuery,
    mockPosts.filter((p) => !p.isExternal).map((p) => p.slug),
  );

export const getTestimonials = () =>
  fetchOrMock<Testimonial[]>(testimonialsQuery, mockTestimonials);

export const getSkills = () => fetchOrMock<Skill[]>(skillsQuery, mockSkills);

export const getCertifications = () =>
  fetchOrMock<Certification[]>(certificationsQuery, mockCertifications);

export const getTimeline = () =>
  fetchOrMock<TimelineEntry[]>(timelineQuery, mockTimeline);
