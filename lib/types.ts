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
