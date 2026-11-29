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

import { designationsApi } from "@/api/designations";

const ORG = "a".repeat(24);

describe("designationsApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("create sends org_id in the body and in the query", async () => {
    post.mockResolvedValue({ data: {} });
    await designationsApi.create({ org_id: ORG, name: "Machine Operator" });
    expect(post).toHaveBeenCalledWith(
      "/api/designations",
      { org_id: ORG, name: "Machine Operator" },
      { params: { org_id: ORG } },
    );
  });

  it("list sends pagination and include_archived params", async () => {
    get.mockResolvedValue({ data: {} });
    await designationsApi.list({ org_id: ORG, page: 2, limit: 20 });
    expect(get).toHaveBeenCalledWith("/api/designations", {
      params: { org_id: ORG, page: 2, limit: 20, include_archived: "true" },
    });
  });

  it("update sends only editable fields with org_id query", async () => {
    patch.mockResolvedValue({ data: {} });
    await designationsApi.update("id1", { name: "Senior Operator" }, ORG);
    expect(patch).toHaveBeenCalledWith(
      "/api/designations/id1",
      { name: "Senior Operator" },
      { params: { org_id: ORG } },
    );
  });

  it("archive, unarchive and delete hit the org-scoped routes", async () => {
    patch.mockResolvedValue({ data: {} });
    remove.mockResolvedValue({ data: {} });
    await designationsApi.archive("id1", ORG);
    await designationsApi.unarchive("id1", ORG);
    await designationsApi.delete("id1", ORG);
    expect(patch).toHaveBeenCalledWith("/api/designations/id1/archive", {}, { params: { org_id: ORG } });
    expect(patch).toHaveBeenCalledWith("/api/designations/id1/unarchive", {}, { params: { org_id: ORG } });
    expect(remove).toHaveBeenCalledWith("/api/designations/id1", { params: { org_id: ORG } });
  });
});