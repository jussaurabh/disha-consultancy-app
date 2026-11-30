import { apiClient } from "@/lib/api-client";

export interface Organization {
  _id: string;
  company_name: string;
  cno: string;
  state: string;
  address?: string;
  email?: string;
  phone_number?: string;
  branch_location?: string;
  city?: string;
  district?: string;
  pincode?: string;
  status?: "active" | "inactive";
  created_at?: string;
  updated_at?: string;
  consultancy_id: string;
  is_archived?: boolean;
  // Company Info additions
  est_type?: string;
  unit_contractor_name?: string;
  company_view?: string;
  rule_type?: string;
  // Bank
  bank_name?: string;
  ifsc_code?: string;
  account_number?: string;
  bank_address?: string;
  // Payroll & Leave
  pan_number?: string;
  tan_number?: string;
  pt_number?: string;
  pt_as_per_employee_state?: boolean;
  professional_tax?: boolean;
  it_auto?: boolean;
  pay_scale_on?: string;
  leave_method?: string;
  leave_calculated_on?: string;
  min_wage_limit?: number;
  bonus_percent?: number;
  bonus_limit?: number;
  ot_on?: string;
  ot_ratio?: number;
  esi_on_ot?: boolean;
  // PF
  pf_number?: string;
  pf_start_date?: string;
  pf_limit?: number;
  extension_code?: string;
  diff_epf?: number;
  pension_ac10?: number;
  ac2?: number;
  ac2_min?: number;
  ac21?: number;
  ac21_min?: number;
  ac22?: number;
  ac22_min?: number;
  pf_group?: string;
  pf_company_group?: string;
  pf_office?: string;
  pf_calculated_on?: "basic" | "allowance";
  // ESI
  esi_number?: string;
  esi_start_date?: string;
  esi_limit?: number;
  esi_company_group?: string;
  employee_percent?: number;
  employer_percent?: number;
  local_office?: string;
  esi_calculated_on?: "gross" | "all_components";
}

export interface CreateOrgBody {
  // Required (5)
  company_name: string;
  state: string;
  pan_number: string;
  pf_number: string;
  esi_number: string;

  // Optional (52)
  address?: string;
  email?: string;
  phone_number?: string;
  branch_location?: string;
  city?: string;
  district?: string;
  pincode?: string;
  status?: "active" | "inactive";
  est_type?: string;
  unit_contractor_name?: string;
  company_view?: string;
  rule_type?: string;
  bank_name?: string;
  ifsc_code?: string;
  account_number?: string;
  bank_address?: string;
  tan_number?: string;
  pt_number?: string;
  pt_as_per_employee_state?: boolean;
  professional_tax?: boolean;
  it_auto?: boolean;
  pay_scale_on?: string;
  leave_method?: string;
  leave_calculated_on?: string;
  min_wage_limit?: number;
  bonus_percent?: number;
  bonus_limit?: number;
  ot_on?: string;
  ot_ratio?: number;
  esi_on_ot?: boolean;
  pf_start_date?: string;
  pf_limit?: number;
  extension_code?: string;
  diff_epf?: number;
  pension_ac10?: number;
  ac2?: number;
  ac2_min?: number;
  ac21?: number;
  ac21_min?: number;
  ac22?: number;
  ac22_min?: number;
  pf_group?: string;
  pf_company_group?: string;
  pf_office?: string;
  pf_calculated_on?: "basic" | "allowance";
  esi_start_date?: string;
  esi_limit?: number;
  esi_company_group?: string;
  employee_percent?: number;
  employer_percent?: number;
  local_office?: string;
  esi_calculated_on?: "gross" | "all_components";
}

export interface UpdateOrgBody {
  company_name?: string;
  state?: string;
  address?: string;
  email?: string;
  phone_number?: string;
  branch_location?: string;
  city?: string;
  district?: string;
  pincode?: string;
  status?: "active" | "inactive";
  est_type?: string;
  unit_contractor_name?: string;
  company_view?: string;
  rule_type?: string;
  bank_name?: string;
  ifsc_code?: string;
  account_number?: string;
  bank_address?: string;
  pan_number?: string;
  tan_number?: string;
  pt_number?: string;
  pt_as_per_employee_state?: boolean;
  professional_tax?: boolean;
  it_auto?: boolean;
  pay_scale_on?: string;
  leave_method?: string;
  leave_calculated_on?: string;
  min_wage_limit?: number;
  bonus_percent?: number;
  bonus_limit?: number;
  ot_on?: string;
  ot_ratio?: number;
  esi_on_ot?: boolean;
  pf_number?: string;
  pf_start_date?: string;
  pf_limit?: number;
  extension_code?: string;
  diff_epf?: number;
  pension_ac10?: number;
  ac2?: number;
  ac2_min?: number;
  ac21?: number;
  ac21_min?: number;
  ac22?: number;
  ac22_min?: number;
  pf_group?: string;
  pf_company_group?: string;
  pf_office?: string;
  pf_calculated_on?: "basic" | "allowance";
  esi_number?: string;
  esi_start_date?: string;
  esi_limit?: number;
  esi_company_group?: string;
  employee_percent?: number;
  employer_percent?: number;
  local_office?: string;
  esi_calculated_on?: "gross" | "all_components";
}

export interface ListOrgsParams {
  page?: number;
  limit?: number;
  include_archived?: boolean;
  search?: string;
}

export interface ListOrgsResponse {
  data: Organization[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const orgsApi = {
  createOrg: (consultancyId: string, body: CreateOrgBody) =>
    apiClient.post<Organization>("/api/orgs", body, { params: { consultancy_id: consultancyId } }),

  listOrgs: (consultancyId: string, params?: ListOrgsParams) =>
    apiClient.get<ListOrgsResponse>("/api/orgs", {
      params: { consultancy_id: consultancyId, ...params },
    }),

  getOrg: (consultancyId: string, id: string) =>
    apiClient.get<Organization>(`/api/orgs/${id}`, { params: { consultancy_id: consultancyId } }),

  updateOrg: (consultancyId: string, id: string, body: UpdateOrgBody) =>
    apiClient.patch<Organization>(`/api/orgs/${id}`, body, { params: { consultancy_id: consultancyId } }),

  deleteOrg: (consultancyId: string, id: string) =>
    apiClient.delete<{ deleted: true }>(`/api/orgs/${id}`, { params: { consultancy_id: consultancyId } }),

  archiveOrg: (consultancyId: string, id: string) =>
    apiClient.patch<Organization>(`/api/orgs/${id}/archive`, {}, { params: { consultancy_id: consultancyId } }),

  unarchiveOrg: (consultancyId: string, id: string) =>
    apiClient.patch<Organization>(`/api/orgs/${id}/unarchive`, {}, { params: { consultancy_id: consultancyId } }),
};
