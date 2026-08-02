// Import the `groq` tag from its own package, NOT from `next-sanity`.
// next-sanity re-exports it alongside its client-side surface, and pulling it
// in here dragged ~60kB of Sanity code into the shared client chunk - every
// route paid for it, including JS-light pages like /admin and /chat.
// Measured: shared First Load JS 148 kB -> 88.3 kB. See CLAUDE.md change log.
import groq from "groq";

import {
  mockCapabilities,
  mockCertifications,
  mockFaqs,
  mockPosts,
  mockProjects,
  mockSiteSettings,
  mockSkillGroups,
  mockSkills,
  mockTestimonials,
  mockTimeline,
} from "./mock-data";
import { getSanityClient } from "./sanity.client";
import type {
  Capability,
  Certification,
  Faq,
  Post,
  Project,
  SiteSettings,
  Skill,
  SkillGroup,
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
  publishedAt,
  outcome,
  evaluationMetrics,
  lessonsLearned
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
    phone,
    location,
    "resumeUrl": resumeUrl.asset->url,
    socialLinks,
    seoDescription,
    "ogImage": ogImage{ "url": asset->url },
    proofPoints,
    lookingFor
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

export const capabilitiesQuery = groq`
  *[_type == "capability"] | order(num asc) {
    _id, num, title, description
  }
`;

export const skillGroupsQuery = groq`
  *[_type == "skillGroup"] | order(num asc) {
    _id, num, title, items
  }
`;

export const faqsQuery = groq`
  *[_type == "faq"] | order(order asc) {
    _id, question, answer, order
  }
`;

/**
 * Ordered by `order`, not by date: the "Now" and "Next" entries have no
 * startDate, so a date sort would drop them to one end of the list.
 */
export const timelineQuery = groq`
  *[_type == "timelineEntry"] | order(order asc) {
    _id, title, organization, type, order, yearLabel, startDate, endDate, description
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

const byNumAsc = (a: { num: string }, b: { num: string }) =>
  a.num.localeCompare(b.num);

const byOrderAsc = (a: { order: number }, b: { order: number }) =>
  a.order - b.order;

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
  fetchOrMock<Project[]>(
    allProjectsQuery,
    [...mockProjects].sort(byRatingDesc),
  );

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

/** @deprecated Superseded by getSkillGroups. Kept for the legacy /about list. */
export const getSkills = () => fetchOrMock<Skill[]>(skillsQuery, mockSkills);

export const getSkillGroups = () =>
  fetchOrMock<SkillGroup[]>(
    skillGroupsQuery,
    [...mockSkillGroups].sort(byNumAsc),
  );

export const getCapabilities = () =>
  fetchOrMock<Capability[]>(
    capabilitiesQuery,
    [...mockCapabilities].sort(byNumAsc),
  );

export const getFaqs = () =>
  fetchOrMock<Faq[]>(faqsQuery, [...mockFaqs].sort(byOrderAsc));

export const getCertifications = () =>
  fetchOrMock<Certification[]>(certificationsQuery, mockCertifications);

export const getTimeline = () =>
  fetchOrMock<TimelineEntry[]>(
    timelineQuery,
    [...mockTimeline].sort(byOrderAsc),
  );
