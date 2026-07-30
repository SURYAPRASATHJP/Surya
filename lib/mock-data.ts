import type {
  Certification,
  Post,
  Project,
  SiteSettings,
  Skill,
  Testimonial,
  TimelineEntry,
} from "./types";

/**
 * Placeholder content for local development before Sanity is populated.
 * Only used when NEXT_PUBLIC_USE_MOCK_DATA is not "false".
 * Never imported by production code paths once Sanity is live.
 */

export const mockSiteSettings: SiteSettings = {
  ownerName: "Surya Prasath",
  ownerOneLiner:
    "I build web products that are fast, considered, and actually shipped.",
  ownerRole: "Full-stack developer & designer",
  availabilityStatus: "open",
  currentlyWorkingOn:
    "A RAG-powered portfolio chatbot that answers questions about my work in my own voice.",
  email: "hello@example.com",
  socialLinks: [
    { platform: "github", url: "https://github.com/SURYAPRASATHJP" },
    { platform: "linkedin", url: "https://linkedin.com/in/" },
    { platform: "twitter", url: "https://x.com/" },
  ],
  seoDescription:
    "Portfolio of Surya Prasath - full-stack developer and designer building fast, considered web products.",
};

export const mockProjects: Project[] = [
  {
    _id: "mock-project-1",
    title: "Show People",
    slug: "show-people",
    description:
      "A personal portfolio with a RAG chatbot that answers recruiter questions from my own resume and project write-ups.",
    techStack: ["Next.js", "TypeScript", "Sanity", "Supabase", "Groq"],
    category: "web",
    screenshots: [],
    githubUrl: "https://github.com/SURYAPRASATHJP/Surya",
    rating: 9,
    isFeatured: true,
    isWIP: true,
    isAutoImported: false,
    publishedAt: "2026-07-30T00:00:00Z",
  },
  {
    _id: "mock-project-2",
    title: "Ledger",
    slug: "ledger",
    description:
      "A double-entry bookkeeping engine with a typed query layer and a reconciliation UI for small teams.",
    techStack: ["TypeScript", "Postgres", "Prisma", "React"],
    category: "tooling",
    screenshots: [],
    rating: 8,
    isFeatured: true,
    isWIP: false,
    isAutoImported: false,
    publishedAt: "2026-04-12T00:00:00Z",
  },
  {
    _id: "mock-project-3",
    title: "Grain",
    slug: "grain",
    description:
      "A film-simulation photo editor that runs entirely in the browser using WebGL shaders.",
    techStack: ["WebGL", "Three.js", "React"],
    category: "design",
    screenshots: [],
    rating: 7,
    isFeatured: false,
    isWIP: false,
    isAutoImported: false,
    publishedAt: "2025-11-02T00:00:00Z",
  },
  {
    _id: "mock-project-4",
    title: "Retriever",
    slug: "retriever",
    description:
      "An evaluation harness for RAG pipelines that scores retrieval quality against a labelled question set.",
    techStack: ["Python", "pgvector", "FastAPI"],
    category: "ai",
    screenshots: [],
    rating: 8,
    isFeatured: false,
    isWIP: false,
    isAutoImported: true,
    publishedAt: "2025-08-19T00:00:00Z",
  },
];

export const mockPosts: Post[] = [
  {
    _id: "mock-post-1",
    title: "Why your RAG chatbot keeps making things up",
    slug: "rag-hallucination",
    excerpt:
      "Similarity thresholds are the guardrail most people skip, and it is the one that matters.",
    publishedAt: "2026-06-14T00:00:00Z",
    isExternal: false,
  },
  {
    _id: "mock-post-2",
    title: "Shipping is a design decision",
    slug: "shipping-is-design",
    excerpt:
      "The version you ship teaches you more than the version you polish for another month.",
    publishedAt: "2026-03-01T00:00:00Z",
    isExternal: true,
    externalUrl: "https://medium.com/",
    externalSource: "Medium",
  },
];

export const mockTestimonials: Testimonial[] = [
  {
    _id: "mock-testimonial-1",
    quote:
      "Surya took a vague brief and came back with something better than what we asked for. Twice.",
    personName: "A. Reviewer",
    personRole: "Engineering Manager",
    order: 0,
  },
];

export const mockSkills: Skill[] = [
  { _id: "s1", name: "TypeScript", category: "languages", proficiencyLevel: 5, order: 0 },
  { _id: "s2", name: "Python", category: "languages", proficiencyLevel: 4, order: 1 },
  { _id: "s3", name: "Next.js", category: "frameworks", proficiencyLevel: 5, order: 0 },
  { _id: "s4", name: "React", category: "frameworks", proficiencyLevel: 5, order: 1 },
  { _id: "s5", name: "Postgres", category: "tools", proficiencyLevel: 4, order: 0 },
  { _id: "s6", name: "Figma", category: "design", proficiencyLevel: 4, order: 0 },
];

export const mockCertifications: Certification[] = [
  {
    _id: "c1",
    name: "Placeholder Certification",
    issuer: "Issuing Body",
    dateEarned: "2025-05-01",
  },
];

export const mockTimeline: TimelineEntry[] = [
  {
    _id: "t1",
    title: "Software Engineer",
    organization: "Placeholder Co.",
    type: "job",
    order: 2,
    startDate: "2024-06-01",
    description: "Replace this with real history once Sanity is connected.",
  },
  {
    _id: "t2",
    title: "B.Tech, Computer Science",
    organization: "Placeholder University",
    type: "education",
    order: 1,
    startDate: "2020-08-01",
    endDate: "2024-05-01",
  },
];
