import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import NewEmployeePage from "./new";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"; // AlertProvider per payroll-section.test.tsx
import { AlertProvider } from "@/components/ui/alert";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { employeesApi } from "@/api/employees";

vi.mock("@/api/employees", () => ({ employeesApi: { createEmployee: vi.fn(), uploadAvatar: vi.fn() } }));
vi.mock("@/api/orgs", () => ({ orgsApi: { getOrg: vi.fn(), listOrgs: vi.fn() } }));
vi.mock("@/providers/use-auth", () => ({ useAuth: () => ({ user: { scope_id: "c1" } }) }));
vi.mock("@/api/departments", () => ({ departmentsApi: { list: vi.fn() } }));
vi.mock("@/api/designations", () => ({ designationsApi: { list: vi.fn() } }));

function renderNewPage() {
  const router = createMemoryRouter(
    [
      { path: "/organizations/:org_id/employees/new", element: <NewEmployeePage /> },
      { path: "/organizations/:id", element: <div>org detail</div> },
    ],
    { initialEntries: ["/organizations/o1/employees/new"] },
  );
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AlertProvider>
        <RouterProvider router={router} />
      </AlertProvider>
    </QueryClientProvider>,
  );
  return router;
}

beforeEach(() => {
  localStorage.setItem(
    EMPLOYEE_NEW_DRAFT_KEY,
    JSON.stringify({ org_id: "o1", employee_name: "Ravi Kumar", join_date: "2026-04-01" }),
  );
});
afterEach(() => { cleanup(); localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY); });

it("submits the whitelisted payload with an epoch join_date and clears the draft", async () => {
  vi.mocked(employeesApi.createEmployee).mockResolvedValue({ data: { _id: "e1", employee_code: "EMP001" } } as never);
  renderNewPage();
  for (let i = 0; i < 5; i += 1) {
    await userEvent.click(screen.getByRole("button", { name: /continue/i }));
  }
  await userEvent.click(screen.getByRole("button", { name: "Create employee" }));
  await waitFor(() => expect(employeesApi.createEmployee).toHaveBeenCalledTimes(1));
  const [orgId, body, consultancyId] = vi.mocked(employeesApi.createEmployee).mock.calls[0];
  expect(orgId).toBe("o1");
  expect(consultancyId).toBe("c1");
  expect(body.join_date).toBe(new Date("2026-04-01").getTime());
  expect(body.employee_name).toBe("Ravi Kumar");
  await waitFor(() => expect(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)).toBeNull());
});

it("ignores a second click while the create is pending", async () => {
  vi.mocked(employeesApi.createEmployee).mockImplementation(() => new Promise(() => {}));
  renderNewPage();
  for (let i = 0; i < 5; i += 1) {
    await userEvent.click(screen.getByRole("button", { name: /continue/i }));
  }
  await userEvent.click(screen.getByRole("button", { name: "Create employee" }));
  await userEvent.click(screen.getByRole("button", { name: "Create employee" }));
  expect(employeesApi.createEmployee).toHaveBeenCalledTimes(1);
});