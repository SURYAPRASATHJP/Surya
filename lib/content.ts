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
 * "2020-08 – 2024-05", or "2024-08 – present" when only a start date exists.
 * Returns null for undated entries, which fall back to their yearLabel.
 */
export function formatTimelineRange(entry: TimelineEntry): string | null {
  if (!entry.startDate) return null;
  const start = entry.startDate.slice(0, 7);
  const end = entry.endDate ? entry.endDate.slice(0, 7) : "present";
  return `${start} – ${end}`;
}
