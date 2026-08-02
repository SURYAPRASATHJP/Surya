import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import tailwindConfig from "@/tailwind.config";

/**
 * Colour has to resolve through a CSS custom property in app/globals.css, or a
 * single class stops working in both themes. That rule has been broken and
 * repaired four times - the gold activity tiers, the contact inputs, the
 * projects controls, and four raw `bg-white/[...]` values including the
 * zero-contribution cell, which is data-bearing and went invisible on white.
 * A human found every one of them by reading. ESLint sees none of it, so this
 * scans the real tree from disk instead.
 *
 * Files that git ignores are skipped, because a working tree is not a clone.
 * An ignored file is absent from a fresh checkout and from CI, so it cannot
 * affect what ships - and a guard that fails on a scratch file only the author
 * has is a guard that cries wolf and gets deleted. Do not remove this check.
 */

const REPO_ROOT = path.resolve(process.cwd());
const SCANNED_DIRS = ["app", "components", "lib"];
const SCANNED_FILES = ["tailwind.config.ts"];

/**
 * app/opengraph-image.tsx inlines the dark palette because `ImageResponse`
 * runs neither Tailwind nor CSS custom properties - there is no variable for
 * it to read at render time, and a social scraper sends no theme signal
 * anyway. It is the one sanctioned exception in the codebase and is documented
 * as such in CLAUDE.md. Do not "tidy" it out of this list; the file will just
 * start failing.
 *
 * This file is allowlisted for a duller reason: a scanner that bans a set of
 * literals has to spell those literals out, including in its own fixtures.
 */
const ALLOWLIST = new Set(["app/opengraph-image.tsx", "lib/theme-tokens.test.ts"]);

/** Tailwind's built-in palette. Project tokens are deliberately absent. */
const TAILWIND_PALETTE = [
  "slate", "gray", "zinc", "neutral", "stone", "red", "orange", "amber",
  "yellow", "lime", "green", "emerald", "teal", "cyan", "sky", "blue",
  "indigo", "violet", "purple", "fuchsia", "pink", "rose",
];

/** Every utility prefix that can carry a colour. */
const COLOUR_PREFIXES = [
  "bg", "text", "border", "ring", "fill", "stroke", "divide", "outline",
  "shadow", "from", "via", "to", "accent", "caret", "decoration",
];

const prefixes = COLOUR_PREFIXES.join("|");
const palette = TAILWIND_PALETTE.join("|");

/**
 * `(?<![\w-])` is what keeps this off prose and off longer identifiers: a
 * match has to begin where a class name plausibly begins. A variant prefix
 * ends in `:` (`group-hover:bg-white`), so those still match.
 */
