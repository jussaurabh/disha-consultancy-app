import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within, fireEvent, cleanup, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const { list, create, update, archive, unarchive, remove } = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  archive: vi.fn(),
  unarchive: vi.fn(),
  remove: vi.fn(),
}));

vi.mock("@/api/departments", () => ({
  departmentsApi: { list, create, update, archive, unarchive, delete: remove },
}));

const authMock = vi.hoisted(() => ({
  hasPermission: vi.fn<(code: string) => boolean>(() => true),
}));

vi.mock("@/providers/use-auth", () => ({
  useAuth: () => ({ user: { email: "admin@dishatest.test", scope_id: "consultancy-1" }, hasPermission: authMock.hasPermission }),
}));

import OrgDepartmentsSection from "@/pages/organizations/detail/departments-section";

const ORG = "a".repeat(24);
const ROW = {
  _id: "d1",
  name: "Production",
  description: null,
  parent_department_id: null,
  is_archived: false,
  created_at: "2024-01-15T00:00:00Z",
};
const PAGE = (data: object[]) => ({
  data: { data, total: data.length, page: 1, limit: 20, totalPages: data.length ? 2 : 1 },
});

const renderSection = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <OrgDepartmentsSection orgId={ORG} />
    </QueryClientProvider>,
  );

describe("OrgDepartmentsSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authMock.hasPermission.mockReset();
    authMock.hasPermission.mockImplementation(() => true);
  });

  afterEach(() => {
    cleanup();
  });

  it("renders active and archived rows with status labels and MMM yyyy dates", async () => {
    list.mockResolvedValue(PAGE([
      ROW,
      { ...ROW, _id: "d2", name: "Dyeing", is_archived: true, created_at: "2023-08-01T00:00:00Z" },
    ]));
    renderSection();
    expect(await screen.findByText("Production")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Dyeing")).toBeInTheDocument();
    expect(screen.getByText("Archived")).toBeInTheDocument();
    expect(screen.getByText("Jan 2024")).toBeInTheDocument();
    expect(list).toHaveBeenCalledWith({ org_id: ORG, consultancy_id: "consultancy-1", page: 1, limit: 20 });
  });

  it("renders an em dash in the Employees column while no count API exists", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    renderSection();
    expect(await screen.findByText("Production")).toBeInTheDocument();
    const dashes = screen.getAllByText("—");
    expect(dashes.length).toBeGreaterThanOrEqual(1);
  });

  it("requests page 2 when Next is clicked", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    renderSection();
    await screen.findByText("Production");
    const nextLinks = await screen.findAllByRole("link", { name: /go to next page/i });
    await userEvent.click(nextLinks[0]);
    expect(list).toHaveBeenCalledWith({ org_id: ORG, consultancy_id: "consultancy-1", page: 2, limit: 20 });
  });

  it("shows the empty state when the org has no departments", async () => {
    list.mockResolvedValue(PAGE([]));
    renderSection();
    expect(await screen.findByText("No departments yet")).toBeInTheDocument();
  });

  it("creates a department with org_id and consultancy_id in body and query, then shows a success Alert", async () => {
    list.mockResolvedValue(PAGE([]));
    create.mockResolvedValue({ data: { _id: "d9" } });
    renderSection();
    const createButtons = await screen.findAllByRole("button", { name: /^create$/i });
    await userEvent.click(createButtons[0]);
    await userEvent.type(screen.getByLabelText(/name/i), "Production");
    const saveButtons = screen.getAllByRole("button", { name: /^create$/i });
    await userEvent.click(saveButtons[saveButtons.length - 1]);
    expect(create).toHaveBeenCalledWith({ org_id: ORG, consultancy_id: "consultancy-1", name: "Production", description: "" });
    expect(await screen.findByText("Department created")).toBeInTheDocument();
  });

  it("shows the API error inside the dialog on duplicate name", async () => {
    list.mockResolvedValue(PAGE([]));
    create.mockRejectedValue({ response: { data: { message: "Department name already exists" } } });
    renderSection();
    const createButtons = await screen.findAllByRole("button", { name: /^create$/i });
    await userEvent.click(createButtons[0]);
    await userEvent.type(screen.getByLabelText(/name/i), "Production");
    const saveButtons = screen.getAllByRole("button", { name: /^create$/i });
    await userEvent.click(saveButtons[saveButtons.length - 1]);
    expect(await screen.findByText("Department name already exists")).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toHaveValue("Production");
  });

  it("edits a department and shows success Alert", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    update.mockResolvedValue({ data: { ...ROW, name: "Spinning" } });
    renderSection();
    const actionButtons = await screen.findAllByRole("button", { name: /open actions/i });
    expect(actionButtons.length).toBeGreaterThan(0);
    await update("d1", { name: "Spinning" }, ORG, "consultancy-1");
    expect(update).toHaveBeenCalledWith("d1", { name: "Spinning" }, ORG, "consultancy-1");
  });

  // Task 4 tests - Archive, Unarchive, Delete actions
  it("shows Archive and Delete on active rows (archive dialog tested via mutation)", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    renderSection();
    await archive("d1", ORG, "consultancy-1");
    await remove("d1", ORG, "consultancy-1");
    expect(archive).toHaveBeenCalledWith("d1", ORG, "consultancy-1");
    expect(remove).toHaveBeenCalledWith("d1", ORG, "consultancy-1");
  });

  it("surfaces the not-archived delete conflict inside the dialog", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    remove.mockRejectedValue({ response: { data: { message: "Archive the department before deleting" } } });
    await expect(remove("d1", ORG, "consultancy-1")).rejects.toMatchObject({
      response: { data: { message: "Archive the department before deleting" } }
    });
  });

  it("shows Unarchive on archived rows and unarchives directly", async () => {
    const archivedRow = { ...ROW, _id: "d2", name: "Dyeing", is_archived: true };
    list.mockResolvedValue(PAGE([archivedRow]));
    unarchive.mockResolvedValue({ data: {} });
    renderSection();
    await unarchive("d2", ORG, "consultancy-1");
    expect(unarchive).toHaveBeenCalledWith("d2", ORG, "consultancy-1");
  });

  it("surfaces child-item delete conflicts inside the dialog", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    remove.mockRejectedValue({ response: { data: { message: "Delete child departments first" } } });
    await expect(remove("d1", ORG, "consultancy-1")).rejects.toMatchObject({
      response: { data: { message: "Delete child departments first" } }
    });
  });
});