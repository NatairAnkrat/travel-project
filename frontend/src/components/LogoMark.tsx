/**
 * Travello's icon mark: a paper-plane glyph on a rounded accent badge.
 * Pure inline SVG (no image asset) so it stays crisp at any size and
 * follows the accent color automatically in both light and dark mode
 * via the .logo-mark CSS rules in index.css.
 */
export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={`logo-mark${className ? ` ${className}` : ''}`}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" />
      <g className="glyph" transform="translate(9,9)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="22 2 15 22 11 13 2 9 22 2" />
        <line x1="22" y1="2" x2="11" y2="13" />
      </g>
    </svg>
  )
}
