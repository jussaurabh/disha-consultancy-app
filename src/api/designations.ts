import { apiClient } from "@/lib/api-client";

export interface Designation {
  _id: string;
  name: string;
  description: string | null;
  superior_designation_id: string | null;
  department_name: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at?: string;
  employee_count?: number; // populated by a future Employee-module API; renders "—" until then
}

export interface ListDesignationsResponse {
  data: Designation[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateDesignationInput {
  org_id: string;
  name: string;
  description?: string;
}

export interface UpdateDesignationInput {
  name?: string;
  description?: string;
}

export const designationsApi = {
  list: (params: { org_id: string; page?: number; limit?: number }) =>
    apiClient.get<ListDesignationsResponse>("/api/designations", {
      params: { ...params, include_archived: "true" as const },
    }),
  create: (input: CreateDesignationInput) =>
    apiClient.post<Designation>("/api/designations", input, { params: { org_id: input.org_id } }),
  update: (id: string, input: UpdateDesignationInput, orgId: string) =>
    apiClient.patch<Designation>(`/api/designations/${id}`, input, { params: { org_id: orgId } }),
  archive: (id: string, orgId: string) =>
    apiClient.patch<Designation>(`/api/designations/${id}/archive`, {}, { params: { org_id: orgId } }),
  unarchive: (id: string, orgId: string) =>
    apiClient.patch<Designation>(`/api/designations/${id}/unarchive`, {}, { params: { org_id: orgId } }),
  delete: (id: string, orgId: string) =>
    apiClient.delete<Designation>(`/api/designations/${id}`, { params: { org_id: orgId } }),
};