const RULES: { name: string; pattern: RegExp; hint: string }[] = [
  {
    name: "hex colour",
    // Excluding a leading `&` skips numeric HTML entities such as &#8212;.
    pattern: /(?<![&\w])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g,
    hint: "use a token from app/globals.css",
  },
  {
    name: "Tailwind palette class",
    pattern: new RegExp(
      String.raw`(?<![\w-])(?:${prefixes})-(?:${palette})-(?:50|100|200|300|400|500|600|700|800|900|950)(?![\w-])`,
      "g",
    ),
    hint: "Tailwind's palette is not theme-aware; use accent/content/surface/hairline etc.",
  },
  {
    name: "bare white or black",
    // The `/[0.06]` arbitrary-opacity form is the exact shape of the bug that
    // hid the zero-contribution cell on a white background.
    pattern: new RegExp(
      String.raw`(?<![\w-])(?:${prefixes})-(?:white|black)(?:/(?:\[[^\]\s]*\]|\d{1,3}))?(?![\w-])`,
      "g",
    ),
    hint: "white and black are theme-inverted; use base/surface/elevated/line-strong",
  },
  {
    name: "colour function literal",
    // rgb(var(--accent) / <alpha-value>) is how tailwind.config.ts is supposed
    // to look, so only a non-var() argument counts.
    pattern: /\b(?:rgba?|hsla?)\(\s*(?!var\()/g,
    hint: "wrap the channels in a CSS custom property instead",
  },
];

interface Violation {
  file: string;
  line: number;
  text: string;
  rule: string;
  hint: string;
}

/**
 * Blanks comment bodies while preserving line numbering, so a comment that
 * explains which literal was removed does not itself trip the scan. Strings
 * are left alone on purpose: in TSX a class name *is* string content.
 */
function stripComments(source: string): string[] {
  let inBlock = false;

  return source.split("\n").map((line) => {
    let kept = "";
    let i = 0;

    while (i < line.length) {
      if (inBlock) {
        const close = line.indexOf("*/", i);
        if (close === -1) break;
        inBlock = false;
        i = close + 2;
        continue;
      }

      const blockStart = line.indexOf("/*", i);
      const lineStart = findLineComment(line, i);
      const next = [blockStart, lineStart].filter((at) => at !== -1).sort((a, b) => a - b)[0];

      if (next === undefined) {
        kept += line.slice(i);
        break;
      }

      kept += line.slice(i, next);
      if (next === blockStart) {
        inBlock = true;
        i = blockStart + 2;
      } else {
        break;
      }
    }

    return kept;
  });
}

/** First `//` that is not the `//` in a URL scheme. */
function findLineComment(line: string, from: number): number {
  for (let i = from; i < line.length - 1; i += 1) {
    if (line[i] !== "/" || line[i + 1] !== "/") continue;
    if (line[i - 1] === ":" || line[i - 1] === "/") continue;
    return i;
  }
  return -1;
}

function findColourLiterals(source: string, file: string): Violation[] {
  const found: Violation[] = [];

  stripComments(source).forEach((line, index) => {
    for (const rule of RULES) {
      rule.pattern.lastIndex = 0;
      let match = rule.pattern.exec(line);
      while (match !== null) {
        found.push({
          file,
          line: index + 1,
          text: match[0].trim(),
          rule: rule.name,
          hint: rule.hint,
        });
        match = rule.pattern.exec(line);
      }
    }
  });

  return found;
}

/**
 * Asks git which of `candidates` it ignores, in one call rather than one per
 * file. `git check-ignore` is asked rather than reimplemented because it is
 * the only thing that gets nested rules, negations, the global ignore file and
 * the "tracked files are never ignored" case right. Paths are relative to
 * REPO_ROOT going in, so they come back in the same form.
 */
function gitIgnoredPaths(candidates: string[]): Set<string> {
  const git = spawnSync("git", ["check-ignore", "--stdin", "-z"], {
    cwd: REPO_ROOT,
    input: candidates.join("\0"),
    encoding: "utf8",
  });

  // Exit 1 means no path matched, which is the ordinary clean case and not an
  // error. Anything else - git missing, or a tarball export that is not a
  // checkout at all - leaves us no ignore list, so scan everything rather than
  // silently skipping the tree we exist to guard.
  if (git.error || git.status === null || git.status > 1) return new Set();

  return new Set(git.stdout.split("\0").filter(Boolean));
}

function sourceFiles(): string[] {
  const found: string[] = [];

  function walk(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.tsx?$/.test(entry.name)) found.push(path.relative(REPO_ROOT, full));
    }
  }

  for (const dir of SCANNED_DIRS) walk(path.join(REPO_ROOT, dir));
  found.push(...SCANNED_FILES);

  const ignored = gitIgnoredPaths(found);

  return found.filter((file) => !ignored.has(file));
}

function report(violations: Violation[]): string {
  return violations
    .map((v) => `${v.file}:${v.line}  ${v.text}  (${v.rule} - ${v.hint})`)
    .join("\n");
}

describe("no raw colour outside app/globals.css", () => {
  const files = sourceFiles();

  it("finds the source tree it is meant to be guarding", () => {
    expect(files.length).toBeGreaterThan(20);
    expect(files.some((f) => f.endsWith("tailwind.config.ts"))).toBe(true);
  });

  it("has no raw colour in any scanned file", () => {
    const violations = files.flatMap((file) => {
      if (ALLOWLIST.has(file)) return [];
      return findColourLiterals(readFileSync(path.join(REPO_ROOT, file), "utf8"), file);
    });

    expect(report(violations)).toBe("");
  });

  it("still scans app/opengraph-image.tsx's neighbours - the allowlist is one file, not a directory", () => {
    const appFiles = files.filter((f) => f.startsWith(`app${path.sep}`));
    const scanned = appFiles.filter((f) => !ALLOWLIST.has(f));

    expect(appFiles.length - scanned.length).toBe(1);
  });
});

describe("skipping what git ignores", () => {
  const inCheckout =
    spawnSync("git", ["rev-parse", "--git-dir"], { cwd: REPO_ROOT }).status === 0;

  it("reads 'nothing matched' as a clean answer rather than a failure", () => {
    // git check-ignore exits 1 when no path matches, which is the ordinary
    // case. Read that as an error and the ignore list is thrown away wholesale.
    expect(gitIgnoredPaths(["tailwind.config.ts", "app/layout.tsx"])).toEqual(new Set());
  });

  it.skipIf(!inCheckout)("reports a path this repo really does ignore", () => {
    expect(gitIgnoredPaths([".env.local"]).has(".env.local")).toBe(true);
  });
});

