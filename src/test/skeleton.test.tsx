import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Skeleton } from "@/components/Skeleton";

describe("Skeleton", () => {
  it("renders with aria-hidden=true by default", () => {
    const { container } = render(<Skeleton variant="rect" width={120} height={32} />);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el.style.width).toBe("120px");
    expect(el.style.height).toBe("32px");
    expect(el.className).toContain("motion-reduce:animate-none");
  });

  it("renders multiple text lines when lines > 1", () => {
    const { container } = render(<Skeleton variant="text" lines={3} />);
    const bars = container.firstElementChild?.children;
    expect(bars?.length).toBe(3);
    expect(bars?.[2]?.className).toContain("w-3/4");
  });

  it("renders role=status wrapper when label is provided", () => {
    render(<Skeleton variant="text" lines={2} label="Loading profile" />);
    const status = screen.getByRole("status", { name: "Loading profile" });
    expect(status).toBeInTheDocument();
  });

  it("renders circle variant", () => {
    const { container } = render(<Skeleton variant="circle" width={40} height={40} />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toContain("rounded-[var(--radius-full)]");
  });
});
