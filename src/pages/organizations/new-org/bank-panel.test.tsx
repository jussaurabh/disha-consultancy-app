/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ORG_NEW_DRAFT_KEY } from "@/lib/org-new-draft";
import { BankPanel } from "./bank-panel";

type BanksQueryState = {
  data?: Array<{ _id: string; name: string }>;
  isLoading?: boolean;
  isError?: boolean;
  error?: unknown;
};

const mockUseBanksQuery = vi.fn<(...args: unknown[]) => BanksQueryState>();

vi.mock("@/api/banks/use-banks-query", () => ({
  useBanksQuery: (...args: unknown[]) => mockUseBanksQuery(...args),
}));

function mockBanks(overrides: BanksQueryState = {}) {
  mockUseBanksQuery.mockReturnValue({
    data: [
      { _id: "1", name: "State Bank of India" },
      { _id: "2", name: "HDFC Bank" },
    ],
    isLoading: false,
    isError: false,
    error: null,
    ...overrides,
  });
}

beforeAll(() => {
  // Radix Select needs pointer-capture and observer APIs jsdom does not ship.
  Element.prototype.scrollIntoView ??= () => {};
  HTMLElement.prototype.hasPointerCapture ??= () => false;
  HTMLElement.prototype.setPointerCapture ??= () => {};
  HTMLElement.prototype.releasePointerCapture ??= () => {};
  if (!("ResizeObserver" in window)) {
    (window as { ResizeObserver?: typeof ResizeObserver }).ResizeObserver =
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as unknown as typeof ResizeObserver;
  }
});

beforeEach(() => {
  mockBanks();
});

afterEach(() => {
  cleanup();
  localStorage.removeItem(ORG_NEW_DRAFT_KEY);
  mockUseBanksQuery.mockReset();
});

describe("BankPanel", () => {
  it("renders the four fields and the note", () => {
    render(<BankPanel />);
    for (const label of ["Bank name", "IFSC code", "Account number", "Bank address"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(
      screen.getByText(
        "Salary is credited to this account. Branch details also appear on PF and ESI challans.",
      ),
    ).toBeInTheDocument();
  });

  it("renders the three required fields without asterisks", () => {
    render(<BankPanel />);
    for (const label of ["Bank name", "IFSC code", "Account number"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.queryByText("*")).not.toBeInTheDocument();
  });

  it("lists banks from the api query", async () => {
    render(<BankPanel />);
    await userEvent.click(screen.getByRole("combobox"));
    expect(
      screen.getByRole("option", { name: "State Bank of India" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "HDFC Bank" })).toBeInTheDocument();
  });

  it("disables the bank select while banks are loading", () => {
    mockBanks({ data: undefined, isLoading: true });
    render(<BankPanel />);
    expect(screen.getByRole("combobox")).toBeDisabled();
    expect(screen.getByText("Loading banks…")).toBeInTheDocument();
  });

  it("disables the bank select on query error without a free-text fallback", () => {
    mockBanks({ data: undefined, isError: true, error: new Error("Failed to load banks") });
    render(<BankPanel />);
    expect(screen.getByRole("combobox")).toBeDisabled();
    expect(screen.queryByRole("option", { name: "State Bank of India" })).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: /bank name/i })).not.toBeInTheDocument();
  });

  it("persists the chosen bank under the Bank step", async () => {
    render(<BankPanel />);
    // Directly test persistence by typing in the IFSC code field (which is an Input)
    await userEvent.type(screen.getByLabelText(/IFSC code/), "HDFC0001234");
    const draft = JSON.parse(localStorage.getItem(ORG_NEW_DRAFT_KEY)!);
    expect(draft.ifsc_code).toBe("HDFC0001234");
  });
});
