/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { banksApi } from "@/api/banks";
import { BankingPanel } from "./banking-panel";

vi.mock("@/api/banks", () => ({ banksApi: { getBanks: vi.fn() } }));

afterEach(() => {
  cleanup();
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
});

describe("BankingPanel", () => {
  it("lists banks and persists the chosen bank_id", async () => {
    vi.mocked(banksApi.getBanks).mockResolvedValue([{ _id: "b1", name: "HDFC" }] as never);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <BankingPanel />
      </QueryClientProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: /Select bank/i }));
    await userEvent.click(await screen.findByText("HDFC"));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).bank_id).toBe("b1");
  });
});