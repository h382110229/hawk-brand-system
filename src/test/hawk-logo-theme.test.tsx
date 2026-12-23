import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { HawkLogo } from "@/components/HawkLogo";
import { HAWK_THEMES } from "@/lib/generated-token-data";

describe("HawkLogo H-only identity & 6-theme resonance", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("defaults to themed inline SVG with closed geometric H path and zero <text>", () => {
    render(
      <ThemeProvider>
        <HawkLogo />
      </ThemeProvider>
    );
    const svg = screen.getByRole("img", { name: /HAWK themed H badge/i });
    expect(svg.tagName.toLowerCase()).toBe("svg");
    expect(svg.querySelector("text")).toBeNull();
    const pathEl = svg.querySelector("path");
    expect(pathEl).not.toBeNull();
    expect(pathEl?.getAttribute("d")).toMatch(/Z$/);
    expect(pathEl?.getAttribute("fill")).toContain("--brand-badge-fg");
    const rectEl = svg.querySelector("rect");
    expect(rectEl?.getAttribute("fill")).toContain("--brand-badge-bg");
    expect(rectEl?.getAttribute("stroke")).toContain("--brand-badge-border");
    const dotEl = svg.querySelector("circle");
    expect(dotEl?.getAttribute("fill")).toContain("--brand-badge-dot");
  });

  it("classic variant locks to protected Obsidian Gold palette", () => {
    render(
      <ThemeProvider>
        <HawkLogo variant="classic" />
      </ThemeProvider>
    );
    const svg = screen.getByRole("img", { name: /HAWK classic H badge/i });
    expect(svg.querySelector("rect")?.getAttribute("fill")).toBe("#141414");
    expect(svg.querySelector("path")?.getAttribute("fill")).toBe("#D4AF37");
    expect(svg.querySelector("circle")?.getAttribute("fill")).toBe("#39C7B0");
  });

  it("renders pure geometric H SVG across full, mark, and icon variants with zero <img> legacy monogram", () => {
    for (const meta of HAWK_THEMES) {
      window.localStorage.setItem("hawk-theme", meta.id);
      for (const variant of ["full", "mark", "icon"] as const) {
        const { container, unmount } = render(
          <ThemeProvider>
            <HawkLogo variant={variant} />
          </ThemeProvider>
        );
        expect(container.querySelector("img")).toBeNull();
        const svg = container.querySelector("svg");
        expect(svg).not.toBeNull();
        expect(svg?.querySelector("text")).toBeNull();
        expect(svg?.querySelector("path")?.getAttribute("d")).toMatch(/Z$/);
        unmount();
      }
    }
  });
});
