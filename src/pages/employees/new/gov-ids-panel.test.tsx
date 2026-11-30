/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { GovIdsPanel } from "./gov-ids-panel";

afterEach(() => {
  cleanup();
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
});

describe("GovIdsPanel", () => {
  it("uppercases the PAN as typed", async () => {
    render(<GovIdsPanel />);
    await userEvent.type(screen.getByLabelText(/PAN/), "abcde1234f");
    expect(
      JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).pan_number,
    ).toBe("ABCDE1234F");
  });

  it("strips non-digits from the Aadhaar number", async () => {
    render(<GovIdsPanel />);
    await userEvent.type(screen.getByLabelText(/Aadhaar number/), "1234-5678");
    expect(
      JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).aadhaar_number,
    ).toBe("12345678");
  });
});
