/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { EsiPanel } from "./esi-panel";

afterEach(() => {
  cleanup();
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
});

describe("EsiPanel", () => {
  it("persists the esi_deduction switch", async () => {
    render(<EsiPanel />);
    await userEvent.click(screen.getByRole("switch", { name: /ESI deduction/i }));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).esi_deduction).toBe(true);
  });
});