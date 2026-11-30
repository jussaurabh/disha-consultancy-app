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
};

export const PERSONAL_DEFAULTS: PersonalValues = {
  gender: "",
  birth_date: "",
  marital_status: "",
  local_address: "",
  permanent_address: "",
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
                    // A cleared date emits null; drafts only hold "".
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
        </FormPanel.Section>
      </Form>
    </FormPanel>
  );
}
