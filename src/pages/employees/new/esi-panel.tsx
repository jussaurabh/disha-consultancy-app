"use client";

import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DatePickerSegmented } from "@/components/ui/date-picker";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft } from "@/lib/employee-new-draft";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";

export type EsiValues = {
  esi_deduction: boolean;
  esi_number: string;
  esi_dispensary: string;
  esi_join_date: string;
};

export const ESI_DEFAULTS: EsiValues = {
  esi_deduction: false,
  esi_number: "",
  esi_dispensary: "",
  esi_join_date: "",
};

const stepIndex = STEPS.findIndex((s) => s.key === "ESI");

export function EsiPanel() {
  const form = useForm<EsiValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, ESI_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  return (
    <FormPanel {...panelHeaderProps(STEPS[stepIndex], stepIndex)}>
      <Form {...form}>
        <FormPanel.Section title="EMPLOYEE STATE INSURANCE">
          <FormField
            control={form.control}
            name="esi_deduction"
            render={({ field }) => (
              <FormItem>
                <FormLabel>ESI deduction</FormLabel>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormPanel.Separator />

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="esi_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ESI number</FormLabel>
                  <FormControl>
                    <Input
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="3100452198"
                      {...field}
                      onChange={(e) =>
                        field.onChange(e.target.value.replace(/\D/g, ""))
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="esi_dispensary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ESI dispensary</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. ESI Dispensary, Koramangala" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <FormPanel.Separator />

          <FormField
            control={form.control}
            name="esi_join_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>ESI join date</FormLabel>
                <FormControl>
                  <DatePickerSegmented
                    label="ESI join date"
                    className="w-full"
                    value={field.value}
                    onValueChange={(value) => field.onChange(value ?? "")}
                    align="start"
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </FormPanel.Section>
      </Form>
    </FormPanel>
  );
}