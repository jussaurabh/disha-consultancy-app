// Field/section config for the employee detail page. Mirrors the backend
// UpdateEmployeeDto validation (regexes, enums) and the new-employee
// form's 6 step categories.

export type EmployeeFieldType = "text" | "date" | "boolean" | "select";

export interface EmployeeFieldDef {
  key: string;
  label: string;
  type: EmployeeFieldType;
  /** Static enum options (for type "select"); department_id/designation_id resolve dynamically. */
  options?: readonly string[];
  required?: boolean;
  pattern?: RegExp;
  patternMessage?: string;
}

export interface EmployeeSectionDef {
  id: string;
  label: string;
  title: string;
  description: string;
  fields: EmployeeFieldDef[];
}

// Enum options mirror the backend UpdateEmployeeDto @IsIn arrays.
const GENDER_OPTIONS = ["Male", "Female"] as const;
const PAYMENT_BY_OPTIONS = ["Bank", "Cash", "Cheque", "NEFT/RTGS"] as const;
const SALARY_BASE_OPTIONS = ["Salary", "Per Day"] as const;
const PAY_SCALE_ON_OPTIONS = ["Monthly", "Daily", "Hourly", "Basic", "Gross", "CTC"] as const;
const MARITAL_STATUS_OPTIONS = ["Single", "Married", "Divorced", "Widowed"] as const;
const EPF_DIFFERENCE_ON_OPTIONS = [
  "Actual Basic",
  "Ceiling Limit (15,000)",
  "Not Applicable",
] as const;

// Regexes mirror the backend UpdateEmployeeDto @Matches decorators.
const MOBILE_PATTERN = /^\d{10}$/;
const IFSC_PATTERN = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const ACCOUNT_PATTERN = /^\d{9,18}$/;
const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const AADHAAR_PATTERN = /^\d{12}$/;
const UAN_PATTERN = /^\d{12}$/;
const ESI_PATTERN = /^\d{10}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EMPLOYEE_SECTIONS: EmployeeSectionDef[] = [
  {
    id: "core",
    label: "Core",
    title: "Core identification",
    description: "Employee name and joining date",
    fields: [
      { key: "employee_name", label: "Employee name", type: "text", required: true },
      { key: "join_date", label: "Joining date", type: "date", required: true },
    ],
  },
  {
    id: "personal",
    label: "Personal",
    title: "Personal & contact",
    description: "Gender, birth date, marital status, addresses, mobile and email",
    fields: [
      { key: "gender", label: "Gender", type: "select", options: GENDER_OPTIONS },
      { key: "birth_date", label: "Birth date", type: "date" },
      { key: "marital_status", label: "Marital status", type: "select", options: MARITAL_STATUS_OPTIONS },
      { key: "mobile_number", label: "Mobile number", type: "text", pattern: MOBILE_PATTERN, patternMessage: "Must be a 10-digit number" },
      { key: "email", label: "Email", type: "text", pattern: EMAIL_PATTERN, patternMessage: "Must be a valid email" },
      { key: "local_address", label: "Local address", type: "text" },
      { key: "permanent_address", label: "Permanent address", type: "text" },
    ],
  },
  {
    id: "gov-ids",
    label: "Gov IDs",
    title: "Government / statutory IDs",
    description: "PAN, Aadhaar and Aadhaar name",
    fields: [
      { key: "pan_number", label: "PAN number", type: "text", pattern: PAN_PATTERN, patternMessage: "Must match ABCDE1234F" },
      { key: "aadhaar_number", label: "Aadhaar number", type: "text", pattern: AADHAAR_PATTERN, patternMessage: "Must be a 12-digit number" },
      { key: "name_as_per_aadhaar", label: "Name as per Aadhaar", type: "text" },
    ],
  },
  {
    id: "employment-banking",
    label: "Employment & banking",
    title: "Employment & banking",
    description: "Department, designation, pay basis, payment mode and bank account",
    fields: [
      { key: "department_id", label: "Department", type: "select" },
      { key: "designation_id", label: "Designation", type: "select" },
      { key: "payment_by", label: "Payment by", type: "select", options: PAYMENT_BY_OPTIONS },
      { key: "salary_base", label: "Salary basis", type: "select", options: SALARY_BASE_OPTIONS },
      { key: "pay_scale_on", label: "Pay scale on", type: "select", options: PAY_SCALE_ON_OPTIONS },
      { key: "unit_site", label: "Unit / site", type: "text" },
      { key: "location", label: "Location", type: "text" },
      { key: "ifsc_code", label: "IFSC code", type: "text", pattern: IFSC_PATTERN, patternMessage: "Must match AAAA0123456" },
      { key: "account_number", label: "Account number", type: "text", pattern: ACCOUNT_PATTERN, patternMessage: "Must be 9–18 digits" },
      { key: "payee_name", label: "Payee name", type: "text" },
    ],
  },
  {
    id: "benefits-schemes",
    label: "Benefits & schemes",
    title: "Benefits & schemes",
    description: "PF and ESI deductions, numbers, join dates and EPF difference basis",
    fields: [
      { key: "pf_deduction", label: "PF deduction", type: "boolean" },
      { key: "pf_number", label: "PF number", type: "text" },
      { key: "uan_number", label: "UAN number", type: "text", pattern: UAN_PATTERN, patternMessage: "Must be a 12-digit number" },
      { key: "pf_join_date", label: "PF join date", type: "date" },
      { key: "voluntary_pf", label: "Voluntary PF", type: "boolean" },
      { key: "epf_difference_on", label: "EPF difference on", type: "select", options: EPF_DIFFERENCE_ON_OPTIONS },
      { key: "esi_deduction", label: "ESI deduction", type: "boolean" },
      { key: "esi_number", label: "ESI number", type: "text", pattern: ESI_PATTERN, patternMessage: "Must be a 10-digit number" },
      { key: "esi_dispensary", label: "ESI dispensary", type: "text" },
      { key: "esi_join_date", label: "ESI join date", type: "date" },
    ],
  },
  {
    id: "leave",
    label: "Leave & bonus",
    title: "Leave, status & documents",
    description: "Leave encashment and bonus flags",
    fields: [
      { key: "leave_encashment", label: "Leave encashment", type: "boolean" },
      { key: "bonus", label: "Bonus", type: "boolean" },
    ],
  },
  {
    id: "photo",
    label: "Photo",
    title: "Employee photo",
    description: "Upload or update employee avatar",
    fields: [],
  },
];
