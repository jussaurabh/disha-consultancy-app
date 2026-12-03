import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { EmployeeActionConfirmDialog } from "./employee-action-confirm-dialog";

describe("EmployeeActionConfirmDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders correctly when open", () => {
    render(
      <EmployeeActionConfirmDialog
        open={true}
        title="Archive Employee"
        description="Are you sure you want to archive this employee?"
        confirmLabel="Archive"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.getByText("Archive Employee")).toBeInTheDocument();
    expect(screen.getByText("Are you sure you want to archive this employee?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /archive/i })).toBeInTheDocument();
  });

  it("does not render when closed", () => {
    render(
      <EmployeeActionConfirmDialog
        open={false}
        title="Archive Employee"
        description="Are you sure?"
        confirmLabel="Archive"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(screen.queryByText("Archive Employee")).not.toBeInTheDocument();
  });

  it("calls onConfirm when confirmed", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <EmployeeActionConfirmDialog
        open={true}
        title="Archive Employee"
        description="Are you sure?"
        confirmLabel="Archive"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /archive/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("calls onCancel when canceled", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <EmployeeActionConfirmDialog
        open={true}
        title="Archive Employee"
        description="Are you sure?"
        confirmLabel="Archive"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    // DialogClose onClick + Dialog onOpenChange both fire onCancel
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(2);
  });
});