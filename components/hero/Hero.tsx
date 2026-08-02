import Link from "next/link";

import { CopyEmail } from "@/components/ui/CopyEmail";
import { portableTextToParagraphs } from "@/lib/content";
import { AVAILABILITY_LABEL, type SiteSettings } from "@/lib/types";

import { HeroPortrait } from "./HeroPortrait";

/**
 * The <h1> carries the claim, not the name. A recruiter scanning for five
 * seconds should read what he builds; the name is a caption under the
 * portrait (see HeroPortrait) rather than competing with the claim for the
 * top of the column, and the document outline follows the same order the eye
 * does - claim first, portrait and name second.
 *
 * The supporting line is the first bio paragraph rather than a second summary,
 * so the two facts worth scanning for - the hackathon win and the degree -
 * finally sit above the fold instead of inside a clamped card.
 */
export function Hero({ settings }: { settings: SiteSettings }) {
  const [intro] = portableTextToParagraphs(settings.bio);

  return (
    // isolate: the portrait's wrapper is `position: relative` (it needs to
    // contain the absolutely-positioned rim-light) and translated on lg,
    // which makes it a *positioned* descendant. Positioned descendants paint
    // in their own late phase, after every normal-flow box in the nearest
    // stacking context - without a boundary here that phase reaches past
    // this section into ProofLine, painting the bleed on top of its text
    // instead of behind it. Isolating keeps that promotion scoped to Hero,
    // so ProofLine (a later, non-positioned sibling) paints over any
    // residual overlap the way plain DOM order already implies it should.
    <section className="animate-fade-up isolate border-b border-hairline">
      {/*
       * section-loose is `py-24 sm:py-32` (component-layer). pt-6 sm:pt-8
       * here overrides only padding-top: Tailwind's utilities layer is
       * declared after components (@tailwind base/components/utilities in
       * globals.css), so a plain utility class wins over a component class
       * of equal specificity regardless of source order in the attribute.
       * padding-bottom is untouched - it still comes from section-loose's
       * own py-24/sm:py-32, which HeroPortrait's overflow arithmetic below
       * depends on.
       */}
      <div className="container-page section-loose pt-10 sm:pt-12">
        {/*
         * Split into two rows so the portrait (row 2) can share a top edge
         * with the h1 (also row 2) without inheriting the height of the pill
         * sitting above it in row 1. gap-y-0 means that split costs nothing
         * visually pre-lg or between row 1 and row 2 at lg - the
         * pill-to-h1 spacing still comes entirely from the pill's own mb-6,
         * exactly as when they shared one column.
         *
         * lg:items-start (not the default stretch) keeps each row-2 item
         * shrink-to-fit. Stretch would inflate the portrait's relative
         * wrapper to the row's full height and pull the rim-light's
         * absolute inset-0 layer past the image's own bottom edge with it.
         */}
        <div className="grid gap-y-0 lg:grid-cols-12 lg:items-start lg:gap-x-12">
          <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1">
            {/* Role and location live inside the one-liner below, so repeating
                them here would only dilute the badge. */}
            <p className="label-mono mb-6 inline-flex items-center gap-2 rounded-full border border-hairline px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-glow" />
              {AVAILABILITY_LABEL[settings.availabilityStatus]}
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-1 lg:row-start-2">
            <h1 className="text-balance text-display-xl sm:text-[3.5rem]">
              {settings.ownerOneLiner}
            </h1>

            {intro && (
              <p className="mt-6 max-w-prose text-body text-content">{intro}</p>
            )}

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/projects"
                className="inline-flex min-h-[44px] items-center rounded border border-accent/40 bg-accent/10 px-5 font-mono text-body-sm text-accent transition-all hover:bg-accent/20 hover:shadow-glow"
              >
                See the work
              </Link>
              <Link
                href="/resume"
                className="inline-flex min-h-[44px] items-center rounded border border-hairline px-5 font-mono text-body-sm text-content-muted transition-colors hover:border-accent/30 hover:text-content"
              >
                Résumé
              </Link>
            </div>

            <p className="mt-6">
              <CopyEmail email={settings.email} />
            </p>
          </div>

          {/* mt-10 stands in for the old inter-column gap below lg, where this
              stacks under the text column; lg:mt-0 drops it once the grid
              itself is what aligns this row with the h1's row. HeroPortrait
              renders the name caption itself, directly under the image, so
              it stays attached to the portrait at every breakpoint instead
              of being a separate item this wrapper has to place. */}
          <div className="mt-10 flex lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:mt-0 lg:justify-end">
            <HeroPortrait name={settings.ownerName} />
          </div>
        </div>
      </div>
    </section>
  );
}
