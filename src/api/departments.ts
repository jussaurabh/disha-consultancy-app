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
  consultancy_id: string;
  name: string;
  description?: string;
}

export interface UpdateDepartmentInput {
  name?: string;
  description?: string;
}

export interface ListDepartmentsParams {
  org_id: string;
  consultancy_id: string;
  page?: number;
  limit?: number;
  parent_department_id?: string;
}

export const departmentsApi = {
  list: (params: ListDepartmentsParams) =>
    apiClient.get<ListDepartmentsResponse>("/api/departments", {
      params: { ...params, include_archived: "true" as const },
    }),
  create: (input: CreateDepartmentInput) =>
    apiClient.post<Department>("/api/departments", input, { params: { org_id: input.org_id, consultancy_id: input.consultancy_id } }),
  update: (id: string, input: UpdateDepartmentInput, orgId: string, consultancyId: string) =>
    apiClient.patch<Department>(`/api/departments/${id}`, input, { params: { org_id: orgId, consultancy_id: consultancyId } }),
  archive: (id: string, orgId: string, consultancyId: string) =>
    apiClient.patch<Department>(`/api/departments/${id}/archive`, {}, { params: { org_id: orgId, consultancy_id: consultancyId } }),
  unarchive: (id: string, orgId: string, consultancyId: string) =>
    apiClient.patch<Department>(`/api/departments/${id}/unarchive`, {}, { params: { org_id: orgId, consultancy_id: consultancyId } }),
  delete: (id: string, orgId: string, consultancyId: string) =>
    apiClient.delete<Department>(`/api/departments/${id}`, { params: { org_id: orgId, consultancy_id: consultancyId } }),
};