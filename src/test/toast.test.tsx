import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Toast, type ToastStatus } from "@/components/Toast";

describe("Toast", () => {
  it("renders with role=status and aria-live=polite", () => {
    render(
      <Toast
        title="Syncing tokens"
        description="Building CSS variables"
        status="running"
      />
    );
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(screen.getByText("Syncing tokens")).toBeInTheDocument();
    expect(screen.getByText("Building CSS variables")).toBeInTheDocument();
  });

  it("does not render when open is false", () => {
    render(<Toast open={false} title="Hidden Toast" />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it.each<ToastStatus>(["running", "success", "warning", "error"])(
    "renders %s status",
    (status) => {
      render(<Toast title={`Job ${status}`} status={status} />);
      expect(screen.getByText(`Job ${status}`)).toBeInTheDocument();
    }
  );

  it("renders clamped progress bar and calls onDismiss", () => {
    const onDismiss = vi.fn();
    render(
      <Toast
        title="Uploading"
        progress={140}
        onDismiss={onDismiss}
      />
    );

    const progressbar = screen.getByRole("progressbar");
    expect(progressbar).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText("100%")).toBeInTheDocument();

    const dismissBtn = screen.getByRole("button", { name: "Dismiss notification" });
    expect(dismissBtn.className).toContain("min-h-[44px]");
    fireEvent.click(dismissBtn);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
