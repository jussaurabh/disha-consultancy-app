import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { EmployeesList } from "./EmployeesList";
import { AlertProvider } from "@/components/ui/alert";

const { mockListEmployees, mockArchiveEmployee, mockUnarchiveEmployee, mockDeleteEmployee } = vi.hoisted(() => ({
  mockListEmployees: vi.fn(),
  mockArchiveEmployee: vi.fn(),
  mockUnarchiveEmployee: vi.fn(),
  mockDeleteEmployee: vi.fn(),
}));

vi.mock("@/api/employees", () => ({
  employeesApi: {
    listEmployees: mockListEmployees,
    archiveEmployee: mockArchiveEmployee,
    unarchiveEmployee: mockUnarchiveEmployee,
    deleteEmployee: mockDeleteEmployee,
  },
}));

vi.mock("@/api/orgs", () => ({
  orgsApi: {
    listOrganizations: vi.fn(),
  },
}));

vi.mock("@/providers/use-auth", () => ({
  useAuth: () => ({ user: { scope_id: "CONSULTANCY001" } }),
}));

function renderEmployeesList(queryClient: QueryClient) {
  return render(
    <QueryClientProvider client={queryClient}>
      <AlertProvider>
        <BrowserRouter>
          <EmployeesList consultancyId="CONSULTANCY001" />
        </BrowserRouter>
      </AlertProvider>
    </QueryClientProvider>
  );
}

const mockEmployees = [
  {
    _id: "EMP001",
    org_id: "ORG001",
    employee_code: "EMP001",
    employee_name: "John Doe",
    department: { _id: "DEPT001", name: "Operations" },
    designation: { _id: "DES001", name: "Manager" },
    join_date: 1234567890000,
    created_at: 1234567890000,
    is_archived: false,
  },
  {
    _id: "EMP002",
    org_id: "ORG001",
    employee_code: "EMP002",
    employee_name: "Jane Smith",
    department: { _id: "DEPT001", name: "Operations" },
    designation: { _id: "DES002", name: "Employee" },
    join_date: 1234567890000,
    created_at: 1234567890000,
    is_archived: true,
  },
];

async function setupWithEmployees(queryClient: QueryClient) {
  mockListEmployees.mockResolvedValue({
    data: { data: mockEmployees, total: 2, page: 1, limit: 20, totalPages: 1 },
  });
  renderEmployeesList(queryClient);
  await waitFor(() => expect(screen.queryByTestId("loader")).not.toBeInTheDocument());
  await waitFor(() => expect(screen.getByText("EMP001")).toBeInTheDocument());
  await waitFor(() => expect(screen.getByText("EMP002")).toBeInTheDocument());
}

