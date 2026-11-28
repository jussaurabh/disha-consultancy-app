/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ORG_NEW_DRAFT_KEY } from "@/lib/org-new-draft";
import { EsiPanel } from "./esi-panel";

afterEach(() => {
  cleanup();
  localStorage.removeItem(ORG_NEW_DRAFT_KEY);
});

describe("EsiPanel", () => {
  it("renders all 8 fields with Gross selected by default", () => {
    render(<EsiPanel />);
    for (const label of [
      "ESI number",
      "ESI start date",
      "Local office",
      "ESI company group",
      "ESI limit",
      "Employee %",
      "Employer %",
      "ESI calculated on",
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.getByRole("group", { name: "ESI start date" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Gross" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "All components" })).not.toBeChecked();
  });

  it("persists the radio choice under the ESI step", async () => {
    render(<EsiPanel />);
    await userEvent.click(screen.getByRole("radio", { name: "All components" }));
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.esi_calculated_on).toBe("all_components");
  });

  it("persists Employee % typed 0.75 as the number 0.75", async () => {
    render(<EsiPanel />);
    await userEvent.type(screen.getByLabelText("Employee %"), "0.75");
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.employee_percent).toBe(0.75);
    expect(typeof draft.employee_percent).toBe("number");
  });

  it("persists clearing Employer % as an empty string, not NaN", async () => {
    render(<EsiPanel />);
    const employer = screen.getByLabelText("Employer %");
    await userEvent.type(employer, "3.25");
    await userEvent.type(employer, "{backspace}{backspace}{backspace}{backspace}");
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.employer_percent).toBe("");
  });

  it("persists all three numeric ESI fields as numbers", async () => {
    render(<EsiPanel />);
    await userEvent.type(screen.getByLabelText("ESI limit"), "21000");
    await userEvent.type(screen.getByLabelText("Employee %"), "0.75");
    await userEvent.type(screen.getByLabelText("Employer %"), "3.25");
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.esi_limit).toBe(21000);
    expect(draft.employee_percent).toBe(0.75);
    expect(draft.employer_percent).toBe(3.25);
    for (const key of ["esi_limit", "employee_percent", "employer_percent"]) {
      expect(typeof draft[key]).toBe("number");
    }
  });
});