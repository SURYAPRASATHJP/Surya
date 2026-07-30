import { describe, expect, it } from "vitest";

import { formatTimelineRange, portableTextToParagraphs } from "./content";
import {
  getAllPosts,
  getAllProjects,
  getCapabilities,
  getFaqs,
  getFeaturedProjects,
  getProjectBySlug,
  getSiteSettings,
  getSkillGroups,
  getTimeline,
} from "./queries";
import { AVAILABILITY_LABEL } from "./types";

describe("data layer in mock mode", () => {
  it("returns site settings with a valid availability status", async () => {
    const settings = await getSiteSettings();
    expect(settings.ownerName).toBeTruthy();
    expect(Object.keys(AVAILABILITY_LABEL)).toContain(
      settings.availabilityStatus,
    );
  });

  it("returns projects sorted by rating, high to low", async () => {
    const projects = await getAllProjects();
    expect(projects.length).toBeGreaterThan(0);
    const ratings = projects.map((p) => p.rating);
    expect([...ratings].sort((a, b) => b - a)).toEqual(ratings);
  });

  it("only returns featured projects from the featured query", async () => {
    const featured = await getFeaturedProjects();
    expect(featured.every((p) => p.isFeatured)).toBe(true);
  });

  it("returns posts newest first", async () => {
    const posts = await getAllPosts();
    const dates = posts.map((p) => p.publishedAt);
    expect([...dates].sort((a, b) => b.localeCompare(a))).toEqual(dates);
  });

  it("resolves a project by slug and returns null for unknown slugs", async () => {
    const [first] = await getAllProjects();
    await expect(getProjectBySlug(first.slug)).resolves.toMatchObject({
      slug: first.slug,
    });
    await expect(getProjectBySlug("no-such-project")).resolves.toBeNull();
  });
});

describe("the owner's real content is loaded", () => {
  it("exposes the real identity and contact details", async () => {
    const settings = await getSiteSettings();
    expect(settings.ownerName).toBe("Surya Prasath Jayaprakash");
    expect(settings.ownerRole).toBe("GenAI & ML Engineer");
    expect(settings.email).toBe("suryawork1282@gmail.com");
    expect(settings.phone).toBe("+1 (865) 292-7602");
    expect(settings.location).toBe("San Jose, CA");
    expect(settings.availabilityStatus).toBe("open");
  });

  it("links out to the real GitHub and LinkedIn profiles", async () => {
    const { socialLinks } = await getSiteSettings();
    const byPlatform = Object.fromEntries(
      socialLinks.map((l) => [l.platform, l.url]),
    );
    expect(byPlatform.github).toContain("github.com/SURYAPRASATHJP");
    expect(byPlatform.linkedin).toContain(
      "linkedin.com/in/surya-prasath-jayaprakash-1a4031270",
    );
  });

  it("returns all seven projects, two of them featured", async () => {
    const projects = await getAllProjects();
    expect(projects).toHaveLength(7);
    expect(projects.filter((p) => p.isFeatured)).toHaveLength(2);
    // The flagship RAG project leads the reference ordering.
    expect(projects[0].slug).toBe("rag-powered-document-intelligence");
  });

  it("keeps project descriptions within the widened 420-char schema cap", async () => {
    const projects = await getAllProjects();
    const longest = Math.max(...projects.map((p) => p.description.length));
    expect(longest).toBeGreaterThan(280); // would have failed the old cap
    expect(longest).toBeLessThanOrEqual(420);
  });

  it("gives every project a unique slug", async () => {
    const projects = await getAllProjects();
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  });
});

describe("getCapabilities", () => {
  it("returns the six capabilities ordered by num", async () => {
    const capabilities = await getCapabilities();
    expect(capabilities).toHaveLength(6);
    expect(capabilities.map((c) => c.num)).toEqual([
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
    ]);
    expect(capabilities[0].title).toBe("RAG & Retrieval");
    expect(capabilities.every((c) => c.description.length > 0)).toBe(true);
  });
});

