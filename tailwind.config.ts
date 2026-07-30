import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Charcoal dark theme - never pure black. Fixed theme, no light mode.
        base: "#1a1a2e",
        surface: "#16213e",
        elevated: "#0f3460",
        accent: {
          DEFAULT: "#00d9ff", // cyan - primary CTA / link
          soft: "#5eead4",
          warm: "#e94560", // arc-reactor red, used sparingly
          gold: "#f0b429",
        },
        content: {
          DEFAULT: "#eaeaea",
          muted: "#9ca3af",
          faint: "#6b7280",
        },
        hairline: "rgba(255,255,255,0.08)",
      },
      fontFamily: {
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 24px -4px rgba(0, 217, 255, 0.35)",
        "glow-soft": "0 0 40px -12px rgba(0, 217, 255, 0.25)",
        lift: "0 12px 32px -12px rgba(0, 0, 0, 0.6)",
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "48px 48px",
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
