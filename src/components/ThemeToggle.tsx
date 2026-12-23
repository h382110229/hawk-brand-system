"use client";

import { useTheme } from "./ThemeProvider";
import { type Theme, HAWK_THEMES } from "@/lib/tokens";
import { cn } from "@/lib/cn";

interface ThemeToggleOption {
  value: Theme;
  label: string;
  ariaName: string;
  swatch?: string;
  icon?: string;
}

const OPTIONS: ThemeToggleOption[] = [
  ...HAWK_THEMES.map((t) => ({
    value: t.id as Theme,
    label: t.name,
    ariaName:
      t.id === "light"
        ? "Light"
        : t.id === "dark"
        ? "Dark"
        : t.id === "jihuo"
        ? "Jihuo"
        : t.id === "jihuo-dark"
        ? "Jihuo Night"
        : t.id === "xiaohuo"
        ? "Xiaohuo"
        : "Xiaohuo Night",
    swatch: t.swatches[2],
  })),
  { value: "system", label: "Auto", ariaName: "System", icon: "◐" },
];

export interface ThemeToggleProps {
  /** Compact mode hides Chinese labels on narrow screens. */
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1 p-1 rounded-[var(--radius-full)]",
        "bg-[var(--color-background-secondary)] border border-[var(--color-border-default)]",
        className
      )}
      role="group"
      aria-label="Theme selection"
    >
      {OPTIONS.map((opt) => {
        const active = theme === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setTheme(opt.value)}
            aria-pressed={active}
            aria-label={`${opt.ariaName} mode${active ? " (active)" : ""}`}
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-full)] border cursor-pointer",
              "text-[var(--font-size-xs)] font-[var(--font-weight-medium)] whitespace-nowrap",
              "transition-all duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-default)]",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand-primary)]",
              active
                ? "bg-[var(--color-background-tertiary)] text-[var(--color-text-primary)] border-[var(--color-border-focus)] shadow-[var(--shadow-sm)]"
                : "bg-transparent text-[var(--color-text-secondary)] border-transparent hover:text-[var(--color-text-primary)] hover:bg-[var(--color-background-tertiary)]"
            )}
          >
            {opt.swatch ? (
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-[var(--radius-full)] shrink-0 border border-black/15"
                style={{ backgroundColor: opt.swatch }}
              />
            ) : (
              <span aria-hidden="true" className="text-[11px] leading-none">
                {opt.icon}
              </span>
            )}
            <span className={compact ? "hidden sm:inline" : undefined}>
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
