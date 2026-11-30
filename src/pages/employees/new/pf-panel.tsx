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
import { RadioGroup, RadioOption } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { DatePickerSegmented } from "@/components/ui/date-picker";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft } from "@/lib/employee-new-draft";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";

export type PfValues = {
  pf_deduction: boolean;
  no_pension: boolean;
  abry_rule: boolean;
  voluntary_pf: boolean;
  pf_number: string;
  uan_number: string;
  epf_difference_on: string;
  pf_join_date: string;
};

export const PF_DEFAULTS: PfValues = {
  pf_deduction: false,
  no_pension: false,
  abry_rule: false,
  voluntary_pf: false,
  pf_number: "",
  uan_number: "",
  epf_difference_on: "",
  pf_join_date: "",
};

// Backend enum values (create-employee.dto.ts) — verbatim.
const EPF_DIFFERENCE_ON_OPTIONS = [
  "Actual Basic",
  "Ceiling Limit (15,000)",
  "Not Applicable",
] as const;

const stepIndex = STEPS.findIndex((s) => s.key === "PF");

export function PfPanel() {
  const form = useForm<PfValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, PF_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  return (
    <FormPanel {...panelHeaderProps(STEPS[stepIndex], stepIndex)}>
      <Form {...form}>
        <FormPanel.Section title="PROVIDENT FUND">
          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="pf_deduction"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>PF deduction</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="no_pension"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>No pension</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="abry_rule"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ABRY rule</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="voluntary_pf"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Voluntary PF</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <FormPanel.Separator />

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="pf_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>PF number</FormLabel>
                  <FormControl>
                    <Input placeholder="KRBNG/45219" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="uan_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>UAN number</FormLabel>
                  <FormControl>
                    <Input
                      inputMode="numeric"
                      maxLength={12}
                      placeholder="123456789012"
                      {...field}
                      onChange={(e) =>
                        field.onChange(e.target.value.replace(/\D/g, ""))
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <FormPanel.Separator />

          <FormField
            control={form.control}
            name="epf_difference_on"
            render={({ field }) => (
              <FormItem>
                <FormLabel>EPF difference on</FormLabel>
                <FormControl>
                  <RadioGroup
                    variant="pill"
                    value={field.value}
                    onValueChange={field.onChange}
                    className="flex flex-wrap gap-3"
                  >
                    {EPF_DIFFERENCE_ON_OPTIONS.map((option) => (
                      <RadioOption
                        key={option}
                        value={option}
                        label={option}
                      />
                    ))}
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />

          <FormPanel.Separator />

          <FormField
            control={form.control}
            name="pf_join_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>PF join date</FormLabel>
                <FormControl>
                  <DatePickerSegmented
                    label="PF join date"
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