import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import * as fs from "fs";
import * as path from "path";
import { Card } from "@/components/Card";

describe("Theme FX primitives (v0.7.0)", () => {
  it("theme-fx.css defines beam rail, corner ticks, swiss grid, and accessibility guards with zero backdrop-filter", () => {
    const cssPath = path.resolve(__dirname, "../styles/theme-fx.css");
    const css = fs.readFileSync(cssPath, "utf-8");

    expect(css).toContain(".fx-beam-rail");
    expect(css).toContain(".fx-corner-ticks");
    expect(css).toContain(".fx-swiss-grid");
    expect(css).toContain(".fx-hud-reticle");
    expect(css).toContain(".fx-hud-diamond");
    expect(css).toContain(".hawk-btn-primary");
    expect(css).toContain(".fx-ai-progress-bar");
    expect(css).toContain("lakeLampBreath");
    expect(css).toContain("@media (hover: none)");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).not.toContain("backdrop-filter");
  });

  it("Card renders beam rail and 4 span corner ticks without breaking content div lookup", () => {
    render(
      <Card beam cornerTicks data-testid="precision-card">
        Precision Body
      </Card>
    );
    const card = screen.getByTestId("precision-card");
    expect(card.className).toContain("fx-beam-rail");
    expect(card.className).toContain("fx-corner-ticks");
    expect(card.querySelector(".fx-beam-rail-line")?.tagName).toBe("SPAN");
    expect(card.querySelectorAll(".fx-tick")).toHaveLength(4);
    expect(card.querySelector("div")?.textContent).toBe("Precision Body");
  });
});
