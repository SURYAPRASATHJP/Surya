/** Shared content types. These mirror the Sanity schemas in /sanity/schemas. */

export type ProjectCategory =
  | "web"
  | "design"
  | "writing"
  | "ai"
  | "tooling"
  | "other";

export type AvailabilityStatus = "open" | "freelancing" | "unavailable";

export type SocialPlatform =
  | "github"
  | "linkedin"
  | "twitter"
  | "medium"
  | "substack"
  | "other";

export interface SanityImage {
  url: string;
  alt?: string;
}

/**
 * Minimal shape of a Sanity portable-text block - enough to render the plain
 * text of a paragraph without pulling in @portabletext/react.
 */
export interface PortableTextBlock {
  _type: "block";
  _key: string;
  style?: string;
  children: { _type: "span"; _key: string; text: string }[];
}

/**
 * One measured result for a project's Result block. `result` is the value
 * exactly as the project's own copy states it - "0.99", "99.5%" - never
 * rounded, reformatted or derived. A project with no measurement in its copy
 * has no entries, not an aspirational one.
 */
export interface EvaluationMetric {
  method: string;
  result: string;
}

export interface Project {
  _id: string;
  title: string;
  slug: string;
  description: string;
  detailedDescription?: unknown[];
  techStack: string[];
  category: ProjectCategory;
  screenshots: SanityImage[];
  liveUrl?: string;
  githubUrl?: string;
  rating: number;
  isFeatured: boolean;
  isWIP: boolean;
  isAutoImported: boolean;
  publishedAt?: string;
  /** One line on what shipped or changed. Owner-authored. */
  outcome?: string;
  evaluationMetrics?: EvaluationMetric[];
  /** "What I'd do differently". Owner-authored - no agent writes this. */
  lessonsLearned?: string;
}

export interface Post {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  coverImage?: SanityImage;
  body?: unknown[];
  publishedAt: string;
  isExternal: boolean;
  externalUrl?: string;
  externalSource?: string;
}

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
}

/** One cell of the hero proof line, e.g. "0.99" / "Macro-F1". */
export interface ProofPoint {
  value: string;
  label: string;
}

/**
 * The four facts a recruiter screens on. Optional as a whole because a wrong
 * work-authorization claim is far more expensive than an absent one - until
 * the owner supplies exact wording this stays undefined and the block that
 * renders it produces no DOM at all.
 */
export interface LookingFor {
  role: string;
  location: string;
  /** Display string, e.g. "May 2026" - not a date to be formatted. */
  startDate: string;
  workAuthorization?: string;
}

export interface SiteSettings {
  ownerName: string;
  ownerOneLiner: string;
  ownerRole?: string;
  availabilityStatus: AvailabilityStatus;
  currentlyWorkingOn?: string;
  bio?: PortableTextBlock[];
  email: string;
  phone?: string;
  location?: string;
  resumeUrl?: string;
  socialLinks: SocialLink[];
  proofPoints: ProofPoint[];
  lookingFor?: LookingFor;
  seoDescription?: string;
  ogImage?: SanityImage;
}

export interface Testimonial {
  _id: string;
  quote: string;
  personName: string;
  personRole?: string;
  personAvatar?: SanityImage;
  order: number;
}

/** @deprecated Superseded by SkillGroup. Kept so the legacy /about list works. */
export interface Skill {
  _id: string;
  name: string;
  category: "languages" | "frameworks" | "tools" | "design" | "other";
  proficiencyLevel: number;
  order: number;
}

export interface SkillGroup {
  _id: string;
  num: string;
  title: string;
  items: string[];
}

export interface Capability {
  _id: string;
  num: string;
  title: string;
  description: string;
}

export interface Faq {
  _id: string;
  question: string;
  answer: string;
  order: number;
}

export interface Certification {
  _id: string;
  name: string;
  issuer: string;
  dateEarned: string;
  credentialUrl?: string;
}

export interface TimelineEntry {
  _id: string;
  title: string;
  organization?: string;
  type: "job" | "education" | "milestone";
  /** Sort key, oldest first. Undated entries ("Now", "Next") need this. */
  order: number;
  /** Short display label, e.g. "'26", "Now", "Next". */
  yearLabel?: string;
  /** Absent on milestones that only carry a year label. */
  startDate?: string;
  endDate?: string;
  description?: string;
}

/* ------------------------------------------------------------------ */
/* GitHub (Phase 2) - see lib/github.ts                                */
/* ------------------------------------------------------------------ */

