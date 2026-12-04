import { apiClient } from "@/lib/api-client";
import type { AxiosProgressEvent } from "axios";

const MAX_AVATAR_SIZE = 5 * 1024 * 1024; // 5 MB

export interface Employee {
  _id: string;
  org_id: string;
  employee_code: string;
  bank_id: string | null;
  department_id: string | null;
  designation_id: string | null;
  employee_name: string;
  join_date: number;
  local_address: string | null;
  permanent_address: string | null;
  mobile_number: string | null;
  email: string | null;
  payment_by: string | null;
  ifsc_code: string | null;
  account_number: string | null;
  payee_name: string | null;
  gender: string | null;
  salary_base: string | null;
  pay_scale_on: string | null;
  unit_site: string | null;
  location: string | null;
  marital_status: string | null;
  birth_date: number | null;
  pan_number: string | null;
  aadhaar_number: string | null;
  name_as_per_aadhaar: string | null;
  leave_encashment: boolean;
  bonus: boolean;
  employee_photo: string | null;
  no_pension: boolean;
  pf_deduction: boolean;
  abry_rule: boolean;
  voluntary_pf: boolean;
  pf_number: string | null;
  uan_number: string | null;
  epf_difference_on: string | null;
  pf_join_date: number | null;
  esi_deduction: boolean;
  esi_number: string | null;
  esi_dispensary: string | null;
  esi_join_date: number | null;
  is_archived: boolean;
  is_delete: boolean;
  created_by: string | null;
  updated_by: string | null;
  created_at: number;
  updated_at: number;
}

// Mirrors the backend CreateEmployeeDto (src/api/employee/dto/create-employee.dto.ts).
// No employee_code (server-generated) and no org_id (taken from the query param).
export interface CreateEmployeeBody {
  // Required
  employee_name: string;
  join_date: number;

  // Optional
  bank_id?: string;
  department_id?: string;
  designation_id?: string;
  local_address?: string;
  permanent_address?: string;
  mobile_number?: string;
  email?: string;
  payment_by?: "Bank" | "Cash" | "Cheque" | "NEFT/RTGS";
  ifsc_code?: string;
  account_number?: string;
  payee_name?: string;
  gender?: "Male" | "Female";
  salary_base?: "Salary" | "Per Day";
  pay_scale_on?: "Monthly" | "Daily" | "Hourly" | "Basic" | "Gross" | "CTC";
  unit_site?: string;
  location?: string;
  marital_status?: "Single" | "Married" | "Divorced" | "Widowed";
  birth_date?: number;
  pan_number?: string;
  aadhaar_number?: string;
  name_as_per_aadhaar?: string;
  leave_encashment?: boolean;
  bonus?: boolean;
  employee_photo?: string;
  no_pension?: boolean;
  pf_deduction?: boolean;
  abry_rule?: boolean;
  voluntary_pf?: boolean;
  pf_number?: string;
  uan_number?: string;
  epf_difference_on?: "Actual Basic" | "Ceiling Limit (15,000)" | "Not Applicable";
  pf_join_date?: number;
  esi_deduction?: boolean;
  esi_number?: string;
  esi_dispensary?: string;
  esi_join_date?: number;
}

// Mirrors the backend UpdateEmployeeDto (src/api/employee/dto/update-employee.dto.ts).
// All fields optional; only provided fields are PATCHed.
export interface UpdateEmployeeBody {
  bank_id?: string | null;
  department_id?: string | null;
  designation_id?: string | null;
  employee_name?: string;
  join_date?: number;
  local_address?: string | null;
  permanent_address?: string | null;
  mobile_number?: string | null;
  email?: string | null;
  payment_by?: "Bank" | "Cash" | "Cheque" | "NEFT/RTGS" | null;
  ifsc_code?: string | null;
  account_number?: string | null;
  payee_name?: string | null;
  gender?: "Male" | "Female" | null;
  salary_base?: "Salary" | "Per Day" | null;
  pay_scale_on?: "Monthly" | "Daily" | "Hourly" | "Basic" | "Gross" | "CTC" | null;
  unit_site?: string | null;
  location?: string | null;
  marital_status?: "Single" | "Married" | "Divorced" | "Widowed" | null;
  birth_date?: number | null;
  pan_number?: string | null;
  aadhaar_number?: string | null;
  name_as_per_aadhaar?: string | null;
  leave_encashment?: boolean;
  bonus?: boolean;
  no_pension?: boolean;
  pf_deduction?: boolean;
  abry_rule?: boolean;
  voluntary_pf?: boolean;
  pf_number?: string | null;
  uan_number?: string | null;
  epf_difference_on?: "Actual Basic" | "Ceiling Limit (15,000)" | "Not Applicable" | null;
  pf_join_date?: number | null;
  esi_deduction?: boolean;
  esi_number?: string | null;
  esi_dispensary?: string | null;
  esi_join_date?: number | null;
}

