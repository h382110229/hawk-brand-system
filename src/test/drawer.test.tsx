import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Drawer } from "@/components/Drawer";

describe("Drawer", () => {
  it("does not render when open is false", () => {
    render(
      <Drawer open={false} onClose={vi.fn()} title="Hidden Drawer">
        Body
      </Drawer>
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders dialog with aria-modal=true, title, description, and footer when open", () => {
    render(
      <Drawer
        open={true}
        onClose={vi.fn()}
        title="Inspector"
        description="View token details"
        footer={<button type="button">Save</button>}
      >
        <p>Drawer body</p>
      </Drawer>
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Inspector")).toBeInTheDocument();
    expect(screen.getByText("View token details")).toBeInTheDocument();
    expect(screen.getByText("Drawer body")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("closes on Escape key", () => {
    const onClose = vi.fn();
    render(
      <Drawer open={true} onClose={onClose} title="Escapable">
        Content
      </Drawer>
    );
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on backdrop click and close button click", () => {
    const onClose = vi.fn();
    render(
      <Drawer open={true} onClose={onClose} title="Closable">
        Content
      </Drawer>
    );

    fireEvent.click(screen.getByTestId("drawer-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Close drawer" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
