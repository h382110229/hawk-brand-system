"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import { cn } from "@/lib/cn";

export interface CommandPaletteItem {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
  keywords?: string[];
  onSelect: () => void;
}

export interface CommandPaletteProps {
  /** Whether the command palette is open. */
  open: boolean;
  /** Callback to update open state (also invoked by Cmd/Ctrl+K). */
  onOpenChange: (open: boolean) => void;
  /** Command items to display and filter. */
  items: CommandPaletteItem[];
  /** Search input placeholder. */
  placeholder?: string;
  /** Enable global Cmd/Ctrl + K keyboard shortcut (defaults to true). */
  enableShortcut?: boolean;
  /** Optional additional class names for the dialog container. */
  className?: string;
}

/**
 * HAWK CommandPalette component.
 *
 * Floating keyboard-first command center with Cmd/Ctrl+K shortcut,
 * live case-insensitive filtering, and ArrowUp/ArrowDown/Enter/Escape navigation.
 */
export function CommandPalette({
  open,
  onOpenChange,
  items,
  placeholder = "Type a command or search...",
  enableShortcut = true,
  className,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useDialogA11y(open, dialogRef, { initialFocusRef: inputRef });

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    if (!enableShortcut) return;

    function handleGlobalKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    }

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, [enableShortcut, open, onOpenChange]);

  // Reset state when opened; initial focus is handled by useDialogA11y.
  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const inLabel = item.label.toLowerCase().includes(q);
      const inGroup = item.group?.toLowerCase().includes(q) ?? false;
      const inKeywords =
        item.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false;
      return inLabel || inGroup || inKeywords;
    });
  }, [items, query]);

  const clampedIndex =
    filteredItems.length === 0
      ? -1
      : Math.min(activeIndex, filteredItems.length - 1);

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      onOpenChange(false);
      return;
    }

    if (filteredItems.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev - 1 < 0 ? filteredItems.length - 1 : prev - 1
      );
    } else if (e.key === "Enter" && clampedIndex >= 0) {
      e.preventDefault();
      const selected = filteredItems[clampedIndex];
      if (selected) {
        selected.onSelect();
        onOpenChange(false);
      }
    }
  }

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-[var(--spacing-4)]"
      onKeyDown={handleKeyDown}
    >
      {/* Backdrop — zero backdrop-filter */}
      <div
        data-testid="command-palette-backdrop"
        aria-hidden="true"
        onClick={() => onOpenChange(false)}
        className="fixed inset-0 bg-black/50"
      />

      {/* Dialog */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className={cn(
          "relative z-10 w-full max-w-[640px] overflow-hidden",
          "bg-[var(--color-surface-overlay)] text-[var(--color-text-primary)]",
          "border border-[var(--color-border-default)]",
          "rounded-[var(--radius-lg)] shadow-[var(--shadow-lg)]",
          className
        )}
      >
        {/* Search Input */}
        <div className="flex items-center gap-[var(--spacing-3)] px-[var(--spacing-4)] border-b border-[var(--color-border-default)]">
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
            className="text-[var(--color-text-secondary)] shrink-0"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={placeholder}
            aria-label={placeholder}
            className={cn(
              "w-full min-h-[44px] py-[var(--spacing-3)] bg-transparent",
              "text-[var(--font-size-base)] text-[var(--color-text-primary)]",
              "placeholder:text-[var(--color-text-disabled)]",
              "focus:outline-none"
            )}
          />
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close command palette"
            className={cn(
              "min-h-[44px] px-[var(--spacing-2)] inline-flex items-center",
              "font-[var(--font-family-code)] text-[var(--font-size-xs)]",
              "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
              "rounded-[var(--radius-sm)]"
            )}
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div
          role="listbox"
          aria-label="Commands"
          className="max-h-[320px] overflow-y-auto p-[var(--spacing-2)]"
        >
          {filteredItems.length === 0 ? (
            <div className="py-[var(--spacing-8)] text-center text-[var(--font-size-sm)] text-[var(--color-text-secondary)]">
              No commands found.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === clampedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    item.onSelect();
                    onOpenChange(false);
                  }}
                  className={cn(
                    "w-full min-h-[44px] flex items-center justify-between gap-[var(--spacing-3)]",
                    "px-[var(--spacing-3)] py-[var(--spacing-2)] text-left",
                    "rounded-[var(--radius-md)] transition-colors duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-default)]",
                    isSelected
                      ? "bg-[color-mix(in_srgb,var(--color-brand-primary)_14%,transparent)] text-[var(--color-text-primary)]"
                      : "text-[var(--color-text-primary)] hover:bg-[var(--color-background-tertiary)]"
                  )}
                >
                  <div className="flex items-center gap-[var(--spacing-2)] min-w-0">
                    {item.group && (
                      <span className="shrink-0 font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-secondary)]">
                        {item.group}
                      </span>
                    )}
                    <span className="truncate text-[var(--font-size-sm)] font-[var(--font-weight-medium)]">
                      {item.label}
                    </span>
                  </div>
                  {item.shortcut && (
                    <kbd className="shrink-0 rounded-[var(--radius-sm)] border border-[var(--color-border-default)] bg-[var(--color-surface-elevated)] px-[var(--spacing-2)] py-[var(--spacing-1)] font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-secondary)]">
                      {item.shortcut}
                    </kbd>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
