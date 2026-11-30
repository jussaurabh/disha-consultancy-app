/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { ContactPanel } from "./contact-panel";

afterEach(() => {
  cleanup();
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
});

describe("ContactPanel", () => {
  it("renders the mobile field with the +91 addon and the email field", () => {
    render(<ContactPanel />);
    expect(screen.getByText("+91")).toBeInTheDocument();
    expect(screen.getByLabelText(/Mobile number/)).toHaveAttribute(
      "inputmode",
      "numeric",
    );
    expect(screen.getByLabelText(/Email/)).toHaveAttribute("type", "email");
  });

  it("strips non-digits from the mobile number", async () => {
    render(<ContactPanel />);
    await userEvent.type(screen.getByLabelText(/Mobile number/), "98765-43210x");
    expect(
      JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).mobile_number,
    ).toBe("9876543210");
  });

  it("persists the typed email to the draft", async () => {
    render(<ContactPanel />);
    await userEvent.type(screen.getByLabelText(/Email/), "ravi@acme.in");
    expect(
      JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).email,
    ).toBe("ravi@acme.in");
  });

  it("restores saved values from the draft on mount", () => {
    localStorage.setItem(
      EMPLOYEE_NEW_DRAFT_KEY,
      JSON.stringify({ mobile_number: "9876543210", email: "ravi@acme.in" }),
    );
    render(<ContactPanel />);
    expect(screen.getByLabelText(/Mobile number/)).toHaveValue("9876543210");
    expect(screen.getByLabelText(/Email/)).toHaveValue("ravi@acme.in");
  });
});
