/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { LeaveBonusPanel } from "./leave-bonus-panel";

afterEach(() => {
  cleanup();
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
});

describe("LeaveBonusPanel", () => {
  it("persists the bonus switch", async () => {
    render(<LeaveBonusPanel />);
    await userEvent.click(screen.getByRole("switch", { name: /Bonus/i }));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).bonus).toBe(true);
  });

  it("persists the leave_encashment switch", async () => {
    render(<LeaveBonusPanel />);
    await userEvent.click(screen.getByRole("switch", { name: /Leave encashment/i }));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).leave_encashment).toBe(true);
  });
});
