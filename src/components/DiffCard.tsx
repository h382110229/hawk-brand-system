"use client";

import React, { forwardRef } from "react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { cn } from "@/lib/cn";

export type DiffLineType = "added" | "removed" | "context";
export type DiffStatus = "pending" | "accepted" | "rejected";

export interface DiffLine {
  type: DiffLineType;
  content: string;
  lineNumber?: number;
}

export interface DiffCardProps extends React.HTMLAttributes<HTMLElement> {
  /** Diff summary title. */
  title: string;
  /** Optional target file path. */
  filePath?: string;
  /** Diff lines to display. */
  lines: DiffLine[];
  /** Review status. */
  status?: DiffStatus;
  /** Callback invoked when Accept is clicked. */
  onAccept?: () => void;
  /** Callback invoked when Reject is clicked. */
  onReject?: () => void;
}

const lineTypeClasses: Record<DiffLineType, string> = {
  added: cn(
    "bg-[color-mix(in_srgb,var(--color-semantic-success)_12%,transparent)]",
    "border-l-2 border-l-[var(--color-semantic-success)]"
  ),
  removed: cn(
    "bg-[color-mix(in_srgb,var(--color-semantic-error)_12%,transparent)]",
    "border-l-2 border-l-[var(--color-semantic-error)]"
  ),
  context: "border-l-2 border-l-transparent",
};

const linePrefix: Record<DiffLineType, string> = {
  added: "+",
  removed: "-",
  context: " ",
};

const statusBadgeMap: Record<
  DiffStatus,
  { variant: "brand" | "success" | "error"; label: string }
> = {
  pending: { variant: "brand", label: "Pending Review" },
  accepted: { variant: "success", label: "Accepted" },
  rejected: { variant: "error", label: "Rejected" },
};

/**
 * HAWK DiffCard component.
 *
 * AI inline diff review card built on `--color-surface-elevated` and semantic diff accents.
 */
export const DiffCard = forwardRef<HTMLElement, DiffCardProps>(
  function DiffCard(
    {
      title,
      filePath,
      lines,
      status = "pending",
      onAccept,
      onReject,
      className,
      ...rest
    },
    ref
  ) {
    const statusMeta = statusBadgeMap[status];

    return (
      <article
        ref={ref}
        className={cn(
          "overflow-hidden rounded-[var(--radius-lg)]",
          "bg-[var(--color-surface-elevated)]",
          "border border-[var(--color-border-default)]",
          "shadow-[var(--shadow-sm)]",
          className
        )}
        {...rest}
      >
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-[var(--spacing-3)] px-[var(--spacing-4)] py-[var(--spacing-3)] border-b border-[var(--color-border-default)]">
          <div className="min-w-0">
            <h3 className="text-[var(--font-size-base)] font-[var(--font-weight-semibold)] text-[var(--color-text-primary)] truncate">
              {title}
            </h3>
            {filePath && (
              <p className="mt-[var(--spacing-1)] font-[var(--font-family-code)] text-[var(--font-size-xs)] text-[var(--color-text-secondary)] truncate">
                {filePath}
              </p>
            )}
          </div>
          <Badge variant={statusMeta.variant} size="sm" dot>
            {statusMeta.label}
          </Badge>
        </header>

        {/* Diff Body */}
        <div className="overflow-x-auto font-[var(--font-family-code)] text-[var(--font-size-xs)] leading-[var(--line-height-relaxed)]">
          {lines.map((line, index) => (
            <div
              key={`${line.type}-${line.lineNumber ?? index}-${index}`}
              data-diff-type={line.type}
              className={cn(
                "flex items-baseline gap-[var(--spacing-3)] px-[var(--spacing-4)] py-[var(--spacing-1)]",
                lineTypeClasses[line.type]
              )}
            >
              <span className="w-8 shrink-0 text-right select-none tabular-nums text-[var(--color-text-disabled)]">
                {line.lineNumber ?? ""}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "w-3 shrink-0 select-none font-[var(--font-weight-bold)]",
                  line.type === "added" && "text-[var(--color-semantic-success)]",
                  line.type === "removed" && "text-[var(--color-semantic-error)]",
                  line.type === "context" && "text-[var(--color-text-disabled)]"
                )}
              >
                {linePrefix[line.type]}
              </span>
              <pre className="m-0 flex-1 whitespace-pre text-[var(--color-text-primary)]">
                <code>{line.content}</code>
              </pre>
            </div>
          ))}
        </div>

        {/* Actions Footer */}
        {(onAccept || onReject) && (
          <footer className="flex flex-wrap items-center justify-end gap-[var(--spacing-3)] px-[var(--spacing-4)] py-[var(--spacing-3)] border-t border-[var(--color-border-default)]">
            {onReject && (
              <Button variant="secondary" size="sm" onClick={onReject}>
                Reject
              </Button>
            )}
            {onAccept && (
              <Button variant="primary" size="sm" onClick={onAccept}>
                Accept
              </Button>
            )}
          </footer>
        )}
      </article>
    );
  }
);
