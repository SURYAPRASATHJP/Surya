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
  bio?: unknown[];
  email: string;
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

export interface Skill {
  _id: string;
  name: string;
  category: "languages" | "frameworks" | "tools" | "design" | "other";
  proficiencyLevel: number;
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
  startDate: string;
  endDate?: string;
  description?: string;
}

export const AVAILABILITY_LABEL: Record<AvailabilityStatus, string> = {
  open: "Open to work",
  freelancing: "Available for freelance",
  unavailable: "Not currently available",
};

export const CATEGORY_LABEL: Record<ProjectCategory, string> = {
  web: "Web",
  design: "Design",
  writing: "Writing",
  ai: "AI / ML",
  tooling: "Tooling",
  other: "Other",
};
