"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
} from "react";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { cn } from "@/lib/cn";

export interface DrawerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Whether the drawer is open. */
  open: boolean;
  /** Callback invoked when the drawer requests to close (Escape, backdrop, close button). */
  onClose: () => void;
  /** Optional header title. */
  title?: React.ReactNode;
  /** Optional header description. */
  description?: React.ReactNode;
  /** Optional sticky footer slot. */
  footer?: React.ReactNode;
  /** Drawer body content. */
  children?: React.ReactNode;
}

/**
 * HAWK Drawer component.
 *
 * Adaptive cross-platform container:
 * - Desktop (`md:` / >= 768px): right slide-over panel (`--layout-drawer-width`, 380px)
 * - Mobile (< 768px): bottom sheet (`max-h-[75dvh]`, safe-area bottom padding)
 */
export const Drawer = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  {
    open,
    onClose,
    title,
    description,
    footer,
    children,
    className,
    ...rest
  },
  ref
) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useDialogA11y(open, panelRef);

  const setPanelRef = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref]
  );

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop — zero backdrop-filter */}
      <div
        data-testid="drawer-backdrop"
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-0 bg-black/50",
          "transition-opacity duration-[var(--motion-duration-exit)] ease-[var(--motion-easing-exit)]"
        )}
      />

      {/* Adaptive Panel */}
      <div
        ref={setPanelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        className={cn(
          "fixed z-10 flex flex-col",
          "bg-[var(--color-surface-overlay)] text-[var(--color-text-primary)]",
          "shadow-[var(--shadow-lg)] border border-[var(--color-border-default)]",
          // Mobile bottom sheet
          "inset-x-0 bottom-0 max-h-[75dvh] rounded-t-[var(--radius-lg)] pb-[env(safe-area-inset-bottom)]",
          // Desktop right slide-over
          "md:inset-y-0 md:right-0 md:left-auto md:bottom-auto",
          "md:w-[var(--layout-drawer-width)] md:max-h-none md:rounded-none md:pb-0 md:border-y-0 md:border-r-0",
          // Motion
          "transition-transform duration-[var(--motion-duration-exit)] ease-[var(--motion-easing-exit)]",
          "motion-reduce:transition-none",
          className
        )}
        {...rest}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-[var(--spacing-3)] px-[var(--spacing-6)] py-[var(--spacing-4)] border-b border-[var(--color-border-default)]">
          <div className="min-w-0 flex-1">
            {title && (
              <h2
                id={titleId}
                className="text-[var(--font-size-lg)] font-[var(--font-weight-semibold)] text-[var(--color-text-primary)]"
              >
                {title}
              </h2>
            )}
            {description && (
              <p
                id={descriptionId}
                className="mt-[var(--spacing-1)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)]"
              >
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className={cn(
              "inline-flex items-center justify-center shrink-0",
              "min-h-[44px] min-w-[44px] rounded-[var(--radius-md)]",
              "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
              "hover:bg-[var(--color-background-tertiary)]",
              "transition-colors duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-default)]",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-border-focus)]"
            )}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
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
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-[var(--spacing-6)] py-[var(--spacing-4)]">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-[var(--spacing-6)] py-[var(--spacing-4)] border-t border-[var(--color-border-default)]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
});
