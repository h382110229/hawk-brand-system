"use client";

import { cn } from "@/lib/cn";

export type LogoVariant = "themed" | "classic" | "full" | "mark" | "icon";

export interface HawkLogoProps {
  /**
   * Pure geometric uppercase "H" identity across all variants (zero complex monogram, zero `<text>`):
   * - `"themed"` (default) / `"icon"`: Rounded-square H badge driven by `--brand-badge-*` CSS vars
   * - `"classic"`: Rounded-square H badge locked to classic Obsidian Gold
   * - `"mark"`: Frameless geometric H glyph driven by `--color-brand-primary`
   * - `"full"`: Horizontal lockup combining the themed H badge with a clean geometric HAWK wordmark
   */
  variant?: LogoVariant;
  width?: number;
  height?: number;
  className?: string;
}

/**
 * Pure geometric closed-path uppercase "H" glyph — shared unchanged across all 6 themes.
 * Strictly no <text> elements and zero non-letter shapes.
 */
const GEOMETRIC_H_PATH = "M17 15H24V28H40V15H47V49H40V35H24V49H17Z";

export function HawkLogo({
  variant = "themed",
  width = 48,
  height = 48,
  className,
}: HawkLogoProps) {
  if (variant === "mark") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        width={width}
        height={height}
        role="img"
        aria-label="HAWK H mark"
        data-logo-variant="mark"
        className={cn("shrink-0", className)}
      >
        <path
          d={GEOMETRIC_H_PATH}
          fill="var(--color-brand-primary, #D4AF37)"
        />
      </svg>
    );
  }

  if (variant === "full") {
    const resolvedWidth = width === height ? Math.round(height * 2.8) : width;
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 180 64"
        width={resolvedWidth}
        height={height}
        role="img"
        aria-label="HAWK full H logo"
        data-logo-variant="full"
        className={cn("shrink-0", className)}
      >
        <rect
          x="1.5"
          y="1.5"
          width="61"
          height="61"
          rx="14"
          fill="var(--brand-badge-bg, #141414)"
          stroke="var(--brand-badge-border, rgba(212, 175, 55, 0.36))"
          strokeWidth="2"
        />
        <path
          d={GEOMETRIC_H_PATH}
          fill="var(--brand-badge-fg, #D4AF37)"
        />
        <circle
          cx="51"
          cy="51"
          r="4"
          fill="var(--brand-badge-dot, #39C7B0)"
          className="fx-lake-lamp-dot"
        />
        {/* Clean geometric HAWK wordmark (pure paths, zero <text>) */}
        <g
          fill="none"
          stroke="var(--color-text-primary, #EAEAEA)"
          strokeWidth="3.6"
          strokeLinecap="butt"
          strokeLinejoin="miter"
        >
          {/* H */}
          <path d="M80 21V43M95 21V43M80 32H95" />
          {/* A */}
          <path d="M104 43L112.5 21L121 43M107.2 35.5H117.8" />
          {/* W */}
          <path d="M128 21L133.5 43L139.5 27.5L145.5 43L151 21" />
          {/* K */}
          <path d="M159 21V43M159 32L173 21M163.5 28.5L173.5 43" />
        </g>
      </svg>
    );
  }

  const isClassic = variant === "classic";
  const bg = isClassic ? "#141414" : "var(--brand-badge-bg, #141414)";
  const fg = isClassic ? "#D4AF37" : "var(--brand-badge-fg, #D4AF37)";
  const border = isClassic
    ? "rgba(212, 175, 55, 0.36)"
    : "var(--brand-badge-border, rgba(212, 175, 55, 0.36))";
  const dot = isClassic ? "#39C7B0" : "var(--brand-badge-dot, #39C7B0)";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={width}
      height={height}
      role="img"
      aria-label={`HAWK ${variant} H badge`}
      data-logo-variant={variant}
      className={cn("shrink-0", className)}
    >
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="14"
        fill={bg}
        stroke={border}
        strokeWidth="2"
      />
      <path d={GEOMETRIC_H_PATH} fill={fg} />
      <circle
        cx="51"
        cy="51"
        r="4"
        fill={dot}
        className={isClassic ? undefined : "fx-lake-lamp-dot"}
      />
    </svg>
  );
}
