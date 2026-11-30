"use client";

import React, { forwardRef, useCallback } from "react";
import { usePointerTrack } from "@/hooks/usePointerTrack";

type CardVariant = "elevated" | "outlined";
type CardPadding = "md" | "lg";
type CardSurface = "default" | "elevated" | "overlay";
type CardFx = "none" | "glow" | "glow-border" | "grid" | "crosshair";

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  /** Visual variant. "elevated" uses shadow, "outlined" uses border only. */
  variant?: CardVariant;
  /** Internal padding preset. */
  padding?: CardPadding;
  /** Semantic surface hierarchy level. */
  surface?: CardSurface;
  /** Optional 60fps pointer-tracked micro-FX. */
  fx?: CardFx;
  /** Card header content. Rendered above children with separator. */
  header?: React.ReactNode;
  /** Card footer content. Rendered below children with separator. */
  footer?: React.ReactNode;
}

/** Merge class names, filtering falsy values */
function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

const variantStyles: Record<CardVariant, string> = {
  elevated: cn(
    "border border-[var(--color-border-default)]",
    "shadow-[var(--elevation-low)]"
  ),
  outlined: cn(
    "border border-[var(--color-border-default)]",
    "shadow-none"
  ),
};

const paddingStyles: Record<CardPadding, string> = {
  md: "p-[var(--spacing-4)]",
  lg: "p-[var(--spacing-6)]",
};

const sectionPaddingStyles: Record<CardPadding, string> = {
  md: "px-[var(--spacing-4)]",
  lg: "px-[var(--spacing-6)]",
};

const surfaceStyles: Record<CardSurface, string> = {
  default: "bg-[var(--color-background-secondary)]",
  elevated: "bg-[var(--color-surface-elevated)]",
  overlay: "bg-[var(--color-surface-overlay)]",
};

const fxStyles: Record<CardFx, string | undefined> = {
  none: undefined,
  glow: "fx-glow",
  "glow-border": "fx-glow-border",
  grid: "fx-grid",
  crosshair: "fx-crosshair",
};

/**
 * HAWK Card component.
 *
 * Renders a semantic `<article>` container with optional header, content,
 * and footer sections. Built entirely on HAWK design tokens.
 *
 * - `variant` controls visual depth (shadow vs border)
 * - `padding` controls internal spacing
 * - `surface` controls semantic surface hierarchy
 * - `fx` controls optional 60fps pointer-tracked micro-FX
 * - `header` and `footer` are optional composition slots
 * - `className` applies to the outer `<article>` element
 */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  {
    variant = "elevated",
    padding = "lg",
    surface = "default",
    fx = "none",
    header,
    footer,
    className,
    children,
    "aria-label": ariaLabel,
    ...rest
  },
  ref
) {
  const pointerRef = usePointerTrack<HTMLElement>({ disabled: fx === "none" });

  const mergedRef = useCallback(
    (node: HTMLElement | null) => {
      pointerRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [pointerRef, ref]
  );

  return (
    <article
      ref={mergedRef}
      aria-label={ariaLabel}
      className={cn(
        // Base
        "rounded-[var(--radius-lg)]",
        surfaceStyles[surface],
        "overflow-hidden",
        // Variant
        variantStyles[variant],
        // Optional Mouse FX
        fxStyles[fx],
        // Custom className
        className
      )}
      {...rest}
    >
      {/* Header */}
      {header && (
        <header
          className={cn(
            sectionPaddingStyles[padding],
            "pt-[var(--spacing-6)]",
            "pb-[var(--spacing-4)]",
            "border-b border-[var(--color-border-default)]"
          )}
        >
          {header}
        </header>
      )}

      {/* Content */}
      <div
        className={cn(
          paddingStyles[padding],
          // When header present, remove top padding (header has its own)
          header ? "pt-0" : undefined,
          // When footer present, remove bottom padding (footer has its own)
          footer ? "pb-0" : undefined
        )}
      >
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <footer
          className={cn(
            sectionPaddingStyles[padding],
            "pt-[var(--spacing-4)]",
            "pb-[var(--spacing-6)]",
            "border-t border-[var(--color-border-default)]"
          )}
        >
          {footer}
        </footer>
      )}
    </article>
  );
});
