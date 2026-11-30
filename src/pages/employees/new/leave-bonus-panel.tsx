"use client";

import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { SwitchChoiceCard } from "@/components/ui/switch";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft } from "@/lib/employee-new-draft";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";

export type LeaveBonusValues = {
  leave_encashment: boolean;
  bonus: boolean;
};

export const LEAVE_DEFAULTS: LeaveBonusValues = {
  leave_encashment: false,
  bonus: false,
};

const stepIndex = STEPS.findIndex((s) => s.key === "Leave");

export function LeaveBonusPanel() {
  const form = useForm<LeaveBonusValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, LEAVE_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  return (
    <FormPanel {...panelHeaderProps(STEPS[stepIndex], stepIndex)}>
      <Form {...form}>
        <FormPanel.Section title="LEAVE & BONUS">
          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="leave_encashment"
              render={({ field }) => (
                <SwitchChoiceCard
                  label="Leave encashment"
                  description="Allow encashment of unused leave days."
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <FormField
              control={form.control}
              name="bonus"
              render={({ field }) => (
                <SwitchChoiceCard
                  label="Bonus"
                  description="Include statutory bonus in payroll."
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          </div>
        </FormPanel.Section>
      </Form>
    </FormPanel>
  );
}
