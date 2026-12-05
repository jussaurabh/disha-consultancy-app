/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProfileCard, type ProfileData } from "./profile-card";

const profile: ProfileData = {
  fullName: "Arjun Kulkarni",
  email: "arjun@dishaconsultancy.in",
  phone: "+91 98450 12345",
  role: "Admin",
};

afterEach(() => {
  cleanup();
});

describe("ProfileCard", () => {
  it("renders the initials avatar and all four rows in display mode", () => {
    render(<ProfileCard profile={profile} onSave={vi.fn()} />);

    expect(screen.getByText("AK")).toBeInTheDocument();
    expect(screen.getByText("Full name")).toBeInTheDocument();
    expect(screen.getByText("Arjun Kulkarni")).toBeInTheDocument();
    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByText("arjun@dishaconsultancy.in")).toBeInTheDocument();
    expect(screen.getByText("Phone")).toBeInTheDocument();
    expect(screen.getByText("+91 98450 12345")).toBeInTheDocument();
    expect(screen.getByText("Role")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
  });

  it("shows a Verified badge on the email row and no Upload photo button", () => {
    render(<ProfileCard profile={profile} onSave={vi.fn()} />);

    expect(screen.getByText("Verified")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /upload photo/i }),
    ).not.toBeInTheDocument();
  });

  it("switches name and email to textboxes with Save/Cancel, keeping Phone and Role read-only", async () => {
    render(<ProfileCard profile={profile} onSave={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));

    expect(
      screen.getByRole("textbox", { name: "Full name" }),
    ).toHaveValue("Arjun Kulkarni");
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue(
      "arjun@dishaconsultancy.in",
    );
    expect(screen.getByText("+91 98450 12345")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Edit" }),
    ).not.toBeInTheDocument();
  });

  it("keeps edit mode with an error when the name is empty", async () => {
    render(<ProfileCard profile={profile} onSave={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    const nameInput = screen.getByRole("textbox", { name: "Full name" });
    await userEvent.clear(nameInput);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(nameInput).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="form-message"]'),
    ).not.toBeNull();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("keeps edit mode with an error when the email is invalid", async () => {
    render(<ProfileCard profile={profile} onSave={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    const emailInput = screen.getByRole("textbox", { name: "Email" });
    await userEvent.clear(emailInput);
    await userEvent.type(emailInput, "not-an-email");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(emailInput).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="form-message"]'),
    ).not.toBeNull();
  });

  it("saves valid values, exits edit mode and shows the new value", async () => {
    const onSave = vi.fn();
    render(<ProfileCard profile={profile} onSave={onSave} />);

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    const nameInput = screen.getByRole("textbox", { name: "Full name" });
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "New Name");
    const emailInput = screen.getByRole("textbox", { name: "Email" });
    await userEvent.clear(emailInput);
    await userEvent.type(emailInput, "new@dishaconsultancy.in");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith({
      fullName: "New Name",
      email: "new@dishaconsultancy.in",
    });
    expect(
      screen.queryByRole("button", { name: "Save" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("New Name")).toBeInTheDocument();
    expect(screen.getByText("new@dishaconsultancy.in")).toBeInTheDocument();
  });

  it("restores previous values on cancel", async () => {
    render(<ProfileCard profile={profile} onSave={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    const nameInput = screen.getByRole("textbox", { name: "Full name" });
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "Temporary Name");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.getByText("Arjun Kulkarni")).toBeInTheDocument();
    expect(screen.queryByText("Temporary Name")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue(
      "Arjun Kulkarni",
    );
  });
});
