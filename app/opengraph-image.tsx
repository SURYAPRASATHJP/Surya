import { ImageResponse } from "next/og";

import { getSiteSettings } from "@/lib/queries";

/**
 * Default Open Graph image for every route, generated from site settings so it
 * works without the owner uploading an image file. Routes that want their own
 * card can export their own opengraph-image; this is the inherited fallback.
 *
 * Deliberately uses no custom font: loading JetBrains Mono here would mean a
 * network fetch at render time, and a missing font would fail the whole image.
 * Social scrapers get no theme signal, so this is pinned to the dark palette
 * rather than following the visitor's `data-theme` - there is no visitor.
 * The hex values are inlined because ImageResponse does not run Tailwind or
 * read CSS custom properties; this is the one place in the codebase raw hex
 * is the documented, legitimate choice. They mirror the dark `:root` block
 * in app/globals.css, not tailwind.config.ts.
 */
export const alt = "Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BASE = "#0A0A0B";
const SURFACE = "#141416";
const ACCENT = "#00E5B0";
const TEXT = "#EDEDEF";
const MUTED = "#A1A1A8";

export default async function OpengraphImage() {
  const settings = await getSiteSettings();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: BASE,
          padding: 72,
          border: `1px solid ${SURFACE}`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              color: ACCENT,
              fontSize: 24,
              letterSpacing: 4,
              textTransform: "uppercase",
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 999,
                background: ACCENT,
              }}
            />
            {settings.ownerRole ?? "Portfolio"}
          </div>

          <div
            style={{
              marginTop: 28,
              fontSize: 76,
              fontWeight: 700,
              color: TEXT,
              lineHeight: 1.05,
              letterSpacing: -2,
            }}
          >
            {settings.ownerName}
          </div>

          <div
            style={{
              marginTop: 28,
              fontSize: 30,
              color: MUTED,
              lineHeight: 1.4,
              maxWidth: 900,
            }}
          >
            {settings.ownerOneLiner}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 24,
            color: MUTED,
            borderTop: `1px solid ${SURFACE}`,
            paddingTop: 28,
          }}
        >
          <div style={{ display: "flex" }}>{settings.email}</div>
          {settings.location && (
            <div style={{ display: "flex" }}>{settings.location}</div>
          )}
        </div>
      </div>
    ),
    size,
  );
}
