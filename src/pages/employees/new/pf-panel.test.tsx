/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { PfPanel } from "./pf-panel";

afterEach(() => {
  cleanup();
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
});

describe("PfPanel", () => {
  it("persists the pf_deduction switch", async () => {
    render(<PfPanel />);
    await userEvent.click(screen.getByRole("switch", { name: /PF deduction/i }));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).pf_deduction).toBe(true);
  });

  it("persists the epf difference pill", async () => {
    render(<PfPanel />);
    await userEvent.click(screen.getByRole("radio", { name: "Actual Basic" }));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).epf_difference_on).toBe("Actual Basic");
  });
});