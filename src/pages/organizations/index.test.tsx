import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OrganizationsPage from "./index";

interface ListOrgsResponse {
  data: Array<{
    _id: string;
    company_name: string;
    cno: string;
    state: string;
    status: string;
    consultancy_id: string;
  }>;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const { listOrgsMock, listResponse } = vi.hoisted(() => {
  const listResponse: ListOrgsResponse = {
    data: [
      { _id: "1", company_name: "Sri Venkateswara Textiles", cno: "C001", state: "Karnataka", status: "active", consultancy_id: "consultancy-1" },
      { _id: "2", company_name: "Nagpur Steel Works", cno: "C002", state: "Maharashtra", status: "inactive", consultancy_id: "consultancy-1" },
    ],
    total: 24,
    page: 1,
    limit: 10,
    totalPages: 3,
  };
  // Wrap in AxiosResponse-like object with .data property
  const axiosResponse = { data: listResponse };
  return {
    listOrgsMock: vi.fn().mockResolvedValue(axiosResponse),
    listResponse,
  };
});

vi.mock("@/api/orgs", () => ({
  orgsApi: {
    listOrgs: listOrgsMock,
  },
}));

vi.mock("@/providers/use-auth", () => ({
  useAuth: () => ({
    user: { scope_id: "consultancy-1" },
    hasPermission: () => true,
  }),
}));

function LocationProbe() {
  const location = useLocation();
  return <span data-testid="location">{location.pathname + location.search}</span>;
}

function renderPage(initialEntry = "/organizations") {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <LocationProbe />
        <Routes>
          <Route path="/organizations" element={<OrganizationsPage />} />
          <Route path="/organizations/new" element={<div>new org page</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  listOrgsMock.mockClear();
  listOrgsMock.mockResolvedValue({ data: listResponse });
});

afterEach(() => {
  cleanup();
});

describe("OrganizationsPage", () => {
  it("renders the organizations variant by default with real counts", async () => {
    renderPage();
    expect(await screen.findByText("Client companies · 24 total")).toBeInTheDocument();
    expect(screen.getByText("Organizations")).toBeInTheDocument();
    expect(screen.getByText("Sri Venkateswara Textiles")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/organizations");
    expect(listOrgsMock).toHaveBeenCalledWith("consultancy-1", { include_archived: false });
  });

  it("links Create organization to the new-organization page", async () => {
    renderPage();
    const link = await screen.findByRole("link", { name: /create organization/i });
    expect(link).toHaveAttribute("href", "/organizations/new");
  });

  it("aligns the title zone with the shell padding", async () => {
    const { container } = renderPage();
    await screen.findByText("Organizations");
    expect(container.querySelector('[data-slot="page-header"]')).toHaveClass("px-4", "md:px-6");
  });

  // it("insets the organization table card with the shared gutter", async () => {
//     const { container } = renderPage();
//     await screen.findByText("Organizations");
//     const tableWrapper = screen.getByText("Sri Venkateswara Textiles").closest("div.mx-4");
//     expect(tableWrapper).toHaveClass("mx-4", "md:mx-6");

//   });
});