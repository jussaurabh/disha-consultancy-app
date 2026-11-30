import type { CreateEmployeeBody } from "@/api/employees";

// Enum options mirror the backend CreateEmployeeDto @IsIn arrays.
const PAYMENT_BY_OPTIONS = ["Bank", "Cash", "Cheque", "NEFT/RTGS"] as const;
const GENDER_OPTIONS = ["Male", "Female"] as const;
const SALARY_BASE_OPTIONS = ["Salary", "Per Day"] as const;
const PAY_SCALE_ON_OPTIONS = ["Monthly", "Daily", "Hourly", "Basic", "Gross", "CTC"] as const;
const MARITAL_STATUS_OPTIONS = ["Single", "Married", "Divorced", "Widowed"] as const;
const EPF_DIFFERENCE_ON_OPTIONS = ["Actual Basic", "Ceiling Limit (15,000)", "Not Applicable"] as const;

// Payment methods that require bank details (Cash does not) — employee-rules.ts.
const PAYMENT_BY_REQUIRES_BANK: readonly string[] = ["Bank", "Cheque", "NEFT/RTGS"];

// Regexes mirror the backend CreateEmployeeDto @Matches decorators.
const MOBILE_NUMBER_PATTERN = /^\d{10}$/;
const IFSC_CODE_PATTERN = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const ACCOUNT_NUMBER_PATTERN = /^\d{9,18}$/;
const PAN_NUMBER_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const AADHAAR_NUMBER_PATTERN = /^\d{12}$/;
const UAN_NUMBER_PATTERN = /^\d{12}$/;
const ESI_NUMBER_PATTERN = /^\d{10}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates a required non-empty string.
 */
function validateRequiredString(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  return str ? str : undefined;
}

/**
 * Converts a draft date string (ISO format) to epoch milliseconds.
 * Returns undefined when missing/empty, NaN when unparseable.
 */
function dateToMs(value: unknown): number | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  if (!str) return undefined;
  return new Date(str).getTime();
}

/**
 * Validates a provided value against a DTO regex. Throws with the field name
 * when the value does not match.
 */
function validatePattern(
  name: string,
  value: unknown,
  pattern: RegExp,
  normalize: (str: string) => string = (str) => str,
): string {
  const str = normalize(String(value).trim());
  if (!pattern.test(str)) throw new Error(`${name} is invalid`);
  return str;
}

/**
 * Validates a provided value against DTO enum options. Throws with the field
 * name when the value is not one of the options.
 */
function validateEnumField(name: string, value: unknown, options: readonly string[]): string {
  const str = String(value).trim();
  if (!options.includes(str)) {
    throw new Error(`${name} must be one of: ${options.join(", ")}`);
  }
  return str;
}

/**
 * Builds the submission payload by explicitly whitelisting all fields from the
 * draft object. Omits empty strings, invalid dates, and unknown keys. Booleans
 * are included only when true (false is omitted). Enforces the backend
 * employee-rules conditional requirements before returning.
 */
