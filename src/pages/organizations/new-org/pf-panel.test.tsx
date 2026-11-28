/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ORG_NEW_DRAFT_KEY } from "@/lib/org-new-draft";
import { PfPanel } from "./pf-panel";

afterEach(() => {
  cleanup();
  localStorage.removeItem(ORG_NEW_DRAFT_KEY);
});

describe("PfPanel", () => {
  it("renders all 16 fields with Basic selected by default", () => {
    render(<PfPanel />);
    for (const label of [
      "PF number",
      "PF start date",
      "PF office",
      "PF group",
      "PF company group",
      "PF limit",
      "Extension code",
      "Diff EPF",
      "PF calculated on",
      "Pension (A/C 10)",
      "A/C-2",
      "A/C-2 min (Rs.)",
      "A/C-21",
      "A/C-21 min (Rs.)",
      "A/C-22",
      "A/C-22 min (Rs.)",
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.getByRole("group", { name: "PF start date" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Basic" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Allowance" })).not.toBeChecked();
  });

  it("persists the radio choice under the PF step", async () => {
    render(<PfPanel />);
    await userEvent.click(screen.getByRole("radio", { name: "Allowance" }));
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.pf_calculated_on).toBe("allowance");
  });

  it("persists Pension (A/C 10) typed 8.33 as the number 8.33", async () => {
    render(<PfPanel />);
    await userEvent.type(screen.getByLabelText("Pension (A/C 10)"), "8.33");
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.pension_ac10).toBe(8.33);
    expect(typeof draft.pension_ac10).toBe("number");
  });

  it("persists clearing Pension (A/C 10) as an empty string, not NaN", async () => {
    render(<PfPanel />);
    const pension = screen.getByLabelText("Pension (A/C 10)");
    await userEvent.type(pension, "8.33");
    await userEvent.type(pension, "{backspace}{backspace}{backspace}{backspace}");
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.pension_ac10).toBe("");
  });

  it("persists all nine numeric PF fields as numbers", async () => {
    render(<PfPanel />);
    await userEvent.type(screen.getByLabelText("PF limit"), "15000");
    await userEvent.type(screen.getByLabelText("Diff EPF"), "0");
    await userEvent.type(screen.getByLabelText("Pension (A/C 10)"), "8.33");
    await userEvent.type(screen.getByLabelText("A/C-2"), "3.67");
    await userEvent.type(screen.getByLabelText("A/C-2 min (Rs.)"), "15000");
    await userEvent.type(screen.getByLabelText("A/C-21"), "0.5");
    await userEvent.type(screen.getByLabelText("A/C-21 min (Rs.)"), "15001");
    await userEvent.type(screen.getByLabelText("A/C-22"), "0.5");
    await userEvent.type(screen.getByLabelText("A/C-22 min (Rs.)"), "15002");
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.pf_limit).toBe(15000);
    expect(draft.diff_epf).toBe(0);
    expect(draft.pension_ac10).toBe(8.33);
    expect(draft.ac2).toBe(3.67);
    expect(draft.ac2_min).toBe(15000);
    expect(draft.ac21).toBe(0.5);
    expect(draft.ac21_min).toBe(15001);
    expect(draft.ac22).toBe(0.5);
    expect(draft.ac22_min).toBe(15002);
    for (const key of [
      "pf_limit",
      "diff_epf",
      "ac2",
      "ac2_min",
      "ac21",
      "ac21_min",
      "ac22",
      "ac22_min",
      "pension_ac10",
    ]) {
      expect(typeof draft[key]).toBe("number");
    }
  });
});