export interface EmployeeListItem {
  _id: string;
  org_id: string;
  employee_code: string;
  employee_name: string;
  department: { _id: string; name: string } | null;
  designation: { _id: string; name: string } | null;
  join_date: number;
  created_at: number;
  is_archived: boolean;
}

export interface ListEmployeesParams {
  org_id: string;
  page?: number;
  limit?: number;
  search?: string;
  fields?: string;
  include_archived?: boolean;
  consultancy_id?: string;
}

export interface ListEmployeesResponse {
  data: EmployeeListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// GET /api/employees/:id with ?fields= returns the employee plus enriched refs.
export interface EmployeeDetail extends Employee {
  department: { _id: string; name: string } | null;
  designation: { _id: string; name: string } | null;
  bank: { _id: string; name: string; ifsc_code?: string | null } | null;
}

export const employeesApi = {
  createEmployee: (
    orgId: string,
    body: CreateEmployeeBody,
    consultancyId: string,
    file?: File,
  ) => {
    const formData = new FormData();
    formData.append("payload", JSON.stringify(body));
    if (file) {
      if (file.size > MAX_AVATAR_SIZE) {
        throw new Error("Avatar file exceeds 5 MB limit");
      }
      if (!file.type.startsWith("image/")) {
        throw new Error("Avatar must be an image file");
      }
      formData.append("file", file);
    }
    return apiClient.post<Employee>("/api/employees", formData, {
      params: { org_id: orgId, consultancy_id: consultancyId },
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // Backend requires org_id; OrgResourceScopeGuard also requires consultancy_id
  // for consultant-scope users.
  listEmployees: (params: ListEmployeesParams) =>
    apiClient.get<ListEmployeesResponse>("/api/employees", {
      params: { ...params },
    }),

  getEmployee: (orgId: string, id: string, consultancyId: string, fields?: string) =>
    apiClient.get<EmployeeDetail>(`/api/employees/${id}`, {
      params: { org_id: orgId, consultancy_id: consultancyId, fields },
    }),

  updateEmployee: (orgId: string, id: string, body: UpdateEmployeeBody, consultancyId: string) =>
    apiClient.patch<EmployeeDetail>(`/api/employees/${id}`, body, {
      params: { org_id: orgId, consultancy_id: consultancyId },
    }),

  updateEmployeeAvatar: (
    orgId: string,
    id: string,
    file: File,
    consultancyId: string,
    onUploadProgress?: (event: AxiosProgressEvent) => void,
  ) => {
    if (file.size > MAX_AVATAR_SIZE) {
      throw new Error("Avatar file exceeds 5 MB limit");
    }
    if (!file.type.startsWith("image/")) {
      throw new Error("Avatar must be an image file");
    }
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.patch<EmployeeDetail>(`/api/employees/${id}/avatar`, formData, {
      params: { org_id: orgId, consultancy_id: consultancyId },
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress,
    });
  },

  getAvatarUrl: (orgId: string, id: string, consultancyId: string) =>
    apiClient.get<{ url: string; expiresAt: number }>(`/api/employees/${id}/avatar-url`, {
      params: { org_id: orgId, consultancy_id: consultancyId },
    }),

  archiveEmployee: (orgId: string, id: string, consultancyId: string) =>
    apiClient.patch(`/api/employees/${id}/archive`, undefined, {
      params: { org_id: orgId, consultancy_id: consultancyId },
    }),

  unarchiveEmployee: (orgId: string, id: string, consultancyId: string) =>
    apiClient.patch(`/api/employees/${id}/unarchive`, undefined, {
      params: { org_id: orgId, consultancy_id: consultancyId },
    }),

  deleteEmployee: (orgId: string, id: string, consultancyId: string) =>
    apiClient.delete(`/api/employees/${id}`, {
      params: { org_id: orgId, consultancy_id: consultancyId },
    }),
};
