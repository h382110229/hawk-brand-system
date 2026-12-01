import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge, type BadgeVariant } from "@/components/Badge";

describe("Badge", () => {
  it("renders children and non-wrapping pill classes", () => {
    render(<Badge>Beta</Badge>);
    const badge = screen.getByText("Beta");
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain("whitespace-nowrap");
    expect(badge.className).toContain("shrink-0");
    expect(badge.className).toContain("rounded-[var(--radius-full)]");
  });

  it.each<BadgeVariant>(["default", "brand", "success", "warning", "error", "info"])(
    "renders %s variant",
    (variant) => {
      render(<Badge variant={variant}>{variant}</Badge>);
      expect(screen.getByText(variant)).toBeInTheDocument();
    }
  );

  it("renders sm and md sizes", () => {
    const { rerender } = render(<Badge size="sm">Small</Badge>);
    expect(screen.getByText("Small").className).toContain("text-[var(--font-size-xs)]");

    rerender(<Badge size="md">Medium</Badge>);
    expect(screen.getByText("Medium").className).toContain("text-[var(--font-size-sm)]");
  });

  it("renders optional status dot with aria-hidden", () => {
    const { container } = render(
      <Badge variant="success" dot>
        Online
      </Badge>
    );
    const dot = container.querySelector('[aria-hidden="true"]');
    expect(dot).toBeInTheDocument();
  });
});
