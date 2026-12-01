"use client";

import React, { forwardRef } from "react";

export type SkeletonVariant = "text" | "rect" | "circle";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Shape preset. */
  variant?: SkeletonVariant;
  /** Explicit width (CSS length or px number). */
  width?: string | number;
  /** Explicit height (CSS length or px number). */
  height?: string | number;
  /** Number of stacked text lines when variant="text". */
  lines?: number;
  /** Optional accessible loading label; wraps output in role="status". */
  label?: string;
}

function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

function toCssSize(value: string | number | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

const variantDefaults: Record<SkeletonVariant, string> = {
  text: "h-4 w-full rounded-[var(--radius-sm)]",
  rect: "h-24 w-full rounded-[var(--radius-md)]",
  circle: "h-10 w-10 rounded-[var(--radius-full)] shrink-0",
};

/**
 * HAWK Skeleton component.
 *
 * Subtle token-driven shimmer placeholder that respects `prefers-reduced-motion: reduce`.
 */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  function Skeleton(
    {
      variant = "text",
      width,
      height,
      lines = 1,
      label,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const lineCount = variant === "text" ? Math.max(1, lines) : 1;
    const resolvedWidth = toCssSize(width);
    const resolvedHeight = toCssSize(height);

    const renderBar = (index: number, isLastOfMulti: boolean) => (
      <div
        key={index}
        aria-hidden="true"
        className={cn(
          "animate-shimmer motion-reduce:animate-none",
          "bg-[var(--color-background-tertiary)]",
          variantDefaults[variant],
          isLastOfMulti && width === undefined ? "w-3/4" : undefined,
          lineCount === 1 ? className : undefined
        )}
        style={{
          width: isLastOfMulti && width === undefined ? undefined : resolvedWidth,
          height: resolvedHeight,
          ...(lineCount === 1 ? style : undefined),
        }}
      />
    );

    if (lineCount > 1) {
      return (
        <div
          ref={ref}
          role={label ? "status" : undefined}
          aria-label={label}
          aria-hidden={label ? undefined : true}
          className={cn("flex flex-col gap-[var(--spacing-2)] w-full", className)}
          style={style}
          {...rest}
        >
          {Array.from({ length: lineCount }, (_, idx) =>
            renderBar(idx, idx === lineCount - 1)
          )}
        </div>
      );
    }

    if (label) {
      return (
        <div ref={ref} role="status" aria-label={label} {...rest}>
          {renderBar(0, false)}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn(
          "animate-shimmer motion-reduce:animate-none",
          "bg-[var(--color-background-tertiary)]",
          variantDefaults[variant],
          className
        )}
        style={{
          width: resolvedWidth,
          height: resolvedHeight,
          ...style,
        }}
        {...rest}
      />
    );
  }
);
