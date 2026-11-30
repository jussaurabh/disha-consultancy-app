/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { departmentsApi } from "@/api/departments";
import { designationsApi } from "@/api/designations";
import { EmploymentPanel } from "./employment-panel";

vi.mock("@/api/departments", () => ({ departmentsApi: { list: vi.fn() } }));
vi.mock("@/api/designations", () => ({ designationsApi: { list: vi.fn() } }));
vi.mock("@/providers/use-auth", () => ({ useAuth: () => ({ user: { scope_id: "c1" } }) }));

function seedDraft(values: Record<string, unknown>) {
  localStorage.setItem(EMPLOYEE_NEW_DRAFT_KEY, JSON.stringify(values));
}

const renderPanel = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <EmploymentPanel />
    </QueryClientProvider>,
  );

afterEach(() => {
  cleanup();
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
});

describe("EmploymentPanel", () => {
  it("disables role lookups until an organization is chosen", () => {
    seedDraft({ employee_name: "Ravi", join_date: "2026-04-01" });
    renderPanel();
    expect(screen.getByRole("button", { name: /select department/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /select designation/i })).toBeDisabled();
    expect(screen.getAllByText(/select an organization/i).length).toBeGreaterThan(0);
  });

  it("loads departments for the drafted org and persists the choice", async () => {
    seedDraft({ employee_name: "Ravi", join_date: "2026-04-01", org_id: "o1" });
    vi.mocked(departmentsApi.list).mockResolvedValue({
      data: { data: [{ _id: "d1", name: "Assembly" }], page: 1, totalPages: 1 },
    } as never);
    renderPanel();
    await userEvent.click(screen.getByRole("button", { name: /select department/i }));
    await userEvent.click(await screen.findByText("Assembly"));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).department_id).toBe("d1");
  });
});