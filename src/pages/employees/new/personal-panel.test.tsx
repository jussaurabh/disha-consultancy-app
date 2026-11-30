/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { PersonalPanel } from "./personal-panel";

afterEach(() => {
  cleanup();
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
});

describe("PersonalPanel", () => {
  it("renders the five personal fields as pills, a picker, a select and two textareas", () => {
    render(<PersonalPanel />);
    expect(screen.getByRole("radio", { name: "Male" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Female" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Birth date/)).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: /Marital status/ }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Local address/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Permanent address/)).toBeInTheDocument();
  });

  it("persists the gender pill choice", async () => {
    render(<PersonalPanel />);
    await userEvent.click(screen.getByRole("radio", { name: "Male" }));
    expect(
      JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).gender,
    ).toBe("Male");
  });

  it("restores the gender pill choice from the draft on mount", () => {
    localStorage.setItem(
      EMPLOYEE_NEW_DRAFT_KEY,
      JSON.stringify({ gender: "Female" }),
    );
    render(<PersonalPanel />);
    expect(screen.getByRole("radio", { name: "Female" })).toBeChecked();
  });

  it("persists typed addresses to the draft", async () => {
    render(<PersonalPanel />);
    await userEvent.type(screen.getByLabelText(/Local address/), "12 MG Road");
    await userEvent.type(
      screen.getByLabelText(/Permanent address/),
      "Bengaluru 560001",
    );
    const draft = JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!);
    expect(draft.local_address).toBe("12 MG Road");
    expect(draft.permanent_address).toBe("Bengaluru 560001");
  });
});
