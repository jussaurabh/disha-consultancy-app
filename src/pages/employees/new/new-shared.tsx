import { Clock } from "lucide-react";
import { useEffect } from "react";
import { type UseFormReturn, type FieldValues } from "react-hook-form";
import { saveStepDraft } from "@/lib/employee-new-draft";

const STEPS = [
  { key: "Core", short: "Core", title: "Core details", description: "Organization, name and joining date", subtitle: "Identity basics · 3 fields" },
  { key: "Personal", short: "Personal", title: "Personal information", description: "Gender, birth date and addresses", subtitle: "About the employee · 5 fields" },
  { key: "Contact", short: "Contact", title: "Contact information", description: "Mobile number and email", subtitle: "Reach the employee · 2 fields" },
  { key: "GovIds", short: "Gov IDs", title: "Government IDs", description: "PAN, Aadhaar and Aadhaar name", subtitle: "Statutory identity · 3 fields" },
  { key: "Banking", short: "Banking", title: "Banking details", description: "Payment mode and bank account", subtitle: "Salary route · 5 fields" },
  { key: "Employment", short: "Employment", title: "Employment details", description: "Pay basis, unit and role lookups", subtitle: "Job context · 6 fields" },
  { key: "PF", short: "PF", title: "Provident Fund", description: "PF deductions and UAN", subtitle: "Statutory · 8 fields" },
  { key: "ESI", short: "ESI", title: "ESI", description: "ESI deduction and dispensary", subtitle: "Statutory · 4 fields" },
  { key: "Leave", short: "Leave", title: "Leave & bonus", description: "Leave encashment and bonus flags", subtitle: "Benefits · 2 fields" },
  { key: "Photo", short: "Photo", title: "Photo", description: "Employee avatar upload", subtitle: "Profile · 1 field" },
] as const;

type StepMeta = (typeof STEPS)[number];

export type StepKey = StepMeta["key"];

function panelHeaderProps(step: StepMeta, index: number) {
  return {
    eyebrow: `Step ${index + 1} of ${STEPS.length} — ${step.key}`,
    title: step.title,
    description: step.description,
    meta: (
      <>
        <Clock aria-hidden />
        Takes ~2 minutes
      </>
    ),
  };
}

export function usePersistStep<T extends FieldValues>(
  step: StepKey,
  form: UseFormReturn<T>,
): void {
  useEffect(() => {
    const sub = form.watch((values) => {
      saveStepDraft(step, values as Record<string, string | boolean>);
    });
    return () => sub.unsubscribe();
  }, [form, step]);
}

export { STEPS, type StepMeta, panelHeaderProps };
