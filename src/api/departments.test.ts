import { describe, it, expect, vi, beforeEach } from "vitest";

const { get, post, patch, remove } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  remove: vi.fn(),
}));

vi.mock("@/lib/api-client", () => ({
  apiClient: { get, post, patch, delete: remove },
}));

import { departmentsApi } from "@/api/departments";

const ORG = "a".repeat(24);

describe("departmentsApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("create sends org_id in the body and in the query", async () => {
    post.mockResolvedValue({ data: {} });
    await departmentsApi.create({ org_id: ORG, name: "Production" });
    expect(post).toHaveBeenCalledWith(
      "/api/departments",
      { org_id: ORG, name: "Production" },
      { params: { org_id: ORG } },
    );
  });

  it("list sends pagination and include_archived params", async () => {
    get.mockResolvedValue({ data: {} });
    await departmentsApi.list({ org_id: ORG, page: 2, limit: 20 });
    expect(get).toHaveBeenCalledWith("/api/departments", {
      params: { org_id: ORG, page: 2, limit: 20, include_archived: "true" },
    });
  });

  it("update sends only editable fields with org_id query", async () => {
    patch.mockResolvedValue({ data: {} });
    await departmentsApi.update("id1", { name: "Spinning" }, ORG);
    expect(patch).toHaveBeenCalledWith(
      "/api/departments/id1",
      { name: "Spinning" },
      { params: { org_id: ORG } },
    );
  });

  it("archive, unarchive and delete hit the org-scoped routes", async () => {
    patch.mockResolvedValue({ data: {} });
    remove.mockResolvedValue({ data: {} });
    await departmentsApi.archive("id1", ORG);
    await departmentsApi.unarchive("id1", ORG);
    await departmentsApi.delete("id1", ORG);
    expect(patch).toHaveBeenCalledWith("/api/departments/id1/archive", {}, { params: { org_id: ORG } });
    expect(patch).toHaveBeenCalledWith("/api/departments/id1/unarchive", {}, { params: { org_id: ORG } });
    expect(remove).toHaveBeenCalledWith("/api/departments/id1", { params: { org_id: ORG } });
  });
});