/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { departmentsApi } from "@/api/departments";
import { designationsApi } from "@/api/designations";
import { banksApi } from "@/api/banks";
import { EmploymentBankingPanel } from "./employment-banking-panel";

vi.mock("@/api/departments", () => ({ departmentsApi: { list: vi.fn() } }));
vi.mock("@/api/designations", () => ({ designationsApi: { list: vi.fn() } }));
vi.mock("@/api/banks", () => ({ banksApi: { getBanks: vi.fn() } }));
vi.mock("@/providers/use-auth", () => ({ useAuth: () => ({ user: { scope_id: "c1" } }) }));

function seedDraft(values: Record<string, unknown>) {
  localStorage.setItem(EMPLOYEE_NEW_DRAFT_KEY, JSON.stringify(values));
}

const renderPanel = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <EmploymentBankingPanel />
    </QueryClientProvider>,
  );

afterEach(() => {
  cleanup();
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
});

describe("EmploymentBankingPanel", () => {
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

  it("lists banks and persists the chosen bank_id", async () => {
    vi.mocked(banksApi.getBanks).mockResolvedValue([{ _id: "b1", name: "HDFC" }] as never);
    renderPanel();
    await userEvent.click(screen.getByRole("button", { name: /Select bank/i }));
    await userEvent.click(await screen.findByText("HDFC"));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).bank_id).toBe("b1");
  });

  it("strips non-digits from the account number", async () => {
    renderPanel();
    await userEvent.type(screen.getByLabelText(/Account number/), "1234-5678-90");
    expect(
      JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).account_number,
    ).toBe("1234567890");
  });

  it("uppercases the IFSC code", async () => {
    renderPanel();
    await userEvent.type(screen.getByLabelText(/IFSC code/), "sbin0001234");
    expect(
      JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).ifsc_code,
    ).toBe("SBIN0001234");
  });
});
