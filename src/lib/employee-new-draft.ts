export const EMPLOYEE_NEW_DRAFT_KEY = "employee_new_draft";

export type DraftValue = string | number | boolean;

// Flat object with all fields across all steps
export type EmployeeNewDraft = Record<string, DraftValue>;

// All field names across all 10 steps (39 fields total)
export const ALL_DRAFT_FIELDS = [
  // Core (3)
  "org_id",
  "employee_name",
  "join_date",
  // Personal (5)
  "gender",
  "birth_date",
  "marital_status",
  "local_address",
  "permanent_address",
  // Contact (2)
  "mobile_number",
  "email",
  // GovIds (3)
  "pan_number",
  "aadhaar_number",
  "name_as_per_aadhaar",
  // Banking (5)
  "bank_id",
  "payment_by",
  "ifsc_code",
  "account_number",
  "payee_name",
  // Employment (6)
  "salary_base",
  "pay_scale_on",
  "unit_site",
  "location",
  "department_id",
  "designation_id",
  // PF (8)
  "pf_deduction",
  "no_pension",
  "abry_rule",
  "voluntary_pf",
  "pf_number",
  "uan_number",
  "epf_difference_on",
  "pf_join_date",
  // ESI (4)
  "esi_deduction",
  "esi_number",
  "esi_dispensary",
  "esi_join_date",
  // Leave (2)
  "leave_encashment",
  "bonus",
  // Photo (1)
  "employee_photo",
] as const;

export function readDraft(): EmployeeNewDraft {
  try {
    const raw = localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    return parsed as EmployeeNewDraft;
  } catch {
    return {};
  }
}

export function loadStepDraft<T extends Record<string, DraftValue>>(
  step: string,
  defaults: T,
): T {
  const draft = readDraft();
  const stepKeys = getStepKeys(step);
  const saved: Partial<T> = {};
  for (const key of stepKeys) {
    if (key in draft) {
      saved[key as keyof T] = draft[key] as T[keyof T];
    }
  }
  return { ...defaults, ...saved } as T;
}

export function saveStepDraft(
  step: string,
  values: Record<string, DraftValue>,
): void {
  const draft = readDraft();
  const stepKeys = getStepKeys(step);
  // Only save keys that belong to this step
  for (const key of stepKeys) {
    if (key in values) {
      draft[key] = values[key];
    }
  }
  localStorage.setItem(EMPLOYEE_NEW_DRAFT_KEY, JSON.stringify(draft));
}

export function clearDraft(): void {
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
}

export function isDraftDirty(
  defaultsByStep: Record<string, Record<string, DraftValue>>,
): boolean {
  const draft = readDraft();
  return Object.entries(defaultsByStep).some(([step, defaults]) => {
    const stepKeys = getStepKeys(step);
    return Object.keys(defaults).some(
      (key) => stepKeys.includes(key) && key in draft && draft[key] !== defaults[key],
    );
  });
}

function getStepKeys(step: string): string[] {
  switch (step) {
    case "Core":
      return ["org_id", "employee_name", "join_date"];
    case "Personal":
      return [
        "gender",
        "birth_date",
        "marital_status",
        "local_address",
        "permanent_address",
      ];
    case "Contact":
      return ["mobile_number", "email"];
    case "GovIds":
      return ["pan_number", "aadhaar_number", "name_as_per_aadhaar"];
    case "Banking":
      return [
        "bank_id",
        "payment_by",
        "ifsc_code",
        "account_number",
        "payee_name",
      ];
    case "Employment":
      return [
        "salary_base",
        "pay_scale_on",
        "unit_site",
        "location",
        "department_id",
        "designation_id",
      ];
    case "PF":
      return [
        "pf_deduction",
        "no_pension",
        "abry_rule",
        "voluntary_pf",
        "pf_number",
        "uan_number",
        "epf_difference_on",
        "pf_join_date",
      ];
    case "ESI":
      return ["esi_deduction", "esi_number", "esi_dispensary", "esi_join_date"];
    case "Leave":
      return ["leave_encashment", "bonus"];
    case "Photo":
      return ["employee_photo"];
    default:
      return [];
  }
}