describe("getSkillGroups", () => {
  it("returns the seven groups ordered by num, each with items", async () => {
    const groups = await getSkillGroups();
    expect(groups).toHaveLength(7);
    const nums = groups.map((g) => g.num);
    expect([...nums].sort()).toEqual(nums);
    expect(groups.every((g) => g.items.length > 0)).toBe(true);
    expect(groups[0].title).toBe("GenAI & LLMs");
    expect(groups[0].items).toContain("LangChain");
  });
});

describe("getFaqs", () => {
  it("returns the four FAQs ordered by order", async () => {
    const faqs = await getFaqs();
    expect(faqs).toHaveLength(4);
    const orders = faqs.map((f) => f.order);
    expect([...orders].sort((a, b) => a - b)).toEqual(orders);
    expect(faqs[0].question).toBe("What roles am I targeting?");
    expect(faqs.every((f) => f.answer.length > 0)).toBe(true);
  });
});

describe("getTimeline", () => {
  it("returns all eleven merged entries", async () => {
    const timeline = await getTimeline();
    expect(timeline).toHaveLength(11);
  });

  it("sorts by order ascending, oldest first", async () => {
    const timeline = await getTimeline();
    const orders = timeline.map((e) => e.order);
    expect([...orders].sort((a, b) => a - b)).toEqual(orders);
    expect(timeline[0].yearLabel).toBe("'20");
    expect(timeline[timeline.length - 1].yearLabel).toBe("Next");
  });

  it("tolerates entries with no startDate", async () => {
    const timeline = await getTimeline();
    const undated = timeline.filter((e) => !e.startDate);
    // Milestones carry only a year label; "Now" and "Next" have no date at all.
    expect(undated.length).toBeGreaterThan(0);
    expect(undated.every((e) => e.yearLabel)).toBe(true);
    expect(undated.map((e) => e.yearLabel)).toContain("Now");
    expect(undated.map((e) => e.yearLabel)).toContain("Next");
    // Ordering still holds across the undated rows.
    const orders = timeline.map((e) => e.order);
    expect(new Set(orders).size).toBe(timeline.length);
  });

  it("keeps real date ranges on the job and education entries", async () => {
    const timeline = await getTimeline();
    const dated = timeline.filter((e) => e.startDate);
    expect(dated).toHaveLength(3);
    expect(dated.map((e) => e.type).sort()).toEqual([
      "education",
      "education",
      "job",
    ]);
    const intern = timeline.find((e) => e.organization === "ByteForza Inc.");
    expect(intern?.type).toBe("job");
    expect(formatTimelineRange(intern!)).toBe("2023-06 – 2023-07");
  });
});

describe("content helpers", () => {
  it("formats a range and returns null for undated entries", async () => {
    const timeline = await getTimeline();
    const undated = timeline.find((e) => e.yearLabel === "Now");
    expect(formatTimelineRange(undated!)).toBeNull();

    const masters = timeline.find((e) => e.title === "MS, Computer Science");
    expect(formatTimelineRange(masters!)).toBe("2024-08 – 2026-05");
  });

  it("marks an open-ended dated entry as present", () => {
    expect(
      formatTimelineRange({
        _id: "x",
        title: "Current role",
        type: "job",
        order: 99,
        startDate: "2026-01-01",
      }),
    ).toBe("2026-01 – present");
  });

  it("reads paragraphs out of the bio's portable text", async () => {
    const settings = await getSiteSettings();
    const paragraphs = portableTextToParagraphs(settings.bio);
    expect(paragraphs.length).toBeGreaterThan(0);
    expect(paragraphs[0]).toContain("AI/ML engineer focused on LLMs, RAG");
  });

  it("returns no paragraphs when there is no bio", () => {
    expect(portableTextToParagraphs(undefined)).toEqual([]);
  });
});
