import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const { list } = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock("@/api/departments", () => ({ departmentsApi: { list } }));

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
    expect(list).toHaveBeenCalledWith({ org_id: ORG, page: 1, limit: 20 });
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
    expect(list).toHaveBeenCalledWith({ org_id: ORG, page: 2, limit: 20 });
  });

  it("shows the empty state when the org has no departments", async () => {
    list.mockResolvedValue(PAGE([]));
    renderSection();
    expect(await screen.findByText("No departments yet")).toBeInTheDocument();
  });
});