export function buildSubmitPayload(draft: Record<string, unknown>): CreateEmployeeBody {
  const payload: Partial<CreateEmployeeBody> = {};

  // Required fields. A join_date that is present but empty/unparseable is
  // reported first so the panel can point at the bad input; otherwise a
  // missing employee_name is reported first.
  const employeeName = validateRequiredString(draft.employee_name);
  const joinDateMs = dateToMs(draft.join_date);
  if (
    draft.join_date !== undefined &&
    draft.join_date !== null &&
    (joinDateMs === undefined || Number.isNaN(joinDateMs))
  ) {
    throw new Error("join_date is required");
  }
  if (!employeeName) throw new Error("employee_name is required");
  if (joinDateMs === undefined) throw new Error("join_date is required");

  payload.employee_name = employeeName;
  payload.join_date = joinDateMs;

  // Optional fields - explicit whitelist, never spread.
  const optionalFields: (keyof CreateEmployeeBody)[] = [
    "bank_id",
    "department_id",
    "designation_id",
    "local_address",
    "permanent_address",
    "payee_name",
    "unit_site",
    "location",
    "name_as_per_aadhaar",
    "employee_photo",
    "pf_number",
    "esi_dispensary",
    "email",
    "mobile_number",
    "ifsc_code",
    "account_number",
    "pan_number",
    "aadhaar_number",
    "uan_number",
    "esi_number",
    "payment_by",
    "gender",
    "salary_base",
    "pay_scale_on",
    "marital_status",
    "epf_difference_on",
    "leave_encashment",
    "bonus",
    "no_pension",
    "pf_deduction",
    "abry_rule",
    "voluntary_pf",
    "esi_deduction",
    "birth_date",
    "pf_join_date",
    "esi_join_date",
  ];

  for (const key of optionalFields) {
    const value = draft[key];
    if (value === undefined || value === null) continue;
    // Empty strings are omitted for every field type.
    if (typeof value === "string" && !value.trim()) continue;

    switch (key) {
      case "mobile_number":
        (payload as Record<string, unknown>)[key] = validatePattern(key, value, MOBILE_NUMBER_PATTERN);
        break;
      case "ifsc_code":
        (payload as Record<string, unknown>)[key] = validatePattern(
          key,
          value,
          IFSC_CODE_PATTERN,
          (str) => str.toUpperCase(),
        );
        break;
      case "account_number":
        (payload as Record<string, unknown>)[key] = validatePattern(key, value, ACCOUNT_NUMBER_PATTERN);
        break;
      case "pan_number":
        (payload as Record<string, unknown>)[key] = validatePattern(
          key,
          value,
          PAN_NUMBER_PATTERN,
          (str) => str.toUpperCase(),
        );
        break;
      case "aadhaar_number":
        (payload as Record<string, unknown>)[key] = validatePattern(key, value, AADHAAR_NUMBER_PATTERN);
        break;
      case "uan_number":
        (payload as Record<string, unknown>)[key] = validatePattern(key, value, UAN_NUMBER_PATTERN);
        break;
      case "esi_number":
        (payload as Record<string, unknown>)[key] = validatePattern(key, value, ESI_NUMBER_PATTERN);
        break;
      case "email": {
        const str = String(value).trim();
        if (!EMAIL_PATTERN.test(str)) throw new Error("email is invalid");
        (payload as Record<string, unknown>)[key] = str;
        break;
      }
      case "payment_by":
        (payload as Record<string, unknown>)[key] = validateEnumField(key, value, PAYMENT_BY_OPTIONS);
        break;
      case "gender":
        (payload as Record<string, unknown>)[key] = validateEnumField(key, value, GENDER_OPTIONS);
        break;
      case "salary_base":
        (payload as Record<string, unknown>)[key] = validateEnumField(key, value, SALARY_BASE_OPTIONS);
        break;
      case "pay_scale_on":
        (payload as Record<string, unknown>)[key] = validateEnumField(key, value, PAY_SCALE_ON_OPTIONS);
        break;
      case "marital_status":
        (payload as Record<string, unknown>)[key] = validateEnumField(key, value, MARITAL_STATUS_OPTIONS);
        break;
      case "epf_difference_on":
        (payload as Record<string, unknown>)[key] = validateEnumField(key, value, EPF_DIFFERENCE_ON_OPTIONS);
        break;
      case "leave_encashment":
      case "bonus":
      case "no_pension":
      case "pf_deduction":
      case "abry_rule":
      case "voluntary_pf":
      case "esi_deduction":
        if (typeof value !== "boolean") throw new Error(`${key} must be a boolean`);
        // true is included, false is omitted.
        if (value) (payload as Record<string, unknown>)[key] = value;
        break;
      case "birth_date":
      case "pf_join_date":
      case "esi_join_date": {
        const ms = dateToMs(value);
        // NaN (unparseable) is omitted; only valid dates are sent.
        if (ms !== undefined && !Number.isNaN(ms)) {
          (payload as Record<string, unknown>)[key] = ms;
        }
        break;
      }
      default: {
        const str = String(value).trim();
        if (str) (payload as Record<string, unknown>)[key] = str;
      }
    }
  }

  // Conditional rules mirror the backend employee-rules.ts: collect all
  // missing names and throw once.
  const missing: string[] = [];

  if (payload.payment_by && PAYMENT_BY_REQUIRES_BANK.includes(payload.payment_by)) {
    if (!payload.bank_id) missing.push("bank_id");
    if (!payload.ifsc_code) missing.push("ifsc_code");
    if (!payload.account_number) missing.push("account_number");
    if (!payload.payee_name) missing.push("payee_name");
  }

  if (payload.pf_deduction === true) {
    if (!payload.pf_number) missing.push("pf_number");
    if (!payload.uan_number) missing.push("uan_number");
    if (!payload.epf_difference_on) missing.push("epf_difference_on");
    if (payload.pf_join_date == null) missing.push("pf_join_date");
  }

  if (payload.esi_deduction === true) {
    if (!payload.esi_number) missing.push("esi_number");
    if (!payload.esi_dispensary) missing.push("esi_dispensary");
    if (payload.esi_join_date == null) missing.push("esi_join_date");
  }

  if (payload.aadhaar_number && !payload.name_as_per_aadhaar) {
    missing.push("name_as_per_aadhaar");
  }

  if (missing.length > 0) {
    throw new Error(`Missing required fields: ${missing.join(", ")}`);
  }

  return payload as CreateEmployeeBody;
}
