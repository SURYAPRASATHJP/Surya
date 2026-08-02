import type { Config } from "tailwindcss";

/**
 * Colour resolves through CSS custom properties so one class works in both
 * themes: `bg-surface` is `rgb(var(--surface) / 1)`, and only the variable
 * changes when the theme flips. The variables hold space-separated channels
 * rather than hex so Tailwind's `/40` opacity modifiers keep working - the
 * codebase leans on those heavily (bg-surface/60, border-accent/30, and the
 * whole GitHub activity ramp).
 *
 * The values themselves, both palettes, live in app/globals.css. Nothing here
 * should ever be a literal colour again.
 */
const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Accent discipline, enforceable in review and unchanged since Phase 2 -
        // only the hues moved:
        //   accent = action (things you can do)
        //   gold   = proof  (things he has done)
        //   warm   = fault  (things that went wrong)
        // An accent outside its job is a review comment, not a taste call.
        //
        // One owner-granted exception, 2026-08-02: the GitHub contribution grid
        // and its count are accent, not gold, so the graph reads the way
        // GitHub's own does. See barTone in components/github/ContributionGrid.tsx.
        base: "rgb(var(--base) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        elevated: "rgb(var(--elevated) / <alpha-value>)",
        accent: {
          DEFAULT: "rgb(var(--accent) / <alpha-value>)",
          warm: "rgb(var(--accent-warm) / <alpha-value>)",
          gold: "rgb(var(--accent-gold) / <alpha-value>)",
        },
        // Error *text* is a separate value from accent-warm: the fault colour is
        // tuned to read as a mark at border weight, which is a lower bar than
        // AA body copy.
        error: "rgb(var(--error) / <alpha-value>)",
        content: {
          DEFAULT: "rgb(var(--content) / <alpha-value>)",
          muted: "rgb(var(--content-muted) / <alpha-value>)",
          faint: "rgb(var(--content-faint) / <alpha-value>)",
        },
        // Quiet divider between two pieces of the same surface. Deliberately
        // below the 3:1 in SC 1.4.11 - it is decoration, not a boundary anyone
        // has to see to operate a control.
        hairline: "rgb(var(--hairline) / <alpha-value>)",
        // The 3:1 sibling, for anything whose edge *is* the control: text
        // inputs, selects, checkboxes.
        "line-strong": "rgb(var(--line-strong) / <alpha-value>)",
      },
      fontSize: {
        // Named rungs so a heading is never smaller than the copy beneath it.
        // Desktop steps are per-call-site: sm:text-[4.5rem] / sm:text-[3rem] /
        // sm:text-[1.75rem] - those only override size, so the tracking, leading
        // and weight bundled here survive the breakpoint.
        "display-xl": [
          "2.5rem",
          { lineHeight: "0.95", letterSpacing: "-0.03em", fontWeight: "800" },
        ],
        "display-l": [
          "2rem",
          { lineHeight: "1", letterSpacing: "-0.03em", fontWeight: "700" },
        ],
        heading: [
          "1.375rem",
          { lineHeight: "1.15", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        subheading: [
          "1.0625rem",
          { lineHeight: "1.3", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
        body: ["1rem", { lineHeight: "1.65" }],
        "body-sm": ["0.9375rem", { lineHeight: "1.6" }],
        // Mono display type wants negative tracking; mono micro-type wants positive.
        label: ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.18em", fontWeight: "500" }],
        micro: ["0.6875rem", { lineHeight: "1.4", letterSpacing: "0.06em", fontWeight: "500" }],
      },
      fontFamily: {
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        // Both are theme-swapped, because a blur that reads as light on black
        // reads as dirt on white. See the --shadow-* definitions in globals.css.
        glow: "var(--shadow-glow)",
        lift: "var(--shadow-lift)",
      },
      // Split names: a shared `grid` key made backgroundImage and backgroundSize
      // both emit `.bg-grid`, so only one of the two could ever apply.
      backgroundImage: {
        "grid-lines":
          "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-48": "48px 48px",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        // Entrance only. No looping background animations (see CLAUDE.md).
        "fade-up": "fade-up 420ms cubic-bezier(0.16, 1, 0.3, 1) both",
      },
      maxWidth: {
        prose: "68ch",
      },
    },
  },
  plugins: [],
};

export default config;
