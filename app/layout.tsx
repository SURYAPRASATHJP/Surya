import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";

import { Umami } from "@/components/analytics/Umami";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getSiteSettings } from "@/lib/queries";
import { getSiteUrl } from "@/lib/seo";

import "./globals.css";

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = `${settings.ownerName} - ${settings.ownerRole ?? "Portfolio"}`;
  const description = settings.seoDescription ?? settings.ownerOneLiner;

  return {
    // metadataBase makes every relative OG/Twitter image URL absolute.
    // Without it Next emits a relative path and social scrapers drop the card.
    metadataBase: new URL(getSiteUrl()),
    title: { default: title, template: `%s - ${settings.ownerName}` },
    description,
    applicationName: settings.ownerName,
    authors: [{ name: settings.ownerName }],
    creator: settings.ownerName,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: settings.ownerName,
      url: "/",
      locale: "en_US",
    },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${mono.variable} ${sans.variable}`}
      suppressHydrationWarning
    >
      {/* The theme script sets data-theme before hydration, causing a mismatch with
          server-rendered markup that lacks it. suppressHydrationWarning prevents
          React from warning about this intentional attribute mutation. */}
      <body className="flex min-h-screen flex-col">
        {/*
         * Copied verbatim from the THEME CONTRACT comment in app/globals.css -
         * do not rewrite it there or here, the two must stay identical.
         * beforeInteractive makes Next inject this into the initial HTML and
         * run it before hydration, so <html> already carries the right
         * data-theme by the time anything paints.
         */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            (function () {
              try {
                var saved = localStorage.getItem("theme");
                document.documentElement.dataset.theme =
                  saved === "light" || saved === "dark"
                    ? saved
                    : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
              } catch (e) {}
            })();
          `}
        </Script>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Umami />
      </body>
    </html>
  );
}
