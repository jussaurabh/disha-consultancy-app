import { apiClient } from "@/lib/api-client";

export interface Department {
  _id: string;
  name: string;
  description: string | null;
  parent_department_id: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at?: string;
  employee_count?: number; // populated by a future Employee-module API; renders "—" until then
}

export interface ListDepartmentsResponse {
  data: Department[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateDepartmentInput {
  org_id: string;
  name: string;
  description?: string;
}

export interface UpdateDepartmentInput {
  name?: string;
  description?: string;
}

export const departmentsApi = {
  list: (params: { org_id: string; page?: number; limit?: number }) =>
    apiClient.get<ListDepartmentsResponse>("/api/departments", {
      params: { ...params, include_archived: "true" as const },
    }),
  create: (input: CreateDepartmentInput) =>
    apiClient.post<Department>("/api/departments", input, { params: { org_id: input.org_id } }),
  update: (id: string, input: UpdateDepartmentInput, orgId: string) =>
    apiClient.patch<Department>(`/api/departments/${id}`, input, { params: { org_id: orgId } }),
  archive: (id: string, orgId: string) =>
    apiClient.patch<Department>(`/api/departments/${id}/archive`, {}, { params: { org_id: orgId } }),
  unarchive: (id: string, orgId: string) =>
    apiClient.patch<Department>(`/api/departments/${id}/unarchive`, {}, { params: { org_id: orgId } }),
  delete: (id: string, orgId: string) =>
    apiClient.delete<Department>(`/api/departments/${id}`, { params: { org_id: orgId } }),
};