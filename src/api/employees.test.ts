import { vi, describe, it, expect, beforeEach } from "vitest";
import type { AxiosResponse } from "axios";

vi.mock("@/lib/api-client", () => ({
  apiClient: { get: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

import { apiClient } from "@/lib/api-client";
import { employeesApi, type EmployeeListItem, type ListEmployeesParams, type ListEmployeesResponse } from "./employees";

const CID = "CONSULTANCY001";
const OID = "ORG001";
const EMP_ID = "EMP001";

const mockEmployee: EmployeeListItem = {
  _id: EMP_ID,
  org_id: OID,
  employee_code: "EMP001",
  employee_name: "John Doe",
  department: { _id: "DEPT001", name: "Operations" },
  designation: { _id: "DES001", name: "Manager" },
  join_date: 1234567890000,
  created_at: 1234567890000,
  is_archived: false,
};

const mockListResponse: ListEmployeesResponse = {
  data: [mockEmployee],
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

describe("employeesApi", () => {
  it("listEmployees returns paginated employee data with enrichment", async () => {
    vi.mocked(apiClient.get).mockResolvedValue(mockAxiosResponse(mockListResponse));
    const result = await employeesApi.listEmployees(CID, {
      org_id: OID,
      fields: "_id,employee_code,department,designation",
    });
    expect(result.data.data).toHaveLength(1);
    expect(result.data.data[0].employee_name).toBe("John Doe");
    expect(result.data.data[0].department).toEqual({ _id: "DEPT001", name: "Operations" });
    expect(apiClient.get).toHaveBeenCalledWith("/api/employees", {
      params: { consultancy_id: CID, org_id: OID, fields: "_id,employee_code,department,designation" },
    });
  });

  it("archiveEmployee sends correct parameters", async () => {
    vi.mocked(apiClient.patch).mockResolvedValue(mockAxiosResponse({}));
    await employeesApi.archiveEmployee(OID, EMP_ID, CID);
    expect(apiClient.patch).toHaveBeenCalledWith(`/api/employees/${EMP_ID}/archive`, undefined, {
      params: { org_id: OID, consultancy_id: CID },
    });
  });

  it("unarchiveEmployee sends correct parameters", async () => {
    vi.mocked(apiClient.patch).mockResolvedValue(mockAxiosResponse({}));
    await employeesApi.unarchiveEmployee(OID, EMP_ID, CID);
    expect(apiClient.patch).toHaveBeenCalledWith(`/api/employees/${EMP_ID}/unarchive`, undefined, {
      params: { org_id: OID, consultancy_id: CID },
    });
  });

  it("deleteEmployee sends correct parameters", async () => {
    vi.mocked(apiClient.delete).mockResolvedValue(mockAxiosResponse({}));
    await employeesApi.deleteEmployee(OID, EMP_ID, CID);
    expect(apiClient.delete).toHaveBeenCalledWith(`/api/employees/${EMP_ID}`, {
      params: { org_id: OID, consultancy_id: CID },
    });
  });
});