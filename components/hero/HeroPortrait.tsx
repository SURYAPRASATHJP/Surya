import Image from "next/image";

/**
 * The hero's signature element: an unframed alpha cut-out that bleeds past the
 * hero's bottom hairline, with a single accent rim behind the silhouette, and
 * the owner's name captioned directly beneath it.
 *
 * The rim is not decoration. The suit and shirt are near-black against the
 * dark theme's #0A0A0B ground, so without it the shoulders dissolve and the
 * portrait reads as a floating head. Both layers are static, so there is no
 * motion to gate behind prefers-reduced-motion - but the rim itself is gated
 * to dark: on a white ground the shoulders already separate on their own, and
 * the same wash reads as an odd green halo rather than depth. `dark:` isn't a
 * pattern elsewhere in this codebase (colour resolves through --accent
 * instead), but there's no token for "presence, not colour" - this is an
 * on/off decision, not a hue one, so the selector is the right tool here.
 *
 * Hero.tsx places this in the same grid row as the h1 (see the row-split
 * comment there) so the two share a top edge instead of this being bottom-
 * anchored against the text column via items-end. That changes what the
 * negative margin and translate below are proving, but not their values:
 *
 * A grid track's height is the max of its items' outer (margin-box) sizes.
 * `lg:-mb-32` (-8rem) and `lg:translate-y-3` (12px) live on *this* div, the
 * one both the image and the name caption sit inside - so they act on the
 * div's full rendered content, image plus caption, as a single unit. Call
 * the div's natural (pre-margin) content height C: the row's height is
 * `max(textColumnHeight, C - 8rem)`, and the caption's own bottom is at C
 * from the div's top. Its overflow past the row's bottom is therefore
 * `C - max(textColumnHeight, C - 8rem)`, which is `min(C - textColumnHeight,
 * 8rem)` - capped at 8rem (128px) no matter how tall C gets. That's what
 * makes it safe for the caption to sit inside this margin, not just the
 * image: adding the name's height to C cannot push the overflow past that
 * 128px ceiling, it can only make the ceiling case more or less likely to be
 * the one that applies.
 *
 * `lg:translate-y-3` (12px) then carries the ceiling case 12px past the
 * hairline, into ProofLine's own 24px top padding (`py-6` at this
 * breakpoint) - never reaching its first line of text. 128px + 12px = 140px
 * against a 128px + 24px = 152px budget, so there's a 12px margin left even
 * in the worst case, whether the div's last visible pixel belongs to the
 * image or, now, to the name below it. It used to be translate-y-8 (32px),
 * which overshot the padding by 8px and, combined with this wrapper being
 * `position: relative`, painted over "MS CS / UT KNOXVILLE" instead of
 * sitting behind it. See the `isolate` note on Hero's <section> for the
 * other half of that fix.
 */
export function HeroPortrait({ name }: { name: string }) {
  return (
    <div className="relative w-48 sm:w-72 lg:w-[30rem] lg:-mb-32 lg:translate-y-3">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden [html[data-theme='dark']_&]:block bg-[radial-gradient(45%_55%_at_50%_38%,theme(colors.accent.DEFAULT/18%),transparent_70%)]"
      />
      <Image
        src="/headshot.webp"
        alt={name}
        width={800}
        height={800}
        priority
        quality={82}
        sizes="(min-width: 1024px) 480px, (min-width: 640px) 288px, 192px"
        className="relative select-none [html[data-theme='dark']_&]:drop-shadow-[0_0_2px_theme(colors.accent.DEFAULT/60%)]"
      />
      <p className="label-mono mt-4 text-center text-content-faint">
        {name}
      </p>
    </div>
  );
}