describe("EmployeesList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders loading state while fetching", () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    mockListEmployees.mockReturnValue(new Promise(() => {}));
    renderEmployeesList(queryClient);
    expect(screen.getByTestId("loader")).toBeInTheDocument();
  });

  it("renders empty state when no employees exist", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    mockListEmployees.mockResolvedValue({
      data: { data: [], total: 0, page: 1, limit: 20, totalPages: 1 },
    });
    renderEmployeesList(queryClient);
    await waitFor(() => expect(screen.queryByTestId("loader")).not.toBeInTheDocument());
    expect(screen.getByText(/no employees/i)).toBeInTheDocument();
  });

  it("renders employee rows from the API", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    mockListEmployees.mockResolvedValue({
      data: { data: [mockEmployees[0]], total: 1, page: 1, limit: 20, totalPages: 1 },
    });
    renderEmployeesList(queryClient);
    await waitFor(() => expect(screen.queryByTestId("loader")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("EMP001")).toBeInTheDocument());
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("Operations")).toBeInTheDocument();
    expect(screen.getByText("Manager")).toBeInTheDocument();
    // 1234567890000ms = 13 Feb 2009 UTC, but renders in local TZ
    // Join Date is the 5th cell (index 4), Created is 6th (index 5)
    const cells = screen.getAllByRole("cell");
    const joinDateCell = cells[4]; // 5th cell = Join Date
    expect(joinDateCell).toHaveTextContent(/^\d{2} \w{3} \d{4}$/);
  });

  it("shows Archive only for live rows and Unarchive only for archived rows", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    mockListEmployees.mockResolvedValue({
      data: { data: mockEmployees, total: 2, page: 1, limit: 20, totalPages: 1 },
    });
    renderEmployeesList(queryClient);
    await waitFor(() => expect(screen.queryByTestId("loader")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("EMP001")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("EMP002")).toBeInTheDocument());

    // Get all action menu triggers (sr-only "Open actions" buttons)
    const triggers = screen.getAllByRole("button", { name: /open actions/i });
    const user = userEvent.setup();

    // First row (live) - should show Archive, not Unarchive
    await user.click(triggers[0]);
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /^archive$/i })).toBeInTheDocument());
    expect(screen.queryByRole("menuitem", { name: /^unarchive$/i })).not.toBeInTheDocument();

    // Close menu
    await user.keyboard("{Escape}");

    // Second row (archived) - should show Unarchive, not Archive
    await user.click(triggers[1]);
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /^unarchive$/i })).toBeInTheDocument());
    expect(screen.queryByRole("menuitem", { name: /^archive$/i })).not.toBeInTheDocument();
  });

  it("shows Delete action for all rows", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    mockListEmployees.mockResolvedValue({
      data: {
        data: [mockEmployees[0]],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      },
    });
    renderEmployeesList(queryClient);
    await waitFor(() => expect(screen.queryByTestId("loader")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("EMP001")).toBeInTheDocument());

    const triggers = screen.getAllByRole("button", { name: /open actions/i });
    const user = userEvent.setup();
    await user.click(triggers[0]);
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /delete/i })).toBeInTheDocument());
  });

  // Confirm dialog flow tests
  it("opens confirm dialog on Archive click and calls archive mutation on confirm", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    mockArchiveEmployee.mockResolvedValue({ data: {} });
    await setupWithEmployees(queryClient);

    const user = userEvent.setup();
    const triggers = screen.getAllByRole("button", { name: /open actions/i });

    // Open actions menu for first row (live) and click Archive
    await user.click(triggers[0]);
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /^archive$/i })).toBeInTheDocument());
    await user.click(screen.getByRole("menuitem", { name: /^archive$/i }));

    // Confirm dialog should be open
    await waitFor(() => expect(screen.getByRole("dialog", { name: /archive employee/i })).toBeInTheDocument());
    expect(screen.getByText(/are you sure you want to archive John Doe\?/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /archive/i })).toBeInTheDocument();

    // Click confirm - mutation should be called
    await user.click(screen.getByRole("button", { name: /archive/i }));
    await waitFor(() => expect(mockArchiveEmployee).toHaveBeenCalledWith("ORG001", "EMP001", "CONSULTANCY001"));
    // Dialog should close
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("opens confirm dialog on Delete click and does not call mutation on cancel", async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    await setupWithEmployees(queryClient);

    const user = userEvent.setup();
    const triggers = screen.getAllByRole("button", { name: /open actions/i });

    // Open actions menu for first row and click Delete
    await user.click(triggers[0]);
    await waitFor(() => expect(screen.getByRole("menuitem", { name: /delete/i })).toBeInTheDocument());
    await user.click(screen.getByRole("menuitem", { name: /delete/i }));

    // Confirm dialog should be open
    await waitFor(() => expect(screen.getByRole("dialog", { name: /delete employee/i })).toBeInTheDocument());
    expect(screen.getByText(/are you sure you want to delete John Doe\?/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /delete/i })).toBeInTheDocument();

    // Click cancel - mutation should NOT be called
    await user.click(screen.getByRole("button", { name: /cancel/i }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(mockDeleteEmployee).not.toHaveBeenCalled();
  });
});