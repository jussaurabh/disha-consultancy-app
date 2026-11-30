"use client";

import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { RadioGroup, RadioOption } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { DatePickerSegmented } from "@/components/ui/date-picker";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft } from "@/lib/employee-new-draft";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";

export type PersonalValues = {
  gender: string;
  birth_date: string;
  marital_status: string;
  local_address: string;
  permanent_address: string;
  mobile_number: string;
  email: string;
};

export const PERSONAL_DEFAULTS: PersonalValues = {
  gender: "",
  birth_date: "",
  marital_status: "",
  local_address: "",
  permanent_address: "",
  mobile_number: "",
  email: "",
};

// Backend enum values (create-employee.dto.ts) — verbatim.
const GENDER_OPTIONS = ["Male", "Female"] as const;
const MARITAL_STATUS_OPTIONS = [
  "Single",
  "Married",
  "Divorced",
  "Widowed",
] as const;

const stepIndex = STEPS.findIndex((s) => s.key === "Personal");

export function PersonalPanel() {
  const form = useForm<PersonalValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, PERSONAL_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  return (
    <FormPanel {...panelHeaderProps(STEPS[stepIndex], stepIndex)}>
      <Form {...form}>
        <FormPanel.Section title="PROFILE">
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gender</FormLabel>
                <FormControl>
                  <RadioGroup
                    variant="pill"
                    value={field.value}
                    onValueChange={field.onChange}
                    className="flex flex-wrap gap-3"
                  >
                    {GENDER_OPTIONS.map((option) => (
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

          <FormField
            control={form.control}
            name="birth_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Birth date</FormLabel>
                <FormControl>
                  <DatePickerSegmented
                    label="Birth date"
                    className="w-full"
                    value={field.value}
                    onValueChange={(value) => field.onChange(value ?? "")}
                    align="start"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="marital_status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Marital status</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select marital status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {MARITAL_STATUS_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
        </FormPanel.Section>

        <FormPanel.Separator />

        <FormPanel.Section title="ADDRESSES">
          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="local_address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Local address</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g. 12 MG Road, Bengaluru 560001"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="permanent_address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Permanent address</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Same as local address if not different"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </FormPanel.Section>

        <FormPanel.Separator />

        <FormPanel.Section title="COMMUNICATION">
          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="mobile_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mobile number</FormLabel>
                  <InputGroup>
                    <InputGroupAddon align="inline-start">
                      <InputGroupText>+91</InputGroupText>
                    </InputGroupAddon>
                    <FormControl>
                      <InputGroupInput
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="98450 00000"
                        {...field}
                        onChange={(event) =>
                          field.onChange(event.target.value.replace(/\D/g, ""))
                        }
                      />
                    </FormControl>
                  </InputGroup>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="ravi@acme.in" {...field} />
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
