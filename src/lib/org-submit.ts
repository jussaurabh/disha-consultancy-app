import type { CreateOrgBody } from "@/api/orgs";

/**
 * Validates and normalizes PAN number: uppercase, then regex test.
 * Returns normalized value if valid, undefined if missing/empty/invalid.
 */
export function validatePanNumber(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim().toUpperCase();
  if (!str) return undefined;
  return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(str) ? str : undefined;
}

/**
 * Validates and normalizes TAN number: uppercase, then regex test.
 * Returns normalized value if valid, undefined if missing/empty/invalid.
 */
export function validateTanNumber(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim().toUpperCase();
  if (!str) return undefined;
  return /^[A-Z]{4}[0-9]{5}[A-Z]$/.test(str) ? str : undefined;
}

/**
 * Validates and normalizes IFSC code: uppercase, then regex test.
 * Returns normalized value if valid, undefined if missing/empty/invalid.
 */
export function validateIfscCode(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim().toUpperCase();
  if (!str) return undefined;
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(str) ? str : undefined;
}

/**
 * Validates phone number: exactly 10 digits.
 */
export function validatePhoneNumber(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  if (!str) return undefined;
  return /^\d{10}$/.test(str) ? str : undefined;
}

/**
 * Validates pincode: exactly 6 digits.
 */
export function validatePincode(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  if (!str) return undefined;
  return /^\d{6}$/.test(str) ? str : undefined;
}

/**
 * Validates account number: 9 to 18 digits.
 */
export function validateAccountNumber(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  if (!str) return undefined;
  return /^\d{9,18}$/.test(str) ? str : undefined;
}

/**
 * Validates ESI number: exactly 10 digits.
 */
export function validateEsiNumber(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  if (!str) return undefined;
  return /^\d{10}$/.test(str) ? str : undefined;
}

/**
 * Validates a required non-empty string.
 */
export function validateRequiredString(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  return str ? str : undefined;
}

/**
 * Validates an optional non-empty string (returns undefined if empty/missing).
 */
export function validateOptionalString(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  return str ? str : undefined;
}

/**
 * Validates a number, returns NaN if invalid.
 */
export function validateNumber(value: unknown): number | undefined {
  if (value === undefined || value === null) return undefined;
  const num = Number(value);
  return Number.isNaN(num) ? undefined : num;
}

/**
 * Validates a boolean.
 */
export function validateBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const lower = value.toLowerCase();
    if (lower === "true") return true;
    if (lower === "false") return false;
  }
  return undefined;
}

/**
 * Validates a date string (ISO format).
 */
export function validateDateString(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  if (!str) return undefined;
  const date = new Date(str);
  return Number.isNaN(date.getTime()) ? undefined : str;
}

/**
 * Validates an enum value against allowed options.
 */
export function validateEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | undefined {
  if (value === undefined || value === null) return undefined;
  const str = String(value).trim();
  if (!str) return undefined;
  return allowed.includes(str as T) ? (str as T) : undefined;
}

/**
 * Builds the submission payload by explicitly whitelisting all 57 fields
 * from the draft object. Omits empty strings, NaN, and unknown keys.
 */
