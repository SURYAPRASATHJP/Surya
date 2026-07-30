"use client";

import dynamic from "next/dynamic";

// `next/dynamic` with `ssr: false` can only be called from a Client
// Component in the App Router - this wrapper exists solely so app/page.tsx
// (a Server Component) never has to become a client component itself.
const HeroParticleField = dynamic(() => import("./HeroParticleField"), {
  ssr: false,
});

export default function HeroCanvas() {
  return <HeroParticleField />;
}
