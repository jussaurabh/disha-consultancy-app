/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ORG_NEW_DRAFT_KEY } from "@/lib/org-new-draft";
import { PayrollPanel } from "./payroll-panel";

afterEach(() => {
  cleanup();
  localStorage.removeItem(ORG_NEW_DRAFT_KEY);
});

describe("PayrollPanel", () => {
  it("renders all 15 fields, four selects, and four switches", () => {
    render(<PayrollPanel />);
    for (const label of [
      "PAN number",
      "TAN number",
      "PT number",
      "PT as per employee state",
      "Professional tax",
      "IT auto",
      "Pay scale on",
      "Leave method",
      "Leave calculated on",
      "Min. wage limit",
      "Bonus %",
      "Bonus limit",
      "OT on",
      "OT ratio",
      "ESI on OT",
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.getAllByRole("combobox")).toHaveLength(4);
    expect(screen.getByRole("switch", { name: "PT as per employee state" })).toBeChecked();
    expect(screen.getByRole("switch", { name: "Professional tax" })).toBeChecked();
    expect(screen.getByRole("switch", { name: "IT auto" })).not.toBeChecked();
    expect(screen.getByRole("switch", { name: "ESI on OT" })).not.toBeChecked();
  });

  it("persists toggling IT auto under the Payroll step", async () => {
    render(<PayrollPanel />);
    await userEvent.click(screen.getByRole("switch", { name: "IT auto" }));
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.it_auto).toBe(true);
  });

  it("persists Bonus % typed 8.33 as the number 8.33", async () => {
    render(<PayrollPanel />);
    await userEvent.type(screen.getByLabelText("Bonus %"), "8.33");
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.bonus_percent).toBe(8.33);
    expect(typeof draft.bonus_percent).toBe("number");
  });

  it("persists clearing Bonus % as an empty string, not NaN", async () => {
    render(<PayrollPanel />);
    const bonus = screen.getByLabelText("Bonus %");
    await userEvent.type(bonus, "8.33");
    await userEvent.type(bonus, "{backspace}{backspace}{backspace}{backspace}");
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.bonus_percent).toBe("");
  });

  it("persists PAN typed aact1234a as AACT1234A", async () => {
    render(<PayrollPanel />);
    await userEvent.type(screen.getByLabelText(/PAN number/), "aact1234a");
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.pan_number).toBe("AACT1234A");
  });

  it("persists TAN typed blrm12345c as BLRM12345C", async () => {
    render(<PayrollPanel />);
    await userEvent.type(screen.getByLabelText("TAN number"), "blrm12345c");
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.tan_number).toBe("BLRM12345C");
  });
});