/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import { PasswordSecurityCard } from "./password-security-card";

vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("PasswordSecurityCard", () => {
  it("renders the Password row with the last-changed date and a Change action", () => {
    render(<PasswordSecurityCard />);

    expect(screen.getByText("Password")).toBeInTheDocument();
    expect(screen.getByText("Last changed 12 Aug 2026")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument();
  });

  it("opens the dialog with New/Confirm password fields, a strength indicator and a Change submit", async () => {
    render(<PasswordSecurityCard />);

    await userEvent.click(screen.getByRole("button", { name: "Change" }));

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByLabelText("New password"),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByLabelText("Confirm password"),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("button", { name: "Change" }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByLabelText(/^Password strength:/),
    ).toBeInTheDocument();
  });

  it("keeps the dialog open with a min-length error for short passwords", async () => {
    render(<PasswordSecurityCard />);

    await userEvent.click(screen.getByRole("button", { name: "Change" }));
    const dialog = screen.getByRole("dialog");
    await userEvent.type(
      within(dialog).getByLabelText("New password"),
      "short",
    );
    await userEvent.type(
      within(dialog).getByLabelText("Confirm password"),
      "short",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Change" }),
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="form-message"]'),
    ).not.toBeNull();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("shows a mismatch error when the confirmation differs", async () => {
    render(<PasswordSecurityCard />);

    await userEvent.click(screen.getByRole("button", { name: "Change" }));
    const dialog = screen.getByRole("dialog");
    await userEvent.type(
      within(dialog).getByLabelText("New password"),
      "password123",
    );
    await userEvent.type(
      within(dialog).getByLabelText("Confirm password"),
      "different",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Change" }),
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      within(dialog).getByText("Passwords do not match"),
    ).toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("closes the dialog and toasts success on a valid submit", async () => {
    render(<PasswordSecurityCard />);

    await userEvent.click(screen.getByRole("button", { name: "Change" }));
    const dialog = screen.getByRole("dialog");
    await userEvent.type(
      within(dialog).getByLabelText("New password"),
      "CorrectHorse1!",
    );
    await userEvent.type(
      within(dialog).getByLabelText("Confirm password"),
      "CorrectHorse1!",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Change" }),
    );

    expect(toast.success).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith("Password updated");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
