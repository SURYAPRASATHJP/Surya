interface LogoProps {
  className?: string;
}

/**
 * SPJ monogram, drawn as three seven-segment-style glyphs rather than set
 * type - it reads as a considered digital mark instead of initials in a box,
 * and every stroke is `currentColor` so it repaints for free across both
 * themes. Purely decorative: the wrapping link in Header carries the "Home"
 * accessible name, so this stays aria-hidden.
 */
export function Logo({ className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 40 18"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <g transform="translate(1,1)">
        {/* S */}
        <line x1="1" y1="0" x2="9" y2="0" />
        <line x1="0" y1="1" x2="0" y2="7" />
        <line x1="1" y1="8" x2="9" y2="8" />
        <line x1="10" y1="9" x2="10" y2="15" />
        <line x1="1" y1="16" x2="9" y2="16" />

        {/* P */}
        <g transform="translate(14,0)">
          <line x1="1" y1="0" x2="9" y2="0" />
          <line x1="10" y1="1" x2="10" y2="7" />
          <line x1="0" y1="1" x2="0" y2="7" />
          <line x1="1" y1="8" x2="9" y2="8" />
          <line x1="0" y1="9" x2="0" y2="15" />
        </g>

        {/* J */}
        <g transform="translate(28,0)">
          <line x1="10" y1="1" x2="10" y2="7" />
          <line x1="10" y1="9" x2="10" y2="15" />
          <line x1="1" y1="16" x2="9" y2="16" />
        </g>
      </g>
    </svg>
  );
}
