"use client";

import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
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
                <FormItem>
                  <FormLabel>Leave encashment</FormLabel>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bonus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bonus</FormLabel>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </FormPanel.Section>
      </Form>
    </FormPanel>
  );
}
