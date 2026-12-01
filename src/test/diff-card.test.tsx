import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DiffCard } from "@/components/DiffCard";

describe("DiffCard", () => {
  const sampleLines = [
    { type: "context" as const, lineNumber: 10, content: "const x = 1;" },
    { type: "removed" as const, lineNumber: 11, content: "const y = 2;" },
    { type: "added" as const, lineNumber: 11, content: "const y = 3;" },
  ];

  it("renders title, filePath, and added/removed/context lines", () => {
    const { container } = render(
      <DiffCard
        title="Update constant"
        filePath="src/config.ts"
        lines={sampleLines}
      />
    );

    expect(screen.getByText("Update constant")).toBeInTheDocument();
    expect(screen.getByText("src/config.ts")).toBeInTheDocument();
    expect(screen.getByText("const x = 1;")).toBeInTheDocument();
    expect(screen.getByText("const y = 2;")).toBeInTheDocument();
    expect(screen.getByText("const y = 3;")).toBeInTheDocument();
    expect(container.querySelector('[data-diff-type="added"]')).toBeInTheDocument();
    expect(container.querySelector('[data-diff-type="removed"]')).toBeInTheDocument();
    expect(container.querySelector('[data-diff-type="context"]')).toBeInTheDocument();
  });

  it("invokes onAccept and onReject callbacks", () => {
    const onAccept = vi.fn();
    const onReject = vi.fn();
    render(
      <DiffCard
        title="Review change"
        lines={sampleLines}
        status="pending"
        onAccept={onAccept}
        onReject={onReject}
      />
    );

    const acceptBtn = screen.getByRole("button", { name: "Accept" });
    const rejectBtn = screen.getByRole("button", { name: "Reject" });
    expect(acceptBtn.className).toContain("min-h-[44px]");
    expect(rejectBtn.className).toContain("min-h-[44px]");

    fireEvent.click(acceptBtn);
    expect(onAccept).toHaveBeenCalledTimes(1);

    fireEvent.click(rejectBtn);
    expect(onReject).toHaveBeenCalledTimes(1);
  });

  it("displays status badge for accepted and rejected", () => {
    const { rerender } = render(
      <DiffCard title="Diff" lines={sampleLines} status="accepted" />
    );
    expect(screen.getByText("Accepted")).toBeInTheDocument();

    rerender(<DiffCard title="Diff" lines={sampleLines} status="rejected" />);
    expect(screen.getByText("Rejected")).toBeInTheDocument();
  });
});