describe("what the scan catches", () => {
  const cases: [string, string][] = [
    ["hex", 'const c = "#0A0A0B";'],
    ["short hex", 'const c = "#fff";'],
    ["hex with alpha", 'const c = "#0A0A0BCC";'],
    ["palette text class", '<p className="text-red-400" />'],
    ["palette bg class", '<p className="bg-slate-800" />'],
    ["palette border class", '<p className="border-zinc-200" />'],
    ["palette under a variant", '<p className="hover:ring-sky-500" />'],
    ["gradient stop", '<p className="from-emerald-500 to-teal-700" />'],
    ["bare white", '<p className="bg-white" />'],
    ["bare black text", '<p className="text-black" />'],
    ["numeric opacity", '<p className="bg-white/50" />'],
    ["arbitrary opacity", '<p className="bg-white/[0.06]" />'],
    ["arbitrary opacity under a variant", '<p className="group-hover:bg-white/[0.02]" />'],
    ["rgb literal", 'const c = "rgb(10, 10, 11)";'],
    ["rgba literal", 'const c = "rgba(10, 10, 11, 0.4)";'],
    ["hsl literal", 'const c = "hsl(166 100% 45%)";'],
    ["hsla literal", 'const c = "hsla(166, 100%, 45%, 0.4)";'],
  ];

  it.each(cases)("flags %s", (_label, source) => {
    expect(findColourLiterals(source, "fake.tsx")).not.toHaveLength(0);
  });

  it("names the file and the line so nobody has to rerun it to find the break", () => {
    const source = ["const a = 1;", "", '<p className="bg-white/[0.06]" />'].join("\n");

    expect(report(findColourLiterals(source, "components/x.tsx"))).toContain(
      "components/x.tsx:3  bg-white/[0.06]",
    );
  });
});

describe("what the scan must leave alone, or it gets deleted for crying wolf", () => {
  const cases: [string, string][] = [
    ["keyword colours", '<p className="bg-transparent fill-current stroke-inherit" />'],
    ["border width", '<p className="border-2 border-t-4" />'],
    ["fractional width", '<p className="w-1/2 h-2/3" />'],
    ["spacing", '<p className="gap-4 mt-8 px-4" />'],
    ["z-index", '<p className="z-50" />'],
    ["opacity", '<p className="opacity-60" />'],
    ["duration", '<p className="duration-300 delay-150" />'],
    ["font size tokens", '<p className="text-body-sm text-micro text-display-xl" />'],
    ["a token with a numeric-looking neighbour", '<p className="border-hairline pt-2" />'],
    ["a CSS variable", 'const c = "var(--accent)";'],
    ["channel syntax in the config", 'accent: "rgb(var(--accent) / <alpha-value>)"'],
    ["a URL fragment", '<a href="#activity" />'],
    ["an HTML numeric entity", 'expect(decode("&#8212;")).toBe("-");'],
    ["prose that contains a colour word", "// red-500 was removed from this file"],
    ["a block comment naming the literal it replaced", "/* was bg-white/[0.06], now bg-line-strong */"],
    ["a hyphenated identifier ending in a palette name", "const brandRed500 = 1;"],
  ];

  it.each(cases)("ignores %s", (_label, source) => {
    expect(findColourLiterals(source, "fake.tsx")).toEqual([]);
  });

  it("ignores every semantic token actually declared in tailwind.config.ts", () => {
    const classes = tokenNames().flatMap((token) =>
      COLOUR_PREFIXES.map((prefix) => `${prefix}-${token}`),
    );

    expect(findColourLiterals(classes.join(" "), "fake.tsx")).toEqual([]);
  });

  /**
   * The guard above is only worth anything while no project token is named
   * after a Tailwind palette colour. Add `teal` to the config and the scan
   * would start rejecting a legitimate token, so fail here instead - loudly,
   * next to the reason - rather than in a confusing false positive later.
   */
  it("keeps the project's token names disjoint from Tailwind's palette", () => {
    const collisions = tokenNames().filter((token) =>
      TAILWIND_PALETTE.includes(token.split("-")[0]),
    );

    expect(collisions).toEqual([]);
  });
});

/** Flattened colour keys from the config: `accent`, `accent-gold`, `content-faint`. */
function tokenNames(): string[] {
  const colours = tailwindConfig.theme?.extend?.colors ?? {};

  return Object.entries(colours).flatMap(([name, value]) => {
    if (typeof value === "string") return [name];
    if (value && typeof value === "object") {
      return Object.keys(value).map((key) => (key === "DEFAULT" ? name : `${name}-${key}`));
    }
    return [];
  });
}
