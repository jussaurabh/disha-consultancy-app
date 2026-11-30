import { apiClient } from "@/lib/api-client";

export interface Designation {
  _id: string;
  name: string;
  description: string | null;
  superior_designation_id: string | null;
  department_id: string | null;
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
  consultancy_id: string;
  name: string;
  description?: string;
  superior_designation_id?: string;
  department_id?: string;
}

export interface UpdateDesignationInput {
  name?: string;
  description?: string;
  superior_designation_id?: string;
  department_id?: string;
}

export interface ListDesignationsParams {
  org_id: string;
  consultancy_id: string;
  page?: number;
  limit?: number;
  superior?: boolean;
  designation_id?: string;
  include_archived?: "true" | "false";
}

export const designationsApi = {
  list: (params: ListDesignationsParams) =>
    apiClient.get<ListDesignationsResponse>("/api/designations", {
      params: { ...params, include_archived: "true" as const },
    }),
  getSuperiorDesignations: (params: ListDesignationsParams & { designation_id: string }) =>
    apiClient.get<ListDesignationsResponse>("/api/designations", {
      params: { 
        ...params, 
        include_archived: "false" as const, 
        superior: "true" as const, 
        designation_id: params.designation_id 
      },
    }),
  create: (input: CreateDesignationInput) =>
    apiClient.post<Designation>("/api/designations", input, { params: { org_id: input.org_id, consultancy_id: input.consultancy_id } }),
  update: (id: string, input: UpdateDesignationInput, orgId: string, consultancyId: string) =>
    apiClient.patch<Designation>(`/api/designations/${id}`, input, { params: { org_id: orgId, consultancy_id: consultancyId } }),
  archive: (id: string, orgId: string, consultancyId: string) =>
    apiClient.patch<Designation>(`/api/designations/${id}/archive`, {}, { params: { org_id: orgId, consultancy_id: consultancyId } }),
  unarchive: (id: string, orgId: string, consultancyId: string) =>
    apiClient.patch<Designation>(`/api/designations/${id}/unarchive`, {}, { params: { org_id: orgId, consultancy_id: consultancyId } }),
  delete: (id: string, orgId: string, consultancyId: string) =>
    apiClient.delete<Designation>(`/api/designations/${id}`, { params: { org_id: orgId, consultancy_id: consultancyId } }),
};