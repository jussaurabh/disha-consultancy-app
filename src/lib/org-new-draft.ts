export const ORG_NEW_DRAFT_KEY = "org_new_draft";

export type DraftValue = string | number | boolean;

// Flat object with all fields across all steps
export type OrgNewDraft = Record<string, DraftValue>;

// All field names across all 6 steps (58 fields total)
export const ALL_DRAFT_FIELDS = [
  // Company (8)
  "company_name",
  "cno",
  "state",
  "status",
  "est_type",
  "company_view",
  "rule_type",
  "unit_contractor_name",
  // Contact (7)
  "email",
  "phone_number",
  "address",
  "branch_location",
  "city",
  "district",
  "pincode",
  // Bank (4)
  "bank_name",
  "ifsc_code",
  "account_number",
  "bank_address",
  // Payroll (15)
  "pan_number",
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
  // PF (16)
  "pf_number",
  "pf_start_date",
  "pf_office",
  "pf_group",
  "pf_company_group",
  "pf_limit",
  "extension_code",
  "diff_epf",
  "pf_calculated_on",
  "pension_ac10",
  "ac2",
  "ac2_min",
  "ac21",
  "ac21_min",
  "ac22",
  "ac22_min",
  // ESI (8)
  "esi_number",
  "esi_start_date",
  "local_office",
  "esi_company_group",
  "esi_limit",
  "employee_percent",
  "employer_percent",
  "esi_calculated_on",
] as const;

export function readDraft(): OrgNewDraft {
  try {
    const raw = localStorage.getItem(ORG_NEW_DRAFT_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    return parsed as OrgNewDraft;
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
  localStorage.setItem(ORG_NEW_DRAFT_KEY, JSON.stringify(draft));
}

export function clearDraft(): void {
  localStorage.removeItem(ORG_NEW_DRAFT_KEY);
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
    case "Company":
      return [
        "company_name",
        "cno",
        "state",
        "status",
        "est_type",
        "company_view",
        "rule_type",
        "unit_contractor_name",
      ];
    case "Contact":
      return [
        "email",
        "phone_number",
        "address",
        "branch_location",
        "city",
        "district",
        "pincode",
      ];
    case "Bank":
      return ["bank_name", "ifsc_code", "account_number", "bank_address"];
    case "Payroll":
      return [
        "pan_number",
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
      ];
    case "PF":
      return [
        "pf_number",
        "pf_start_date",
        "pf_office",
        "pf_group",
        "pf_company_group",
        "pf_limit",
        "extension_code",
        "diff_epf",
        "pf_calculated_on",
        "pension_ac10",
        "ac2",
        "ac2_min",
        "ac21",
        "ac21_min",
        "ac22",
        "ac22_min",
      ];
    case "ESI":
      return [
        "esi_number",
        "esi_start_date",
        "local_office",
        "esi_company_group",
        "esi_limit",
        "employee_percent",
        "employer_percent",
        "esi_calculated_on",
      ];
    default:
      return [];
  }
}