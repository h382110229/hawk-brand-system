import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import * as fs from "fs";
import * as path from "path";
import { usePointerTrack, canEnablePointerTrack } from "@/hooks/usePointerTrack";
import { Card } from "@/components/Card";

function PointerTrackHarness({ disabled = false }: { disabled?: boolean }) {
  const ref = usePointerTrack<HTMLDivElement>({ disabled });
  return (
    <div ref={ref} data-testid="fx-box" className="fx-glow">
      FX Box
    </div>
  );
}

function mockMatchMedia({
  reducedMotion = false,
  finePointer = true,
}: {
  reducedMotion?: boolean;
  finePointer?: boolean;
}) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches:
        query === "(prefers-reduced-motion: reduce)"
          ? reducedMotion
          : query === "(hover: hover) and (pointer: fine)"
          ? finePointer
          : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("Mouse FX & usePointerTrack", () => {
  const originalMatchMedia = window.matchMedia;
  const originalRAF = window.requestAnimationFrame;
  const originalCAF = window.cancelAnimationFrame;

  beforeEach(() => {
    window.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    }) as typeof window.requestAnimationFrame;
    window.cancelAnimationFrame = vi.fn();
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    window.requestAnimationFrame = originalRAF;
    window.cancelAnimationFrame = originalCAF;
    vi.restoreAllMocks();
  });

  it("tracks pointer coordinates and resets on pointerleave on desktop fine-pointer", () => {
    mockMatchMedia({ reducedMotion: false, finePointer: true });
    expect(canEnablePointerTrack()).toBe(true);

    render(<PointerTrackHarness />);
    const box = screen.getByTestId("fx-box");
    vi.spyOn(box, "getBoundingClientRect").mockReturnValue({
      left: 100,
      top: 50,
      right: 300,
      bottom: 250,
      width: 200,
      height: 200,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    });

    const moveEvent = new MouseEvent("pointermove", {
      bubbles: true,
      clientX: 164,
      clientY: 92,
    });
    box.dispatchEvent(moveEvent);
    expect(box.style.getPropertyValue("--pointer-x")).toBe("64px");
    expect(box.style.getPropertyValue("--pointer-y")).toBe("42px");
    expect(box).toHaveAttribute("data-pointer-active", "true");

    fireEvent.pointerLeave(box);
    expect(box).not.toHaveAttribute("data-pointer-active");
    expect(box.style.getPropertyValue("--pointer-x")).toBe("");
    expect(box.style.getPropertyValue("--pointer-y")).toBe("");
  });

  it("attaches zero listeners when prefers-reduced-motion: reduce is active", () => {
    mockMatchMedia({ reducedMotion: true, finePointer: true });
    expect(canEnablePointerTrack()).toBe(false);

    const addSpy = vi.spyOn(HTMLElement.prototype, "addEventListener");
    render(<PointerTrackHarness />);
    const box = screen.getByTestId("fx-box");
    const boxPointerCalls = addSpy.mock.calls.filter(
      ([type], idx) =>
        (addSpy.mock.instances as unknown[])[idx] === box &&
        (type === "pointermove" || type === "pointerleave")
    );
    expect(boxPointerCalls).toHaveLength(0);

    box.dispatchEvent(
      new MouseEvent("pointermove", { bubbles: true, clientX: 50, clientY: 50 })
    );
    expect(box).not.toHaveAttribute("data-pointer-active");
  });

  it("attaches zero listeners on touch devices (hover: none)", () => {
    mockMatchMedia({ reducedMotion: false, finePointer: false });
    expect(canEnablePointerTrack()).toBe(false);

    const addSpy = vi.spyOn(HTMLElement.prototype, "addEventListener");
    render(<PointerTrackHarness />);
    const box = screen.getByTestId("fx-box");
    const boxPointerCalls = addSpy.mock.calls.filter(
      ([type], idx) =>
        (addSpy.mock.instances as unknown[])[idx] === box &&
        (type === "pointermove" || type === "pointerleave")
    );
    expect(boxPointerCalls).toHaveLength(0);

    box.dispatchEvent(
      new MouseEvent("pointermove", { bubbles: true, clientX: 50, clientY: 50 })
    );
    expect(box).not.toHaveAttribute("data-pointer-active");
  });

  it("Card supports optional surface and fx props without altering default behavior", () => {
    mockMatchMedia({ reducedMotion: false, finePointer: true });
    render(
      <Card surface="elevated" fx="glow-border" data-testid="fx-card">
        FX Card
      </Card>
    );
    const card = screen.getByTestId("fx-card");
    expect(card.className).toContain("bg-[var(--color-surface-elevated)]");
    expect(card.className).toContain("fx-glow-border");
  });

  it("mouse-fx.css defines all 4 FX utilities with media guards and zero backdrop-filter", () => {
    const cssPath = path.resolve(__dirname, "../styles/mouse-fx.css");
    const css = fs.readFileSync(cssPath, "utf-8");

    expect(css).toContain(".fx-glow");
    expect(css).toContain(".fx-glow-border");
    expect(css).toContain(".fx-grid");
    expect(css).toContain(".fx-crosshair");
    expect(css).toContain("transform: translateY(var(--pointer-y))");
    expect(css).toContain("transform: translateX(var(--pointer-x))");
    expect(css).toContain("will-change: transform");
    expect(css).toContain("@media (hover: hover) and (pointer: fine)");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).not.toContain("backdrop-filter");
  });

  it("ignores touch pointerType events on hybrid fine-pointer devices", () => {
    mockMatchMedia({ reducedMotion: false, finePointer: true });
    render(<PointerTrackHarness />);
    const box = screen.getByTestId("fx-box");

    const touchEvent = new MouseEvent("pointermove", {
      bubbles: true,
      clientX: 120,
      clientY: 80,
    });
    Object.defineProperty(touchEvent, "pointerType", { value: "touch" });
    box.dispatchEvent(touchEvent);

    expect(box).not.toHaveAttribute("data-pointer-active");
    expect(box.style.getPropertyValue("--pointer-x")).toBe("");
    expect(box.style.getPropertyValue("--pointer-y")).toBe("");
  });

  it("cleans up active pointer attributes and CSS vars when disabled flips to true", () => {
    mockMatchMedia({ reducedMotion: false, finePointer: true });
    const { rerender } = render(<PointerTrackHarness disabled={false} />);
    const box = screen.getByTestId("fx-box");
    vi.spyOn(box, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 200,
      bottom: 200,
      width: 200,
      height: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    box.dispatchEvent(
      new MouseEvent("pointermove", { bubbles: true, clientX: 80, clientY: 60 })
    );
    expect(box).toHaveAttribute("data-pointer-active", "true");
    expect(box.style.getPropertyValue("--pointer-x")).toBe("80px");

    rerender(<PointerTrackHarness disabled={true} />);
    expect(box).not.toHaveAttribute("data-pointer-active");
    expect(box.style.getPropertyValue("--pointer-x")).toBe("");
    expect(box.style.getPropertyValue("--pointer-y")).toBe("");
  });
});
