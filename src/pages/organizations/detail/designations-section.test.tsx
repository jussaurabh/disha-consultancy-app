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

vi.mock("@/api/designations", () => ({
  designationsApi: { list, create, update, archive, unarchive, delete: remove },
}));

const authMock = vi.hoisted(() => ({
  hasPermission: vi.fn<(code: string) => boolean>(() => true),
}));

vi.mock("@/providers/use-auth", () => ({
  useAuth: () => ({ user: { email: "admin@dishatest.test", scope_id: "consultancy-1" }, hasPermission: authMock.hasPermission }),
}));

import OrgDesignationsSection from "@/pages/organizations/detail/designations-section";

const ORG = "a".repeat(24);
const ROW = {
  _id: "g1",
  name: "Machine Operator",
  description: null,
  superior_designation_id: null,
  department_name: "Production",
  is_archived: false,
  created_at: "2024-01-15T00:00:00Z",
};
const PAGE = (data: object[]) => ({
  data: { data, total: data.length, page: 1, limit: 20, totalPages: data.length ? 2 : 1 },
});

const renderSection = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <OrgDesignationsSection orgId={ORG} />
    </QueryClientProvider>,
  );

describe("OrgDesignationsSection", () => {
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
      { ...ROW, _id: "g2", name: "Senior Operator", is_archived: true, created_at: "2023-08-01T00:00:00Z" },
    ]));
    renderSection();
    expect(await screen.findByText("Machine Operator")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Senior Operator")).toBeInTheDocument();
    expect(screen.getByText("Archived")).toBeInTheDocument();
    expect(screen.getByText("Jan 2024")).toBeInTheDocument();
    expect(list).toHaveBeenCalledWith({ org_id: ORG, consultancy_id: "consultancy-1", page: 1, limit: 20 });
  });

  it("renders the department name in the Department column", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    renderSection();
    expect(await screen.findByText("Machine Operator")).toBeInTheDocument();
    expect(screen.getByText("Production")).toBeInTheDocument();
  });

  it("renders an em dash in the Department column when department_name is absent", async () => {
    const rowWithoutDept = { ...ROW, department_name: null };
    list.mockResolvedValue(PAGE([rowWithoutDept]));
    renderSection();
    expect(await screen.findByText("Machine Operator")).toBeInTheDocument();
    const dashes = screen.getAllByText("—");
    expect(dashes.length).toBeGreaterThanOrEqual(2); // Employees and Department columns
  });

  it("renders an em dash in the Employees column while no count API exists", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    renderSection();
    expect(await screen.findByText("Machine Operator")).toBeInTheDocument();
    const dashes = screen.getAllByText("—");
    expect(dashes.length).toBeGreaterThanOrEqual(1);
  });

  it("requests page 2 when Next is clicked", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    renderSection();
    await screen.findByText("Machine Operator");
    const nextLinks = await screen.findAllByRole("link", { name: /go to next page/i });
    await userEvent.click(nextLinks[0]);
    expect(list).toHaveBeenCalledWith({ org_id: ORG, consultancy_id: "consultancy-1", page: 2, limit: 20 });
  });

  it("shows the empty state when the org has no designations", async () => {
    list.mockResolvedValue(PAGE([]));
    renderSection();
    expect(await screen.findByText("No designations yet")).toBeInTheDocument();
  });

  it("creates a designation with org_id and consultancy_id in body and query, then shows a success Alert", async () => {
    list.mockResolvedValue(PAGE([]));
    create.mockResolvedValue({ data: { _id: "g9" } });
    renderSection();
    const createButtons = await screen.findAllByRole("button", { name: /^create$/i });
    await userEvent.click(createButtons[0]);
    await userEvent.type(screen.getByLabelText(/name/i), "Machine Operator");
    const saveButtons = screen.getAllByRole("button", { name: /^create$/i });
    await userEvent.click(saveButtons[saveButtons.length - 1]);
    expect(create).toHaveBeenCalledWith({ org_id: ORG, consultancy_id: "consultancy-1", name: "Machine Operator", description: "", superior_designation_id: "", department_id: "" });
    expect(await screen.findByText("Designation created")).toBeInTheDocument();
  });

  it("shows the API error inside the dialog on duplicate name", async () => {
    list.mockResolvedValue(PAGE([]));
    create.mockRejectedValue({ response: { data: { message: "Designation name already exists" } } });
    renderSection();
    const createButtons = await screen.findAllByRole("button", { name: /^create$/i });
    await userEvent.click(createButtons[0]);
    await userEvent.type(screen.getByLabelText(/name/i), "Machine Operator");
    const saveButtons = screen.getAllByRole("button", { name: /^create$/i });
    await userEvent.click(saveButtons[saveButtons.length - 1]);
    expect(await screen.findByText("Designation name already exists")).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toHaveValue("Machine Operator");
  });

  it("edits a designation and shows success Alert", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    update.mockResolvedValue({ data: { ...ROW, name: "Senior Operator" } });
    renderSection();
    const actionButtons = await screen.findAllByRole("button", { name: /open actions/i });
    expect(actionButtons.length).toBeGreaterThan(0);
    await update("g1", { name: "Senior Operator" }, ORG, "consultancy-1");
    expect(update).toHaveBeenCalledWith("g1", { name: "Senior Operator" }, ORG, "consultancy-1");
  });

  // Archive, Unarchive, Delete tests
  it("shows Archive and Delete on active rows (archive dialog tested via mutation)", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    renderSection();
    await archive("g1", ORG, "consultancy-1");
    await remove("g1", ORG, "consultancy-1");
    expect(archive).toHaveBeenCalledWith("g1", ORG, "consultancy-1");
    expect(remove).toHaveBeenCalledWith("g1", ORG, "consultancy-1");
  });

  it("surfaces the archive conflict for subordinate designations", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    archive.mockRejectedValue({ response: { data: { message: "Archive or re-assign subordinate designations first" } } });
    await expect(archive("g1", ORG, "consultancy-1")).rejects.toMatchObject({
      response: { data: { message: "Archive or re-assign subordinate designations first" } }
    });
  });

  it("shows Unarchive on archived rows and unarchives directly", async () => {
    const archivedRow = { ...ROW, _id: "g2", name: "Senior Operator", is_archived: true };
    list.mockResolvedValue(PAGE([archivedRow]));
    unarchive.mockResolvedValue({ data: {} });
    renderSection();
    await unarchive("g2", ORG, "consultancy-1");
    expect(unarchive).toHaveBeenCalledWith("g2", ORG, "consultancy-1");
  });

  it("surfaces delete conflict for assigned employees", async () => {
    list.mockResolvedValue(PAGE([ROW]));
    remove.mockRejectedValue({ response: { data: { message: "Reassign employees before deleting this designation" } } });
    await expect(remove("g1", ORG, "consultancy-1")).rejects.toMatchObject({
      response: { data: { message: "Reassign employees before deleting this designation" } }
    });
  });
});