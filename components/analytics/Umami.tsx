import Script from "next/script";

/**
 * Umami analytics. Privacy-first and cookie-free, which is why it was chosen -
 * no consent banner is required. See PROJECT_SPEC.md section 9.
 *
 * Renders nothing unless BOTH env vars are set, so local dev and any deploy
 * without an Umami instance stay silent rather than 404-ing on a script tag.
 */
export function Umami() {
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  const scriptUrl = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL;

  if (!websiteId || !scriptUrl) return null;

  return (
    <Script
      src={scriptUrl}
      data-website-id={websiteId}
      strategy="afterInteractive"
    />
  );
}
