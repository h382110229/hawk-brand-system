"use client";

import React, { forwardRef } from "react";
import { cn } from "@/lib/cn";

export type ToastStatus = "running" | "success" | "warning" | "error";
export type ToastPosition = "inline" | "bottom-right";

export interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Whether the toast is visible (defaults to true). */
  open?: boolean;
  /** Primary notification title. */
  title: string;
  /** Optional supporting description. */
  description?: string;
  /** Semantic status indicator. */
  status?: ToastStatus;
  /** Optional progress percentage (0-100). */
  progress?: number;
  /** Optional dismiss handler; renders a 44px touch-friendly close button when provided. */
  onDismiss?: () => void;
  /** Positioning mode: inline or floating bottom-right. */
  position?: ToastPosition;
}

const statusAccentClasses: Record<ToastStatus, string> = {
  running: "bg-[var(--color-brand-primary)]",
  success: "bg-[var(--color-semantic-success)]",
  warning: "bg-[var(--color-semantic-warning)]",
  error: "bg-[var(--color-semantic-error)]",
};

/**
 * HAWK Toast / Async Job Pill component.
 *
 * Non-blocking status notification with optional progress bar and dismiss action.
 */
export type ToastContainerProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Fixed stacking container for floating toasts.
 *
 * Uses `flex-col-reverse` so the newest toast (rendered last) appears at the
 * bottom of the stack. The container ignores pointer events while each toast
 * wrapper re-enables them, keeping the empty area click-through.
 */
export const ToastContainer = forwardRef<
  HTMLDivElement,
  ToastContainerProps
>(function ToastContainer({ className, children, ...rest }, ref) {
  return (
    <div
      ref={ref}
      className={cn(
        "fixed bottom-[var(--spacing-6)] right-[var(--spacing-6)] z-50",
        "flex flex-col-reverse gap-[var(--spacing-3)]",
        "max-w-[420px] w-full pointer-events-none",
        className
      )}
      {...rest}
    >
      {React.Children.toArray(children).map((child, index) => (
        <div key={index} className="pointer-events-auto w-full">
          {child}
        </div>
      ))}
    </div>
  );
});

export const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast(
  {
    open = true,
    title,
    description,
    status = "running",
    progress,
    onDismiss,
    position = "inline",
    className,
    ...rest
  },
  ref
) {
  if (!open) {
    return null;
  }

  const clampedProgress =
    typeof progress === "number"
      ? Math.max(0, Math.min(100, progress))
      : undefined;

  return (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      className={cn(
        "w-full max-w-[420px] overflow-hidden",
        "bg-[var(--color-surface-overlay)] text-[var(--color-text-primary)]",
        "border border-[var(--color-border-default)]",
        "rounded-[var(--radius-lg)] shadow-[var(--shadow-md)]",
        position === "bottom-right" &&
          "fixed bottom-[var(--spacing-6)] right-[var(--spacing-6)] z-50",
        className
      )}
      {...rest}
    >
      <div className="flex items-start gap-[var(--spacing-3)] px-[var(--spacing-4)] py-[var(--spacing-3)]">
        <span
          aria-hidden="true"
          className={cn(
            "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-[var(--radius-full)]",
            status === "running" && "animate-pulse motion-reduce:animate-none",
            statusAccentClasses[status]
          )}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-[var(--spacing-2)]">
            <p className="text-[var(--font-size-sm)] font-[var(--font-weight-semibold)] text-[var(--color-text-primary)] truncate">
              {title}
            </p>
            {clampedProgress !== undefined && (
              <span className="shrink-0 font-[var(--font-family-code)] text-[var(--font-size-xs)] tabular-nums text-[var(--color-text-secondary)]">
                {clampedProgress}%
              </span>
            )}
          </div>
          {description && (
            <p className="mt-[var(--spacing-1)] text-[var(--font-size-xs)] text-[var(--color-text-secondary)]">
              {description}
            </p>
          )}
          {clampedProgress !== undefined && (
            <div
              role="progressbar"
              aria-valuenow={clampedProgress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={title}
              className="mt-[var(--spacing-2)] h-1.5 w-full overflow-hidden rounded-[var(--radius-full)] bg-[var(--color-background-tertiary)]"
            >
              <div
                className={cn(
                  "h-full rounded-[var(--radius-full)] transition-[width] duration-[var(--motion-duration-normal)] ease-[var(--motion-easing-default)] motion-reduce:transition-none",
                  status === "running" && "fx-ai-progress-bar",
                  statusAccentClasses[status]
                )}
                style={{ width: `${clampedProgress}%` }}
              />
            </div>
          )}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className={cn(
              "inline-flex items-center justify-center shrink-0",
              "min-h-[44px] min-w-[44px] -mr-[var(--spacing-2)] -my-[var(--spacing-1)]",
              "rounded-[var(--radius-md)] text-[var(--color-text-secondary)]",
              "hover:text-[var(--color-text-primary)] hover:bg-[var(--color-background-tertiary)]",
              "transition-colors duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-default)]",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-border-focus)]"
            )}
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
});