export function buildSubmitPayload(draft: Record<string, unknown>): CreateOrgBody {
  const payload: Partial<CreateOrgBody> = {};

  // Required fields (5)
  const companyName = validateRequiredString(draft.company_name);
  const state = validateRequiredString(draft.state);
  const panNumber = validatePanNumber(draft.pan_number);
  const pfNumber = validateRequiredString(draft.pf_number);
  const esiNumber = validateEsiNumber(draft.esi_number);

  if (!companyName) throw new Error("company_name is required");
  if (!state) throw new Error("state is required");
  if (!panNumber) throw new Error("pan_number is required");
  if (!pfNumber) throw new Error("pf_number is required");
  if (!esiNumber) throw new Error("esi_number is required");

  payload.company_name = companyName;
  payload.state = state;
  payload.pan_number = panNumber;
  payload.pf_number = pfNumber;
  payload.esi_number = esiNumber;

  // Optional fields (52) - explicit whitelist, never spread
  const optionalFields: (keyof CreateOrgBody)[] = [
    "address",
    "email",
    "phone_number",
    "branch_location",
    "city",
    "district",
    "pincode",
    "status",
    "est_type",
    "unit_contractor_name",
    "company_view",
    "rule_type",
    "bank_name",
    "ifsc_code",
    "account_number",
    "bank_address",
    "tan_number",
    "pt_number",
    "pt_as_per_employee_state",
    "professional_tax",
    "it_auto",
    "pay_scale_on",
    "leave_method",
    "leave_calculated_on",
    "min_wage_limit",
    "bonus_percent",
    "bonus_limit",
    "ot_on",
    "ot_ratio",
    "esi_on_ot",
    "pf_start_date",
    "pf_limit",
    "extension_code",
    "diff_epf",
    "pension_ac10",
    "ac2",
    "ac2_min",
    "ac21",
    "ac21_min",
    "ac22",
    "ac22_min",
    "pf_group",
    "pf_company_group",
    "pf_office",
    "pf_calculated_on",
    "esi_start_date",
    "esi_limit",
    "esi_company_group",
    "employee_percent",
    "employer_percent",
    "local_office",
    "esi_calculated_on",
  ];

  for (const key of optionalFields) {
    const value = draft[key];
    if (value === undefined || value === null) continue;

    let validated: unknown;

    // Apply field-specific validation
    switch (key) {
      case "phone_number":
        validated = validatePhoneNumber(value);
        break;
      case "pincode":
        validated = validatePincode(value);
        break;
      case "account_number":
        validated = validateAccountNumber(value);
        break;
      case "ifsc_code":
        validated = validateIfscCode(value);
        break;
      case "tan_number":
        validated = validateTanNumber(value);
        break;
      case "pf_start_date":
      case "esi_start_date":
        validated = validateDateString(value);
        break;
      case "pt_as_per_employee_state":
      case "professional_tax":
      case "it_auto":
      case "esi_on_ot":
        validated = validateBoolean(value);
        break;
      case "min_wage_limit":
      case "pf_limit":
      case "extension_code":
      case "diff_epf":
      case "pension_ac10":
      case "ac2":
      case "ac2_min":
      case "ac21":
      case "ac21_min":
      case "ac22":
      case "ac22_min":
      case "esi_limit":
      case "employee_percent":
      case "employer_percent":
      case "ot_ratio":
      case "bonus_percent":
      case "bonus_limit":
        validated = validateNumber(value);
        break;
      case "status":
        validated = validateEnum(value, ["active", "inactive"] as const);
        break;
      case "est_type":
        validated = validateEnum(value, [
          "Factory",
          "Establishment",
          "Contractor",
          "Shop & Establishment",
        ] as const);
        break;
      case "company_view":
        validated = validateEnum(value, ["Main", "Branch", "Unit"] as const);
        break;
      case "rule_type":
        validated = validateEnum(value, [
          "Factory Act",
          "Shop & Establishment",
          "Mines Act",
          "Plantation Act",
          "Contract Labour Act",
        ] as const);
        break;
      case "pay_scale_on":
        validated = validateEnum(value, [
          "Working Days",
          "Calendar Days",
          "Fixed Days (26)",
          "Fixed Days (30)",
        ] as const);
        break;
      case "leave_method":
        validated = validateEnum(value, ["As Per Calendar", "Earned Leave", "Fixed"] as const);
        break;
      case "leave_calculated_on":
        validated = validateEnum(value, ["Salary", "Basic", "Gross"] as const);
        break;
      case "ot_on":
        validated = validateEnum(value, [
          "None",
          "Basic",
          "Gross",
          "Minimum Wages",
        ] as const);
        break;
      case "pf_calculated_on":
        validated = validateEnum(value, ["basic", "allowance"] as const);
        break;
      case "esi_calculated_on":
        validated = validateEnum(value, ["gross", "all_components"] as const);
        break;
      default:
        validated = validateOptionalString(value);
    }

    if (validated !== undefined && validated !== "") {
      (payload as Record<string, unknown>)[key] = validated;
    }
  }

  return payload as CreateOrgBody;
}