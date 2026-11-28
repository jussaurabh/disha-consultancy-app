import { vi, describe, it, expect, beforeEach } from "vitest";
import type { AxiosResponse } from "axios";

vi.mock("@/lib/api-client", () => ({
  apiClient: { post: vi.fn(), get: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

import { apiClient } from "@/lib/api-client";
import { orgsApi, type Organization, type ListOrgsResponse } from "./orgs";

const CID = "507f1f77bcf86cd799439011";
const OID = "507f1f77bcf86cd799439012";

const mockOrg: Organization = {
  _id: OID,
  company_name: "Test Org",
  cno: "CNO123",
  state: "MH",
  consultancy_id: CID,
};

const mockListResponse: ListOrgsResponse = {
  data: [mockOrg],
  total: 1,
  page: 1,
  limit: 20,
  totalPages: 1,
};

const mockAxiosResponse = <T>(data: T): AxiosResponse<T> => ({
  data,
  status: 200,
  statusText: "OK",
  headers: {},
  config: {} as unknown as AxiosResponse<T>["config"],
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("orgsApi", () => {
  it("creates through /api/orgs with consultancy_id", async () => {
    vi.mocked(apiClient.post).mockResolvedValue(mockAxiosResponse(mockOrg));
    await orgsApi.createOrg(CID, {
      company_name: "Acme",
      state: "MH",
      pan_number: "ABCDE1234F",
      pf_number: "MH12345",
      esi_number: "1234567890",
    });
    expect(apiClient.post).toHaveBeenCalledWith(
      "/api/orgs",
      {
        company_name: "Acme",
        state: "MH",
        pan_number: "ABCDE1234F",
        pf_number: "MH12345",
        esi_number: "1234567890",
      },
      { params: { consultancy_id: CID } },
    );
  });

  it("lists through /api/orgs with pagination and archive flag", async () => {
    vi.mocked(apiClient.get).mockResolvedValue(mockAxiosResponse(mockListResponse));
    await orgsApi.listOrgs(CID, { page: 1, limit: 20, include_archived: true });
    expect(apiClient.get).toHaveBeenCalledWith("/api/orgs", {
      params: { consultancy_id: CID, page: 1, limit: 20, include_archived: true },
    });
  });

  it("gets one org through /api/orgs/:id", async () => {
    vi.mocked(apiClient.get).mockResolvedValue(mockAxiosResponse(mockOrg));
    await orgsApi.getOrg(CID, OID);
    expect(apiClient.get).toHaveBeenCalledWith(`/api/orgs/${OID}`, {
      params: { consultancy_id: CID },
    });
  });

  it("updates one org through /api/orgs/:id", async () => {
    vi.mocked(apiClient.patch).mockResolvedValue(mockAxiosResponse(mockOrg));
    await orgsApi.updateOrg(CID, OID, { company_name: "Updated" });
    expect(apiClient.patch).toHaveBeenCalledWith(
      `/api/orgs/${OID}`,
      { company_name: "Updated" },
      { params: { consultancy_id: CID } },
    );
  });

  it("deletes one org through /api/orgs/:id", async () => {
    vi.mocked(apiClient.delete).mockResolvedValue(mockAxiosResponse({ deleted: true }));
    await orgsApi.deleteOrg(CID, OID);
    expect(apiClient.delete).toHaveBeenCalledWith(`/api/orgs/${OID}`, {
      params: { consultancy_id: CID },
    });
  });

  it("archives through /api/orgs/:id/archive", async () => {
    vi.mocked(apiClient.patch).mockResolvedValue(mockAxiosResponse(mockOrg));
    await orgsApi.archiveOrg(CID, OID);
    expect(apiClient.patch).toHaveBeenCalledWith(
      `/api/orgs/${OID}/archive`,
      {},
      { params: { consultancy_id: CID } },
    );
  });

  it("unarchives through /api/orgs/:id/unarchive", async () => {
    vi.mocked(apiClient.patch).mockResolvedValue(mockAxiosResponse(mockOrg));
    await orgsApi.unarchiveOrg(CID, OID);
    expect(apiClient.patch).toHaveBeenCalledWith(
      `/api/orgs/${OID}/unarchive`,
      {},
      { params: { consultancy_id: CID } },
    );
  });
});