/** One day of the contribution calendar. Only ever produced from real data. */
export interface ContributionDay {
  /** YYYY-MM-DD, GitHub's own date string. */
  date: string;
  count: number;
  /** GitHub's own quartile bucket, 0 (none) to 4 (busiest). */
  level: 0 | 1 | 2 | 3 | 4;
}

export type GitHubEventKind =
  | "push"
  | "pull_request"
  | "issue"
  | "release"
  | "star"
  | "fork"
  | "create"
  | "other";

export interface GitHubActivityEvent {
  id: string;
  kind: GitHubEventKind;
  /** "owner/name" */
  repo: string;
  repoUrl: string;
  createdAt: string;
  /** Plain-text one-liner, e.g. "Pushed 3 commits". */
  summary: string;
}

/**
 * Activity is a discriminated union on `mode` because the two data sources
 * are genuinely different shapes and the UI must label them differently.
 * There is deliberately no way to get a zero-filled calendar out of this -
 * a fabricated grid would misrepresent the account.
 */
export type GitHubActivity =
  | {
      /** Real daily granularity, from the GraphQL contribution calendar. */
      mode: "calendar";
      days: ContributionDay[];
      /** Total across `days`, not the account's all-time total. */
      totalContributions: number;
      fetchedAt: string;
    }
  | {
      /** No token: real public events, no daily granularity. May be empty. */
      mode: "events";
      events: GitHubActivityEvent[];
      /** GitHub caps this feed at 300 events / 90 days and delays it ~5 min. */
      windowDays: number;
      fetchedAt: string;
    }
  | {
      mode: "unavailable";
      reason:
        | "not-configured"
        | "rate-limited"
        | "not-found"
        | "request-failed";
      fetchedAt: string;
    };

/**
 * Star and fork counts are deliberately absent: the product decision is not
 * to display them. They're read from the API response for sorting only.
 */
export interface GitHubRepo {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  homepage: string | null;
  /** Primary language only - the per-repo /languages breakdown is an N+1. */
  language: string | null;
  topics: string[];
  pushedAt: string;
  isFork: boolean;
  isArchived: boolean;
}

export interface GitHubRepoFeed {
  /** Most recently pushed first. Empty whenever `status` is not "ok". */
  repos: GitHubRepo[];
  status: "ok" | "not-configured" | "unavailable";
  fetchedAt: string;
}

/* ------------------------------------------------------------------ */
/* External blog feeds (Phase 2) - see lib/rss.ts                      */
/* ------------------------------------------------------------------ */

export type ExternalPostSource = "medium" | "substack";

/**
 * Every string here is PLAIN TEXT. `excerpt` has had all markup stripped in
 * lib/rss.ts, and nothing in this type is ever safe to pass to
 * dangerouslySetInnerHTML - the contract carries no HTML by construction.
 */
export interface ExternalPost {
  /** Stable across fetches: the feed's guid, falling back to the link. */
  id: string;
  title: string;
  excerpt: string;
  /** ISO 8601. Items without a parseable date are dropped, never defaulted. */
  publishedAt: string;
  /** Absolute http(s) URL, validated before it reaches this type. */
  url: string;
  source: ExternalPostSource;
}

/**
 * An unset feed env var is not a failure - that source is simply absent, the
 * same way an unconfigured Resend key isn't a contact-form error.
 */
export interface ExternalFeedFailure {
  source: ExternalPostSource;
  reason:
    | "invalid-url"
    | "timeout"
    | "fetch-failed"
    | "http-error"
    | "parse-failed";
  detail?: string;
}

export interface ExternalFeedResult {
  posts: ExternalPost[];
  /** For /admin. A visitor never sees these; one dead feed is not an outage. */
  failures: ExternalFeedFailure[];
  /** True when posts came from the in-process last-known-good cache. */
  servedStale: boolean;
}

export const AVAILABILITY_LABEL: Record<AvailabilityStatus, string> = {
  open: "Open to work",
  freelancing: "Available for freelance",
  unavailable: "Not currently available",
};

export const TIMELINE_TYPE_LABEL: Record<TimelineEntry["type"], string> = {
  job: "Experience",
  education: "Education",
  milestone: "Milestone",
};

export const CATEGORY_LABEL: Record<ProjectCategory, string> = {
  web: "Web",
  design: "Design",
  writing: "Writing",
  ai: "AI / ML",
  tooling: "Tooling",
  other: "Other",
};
