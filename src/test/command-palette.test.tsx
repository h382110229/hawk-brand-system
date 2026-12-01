import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CommandPalette, type CommandPaletteItem } from "@/components/CommandPalette";

function makeItems(onSelectSpy = vi.fn()): CommandPaletteItem[] {
  return [
    {
      id: "theme",
      group: "Theme",
      label: "Switch to Dark Mode",
      keywords: ["gold", "obsidian"],
      shortcut: "T",
      onSelect: () => onSelectSpy("theme"),
    },
    {
      id: "drawer",
      group: "View",
      label: "Open Drawer",
      keywords: ["sheet", "panel"],
      onSelect: () => onSelectSpy("drawer"),
    },
    {
      id: "diff",
      group: "Review",
      label: "Accept Diff",
      onSelect: () => onSelectSpy("diff"),
    },
  ];
}

describe("CommandPalette", () => {
  it("toggles via Cmd/Ctrl + K when enableShortcut is true", () => {
    const onOpenChange = vi.fn();
    render(
      <CommandPalette
        open={false}
        onOpenChange={onOpenChange}
        items={makeItems()}
      />
    );

    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(onOpenChange).toHaveBeenCalledWith(true);

    fireEvent.keyDown(document, { key: "k", metaKey: true });
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("filters items case-insensitively by label, group, and keywords", () => {
    render(
      <CommandPalette
        open={true}
        onOpenChange={vi.fn()}
        items={makeItems()}
      />
    );

    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "obsidian" } });

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent("Switch to Dark Mode");

    fireEvent.change(input, { target: { value: "nonexistent-xyz" } });
    expect(screen.getByText("No commands found.")).toBeInTheDocument();
  });

  it("supports ArrowDown, ArrowUp, Enter, and Escape keyboard navigation", () => {
    const spy = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <CommandPalette
        open={true}
        onOpenChange={onOpenChange}
        items={makeItems(spy)}
      />
    );

    const input = screen.getByRole("textbox");
    expect(screen.getAllByRole("option")[0]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getAllByRole("option")[1]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(screen.getAllByRole("option")[0]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(spy).toHaveBeenCalledWith("drawer");
    expect(onOpenChange).toHaveBeenCalledWith(false);

    fireEvent.keyDown(input, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
