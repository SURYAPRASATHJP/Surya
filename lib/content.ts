import type { PortableTextBlock, TimelineEntry } from "./types";

/**
 * Presentation helpers shared by the pages. Kept out of queries.ts so the data
 * layer stays purely about fetching.
 */

/** Paragraph text of a portable-text array. Ignores marks and non-block nodes. */
export function portableTextToParagraphs(
  blocks: PortableTextBlock[] | undefined,
): string[] {
  if (!blocks) return [];
  return blocks
    .filter((b) => b._type === "block")
    .map((b) => b.children.map((c) => c.text).join(""))
    .filter((text) => text.trim().length > 0);
}

/**
 * "2020-08 - 2024-05", or "2024-08 - present" when only a start date exists.
 * Returns null for undated entries, which fall back to their yearLabel.
 */
export function formatTimelineRange(entry: TimelineEntry): string | null {
  if (!entry.startDate) return null;
  const start = entry.startDate.slice(0, 7);
  const end = entry.endDate ? entry.endDate.slice(0, 7) : "present";
  return `${start} - ${end}`;
}

/**
 * True for "https://github.com/<user>" (with or without a trailing slash) -
 * the profile root, not a repository. A project's `githubUrl` needs at least
 * one more path segment (the repo name) before it points at actual source.
 * Every project in mock-data.ts currently carries the identical profile-root
 * URL as a placeholder, so callers should treat this as "no repo link yet"
 * rather than render it as one; once real per-repo URLs land this starts
 * returning false for them with no further code change.
 */
export function isGitHubProfileRoot(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (!/(^|\.)github\.com$/.test(parsed.hostname)) return false;
  const segments = parsed.pathname.split("/").filter(Boolean);
  return segments.length <= 1;
}
