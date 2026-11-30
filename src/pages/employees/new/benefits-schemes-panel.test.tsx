/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { BenefitsSchemesPanel } from "./benefits-schemes-panel";

afterEach(() => {
  cleanup();
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
});

describe("BenefitsSchemesPanel", () => {
  it("persists the pf_deduction switch", async () => {
    render(<BenefitsSchemesPanel />);
    await userEvent.click(screen.getByRole("switch", { name: /PF deduction/i }));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).pf_deduction).toBe(true);
  });

  it("persists the epf difference pill", async () => {
    render(<BenefitsSchemesPanel />);
    await userEvent.click(screen.getByRole("radio", { name: "Actual Basic" }));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).epf_difference_on).toBe("Actual Basic");
  });

  it("persists the esi_deduction switch", async () => {
    render(<BenefitsSchemesPanel />);
    await userEvent.click(screen.getByRole("switch", { name: /ESI deduction/i }));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).esi_deduction).toBe(true);
  });

  it("strips non-digits from the esi number", async () => {
    render(<BenefitsSchemesPanel />);
    await userEvent.type(screen.getByLabelText(/ESI number/), "3100-452198");
    expect(
      JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).esi_number,
    ).toBe("3100452198");
  });

  it("persists the uan number", async () => {
    render(<BenefitsSchemesPanel />);
    await userEvent.type(screen.getByLabelText(/UAN number/), "123456789012");
    expect(
      JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).uan_number,
    ).toBe("123456789012");
  });
});
