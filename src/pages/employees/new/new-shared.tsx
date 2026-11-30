import { Clock } from "lucide-react";
import { useEffect } from "react";
import { type UseFormReturn, type FieldValues } from "react-hook-form";
import { saveStepDraft } from "@/lib/employee-new-draft";

const STEPS = [
  { key: "Core", short: "Core", title: "Core identification", description: "Organization, employee code, name, joining date and photo", subtitle: "Core ID · 5 fields" },
  { key: "Personal", short: "Personal", title: "Personal & contact", description: "Gender, birth date, marital status, addresses, mobile and email", subtitle: "Personal & contact · 7 fields" },
  { key: "GovIds", short: "Gov IDs", title: "Government / statutory IDs", description: "PAN, Aadhaar and Aadhaar name", subtitle: "Statutory IDs · 3 fields" },
  { key: "EmploymentBanking", short: "Employment & banking", title: "Employment & banking", description: "Pay basis, pay scale, unit, location, department, designation, payment mode and bank account", subtitle: "Employment & banking · 11 fields" },
  { key: "BenefitsSchemes", short: "Benefits & schemes", title: "Benefits & schemes", description: "PF and ESI deductions, numbers, join dates and EPF difference basis", subtitle: "Statutory benefits · 12 fields" },
  { key: "Leave", short: "Leave & documents", title: "Leave, status & documents", description: "Leave encashment and bonus flags", subtitle: "Leave & bonus · 2 fields" },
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
