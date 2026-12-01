"use client";

import React, { forwardRef } from "react";

export type BadgeVariant =
  | "default"
  | "brand"
  | "success"
  | "warning"
  | "error"
  | "info";

export type BadgeSize = "sm" | "md";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Semantic color variant. */
  variant?: BadgeVariant;
  /** Size preset. */
  size?: BadgeSize;
  /** Render a leading status dot indicator. */
  dot?: boolean;
}

function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

const variantClasses: Record<BadgeVariant, string> = {
  default: cn(
    "bg-[var(--color-background-tertiary)]",
    "border-[var(--color-border-default)]",
    "text-[var(--color-text-secondary)]"
  ),
  brand: cn(
    "bg-[color-mix(in_srgb,var(--color-brand-primary)_12%,transparent)]",
    "border-[color-mix(in_srgb,var(--color-brand-primary)_28%,transparent)]",
    "text-[var(--color-brand-primary)]"
  ),
  success: cn(
    "bg-[color-mix(in_srgb,var(--color-semantic-success)_12%,transparent)]",
    "border-[color-mix(in_srgb,var(--color-semantic-success)_28%,transparent)]",
    "text-[var(--color-semantic-success)]"
  ),
  warning: cn(
    "bg-[color-mix(in_srgb,var(--color-semantic-warning)_12%,transparent)]",
    "border-[color-mix(in_srgb,var(--color-semantic-warning)_28%,transparent)]",
    "text-[var(--color-text-primary)]"
  ),
  error: cn(
    "bg-[color-mix(in_srgb,var(--color-semantic-error)_12%,transparent)]",
    "border-[color-mix(in_srgb,var(--color-semantic-error)_28%,transparent)]",
    "text-[var(--color-semantic-error)]"
  ),
  info: cn(
    "bg-[color-mix(in_srgb,var(--color-semantic-info)_12%,transparent)]",
    "border-[color-mix(in_srgb,var(--color-semantic-info)_28%,transparent)]",
    "text-[var(--color-semantic-info)]"
  ),
};

const dotClasses: Record<BadgeVariant, string> = {
  default: "bg-[var(--color-text-secondary)]",
  brand: "bg-[var(--color-brand-primary)]",
  success: "bg-[var(--color-semantic-success)]",
  warning: "bg-[var(--color-semantic-warning)]",
  error: "bg-[var(--color-semantic-error)]",
  info: "bg-[var(--color-semantic-info)]",
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: "px-[var(--spacing-2)] py-[var(--spacing-1)] text-[var(--font-size-xs)]",
  md: "px-[var(--spacing-3)] py-[var(--spacing-1)] text-[var(--font-size-sm)]",
};

/**
 * HAWK Badge component.
 *
 * Compact, non-wrapping semantic status pill built on HAWK design tokens.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    variant = "default",
    size = "md",
    dot = false,
    className,
    children,
    ...rest
  },
  ref
) {
  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-[var(--spacing-1)]",
        "whitespace-nowrap shrink-0",
        "rounded-[var(--radius-full)] border",
        "font-[var(--font-weight-medium)] leading-[var(--line-height-tight)]",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      {...rest}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn(
            "h-1.5 w-1.5 rounded-[var(--radius-full)] shrink-0",
            dotClasses[variant]
          )}
        />
      )}
      {children}
    </span>
  );
});
