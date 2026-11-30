import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CorePanel } from "./core-panel";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { orgsApi } from "@/api/orgs";

vi.mock("@/api/orgs", () => ({ orgsApi: { getOrg: vi.fn(), listOrgs: vi.fn() } }));
vi.mock("@/providers/use-auth", () => ({ useAuth: () => ({ user: { scope_id: "c1" } }) }));

function renderPanel(entry = "/") {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[entry]}><CorePanel /></MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => { cleanup(); localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY); });

it("locks the org picker when ?org_id= is present and shows that org", async () => {
  vi.mocked(orgsApi.getOrg).mockResolvedValue({ data: { _id: "o1", company_name: "Acme" } } as never);
  renderPanel("/?org_id=o1");
  await screen.findByText("Acme");
  // The join-date picker renders a second (calendar) button, so target the
  // org trigger by its accessible name instead of any single button.
  expect(screen.getByRole("button", { name: "Acme" })).toBeDisabled();
  const stored = JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!);
  expect(stored.org_id).toBe("o1");
});

it("persists the typed name to the employee draft", async () => {
  renderPanel("/");
  await userEvent.type(screen.getByLabelText(/Employee name/), "Ravi Kumar");
  const stored = JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!);
  expect(stored.employee_name).toBe("Ravi Kumar");
});

it("persists the typed employee code to the employee draft", async () => {
  renderPanel("/");
  await userEvent.type(screen.getByLabelText(/Employee code/), "EMP001");
  const stored = JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!);
  expect(stored.employee_code).toBe("EMP001");
});
