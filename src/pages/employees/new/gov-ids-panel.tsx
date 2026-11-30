import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft } from "@/lib/employee-new-draft";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";

export type GovIdsValues = {
  pan_number: string;
  aadhaar_number: string;
  name_as_per_aadhaar: string;
};

export const GOVIDS_DEFAULTS: GovIdsValues = {
  pan_number: "",
  aadhaar_number: "",
  name_as_per_aadhaar: "",
};

const stepIndex = STEPS.findIndex((s) => s.key === "GovIds");

export function GovIdsPanel() {
  const form = useForm<GovIdsValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, GOVIDS_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  return (
    <FormPanel {...panelHeaderProps(STEPS[stepIndex], stepIndex)}>
      <Form {...form}>
        <FormPanel.Section title="STATUTORY IDENTIFIERS">
          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="pan_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>PAN number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="AACCT1234A"
                      {...field}
                      onChange={(e) =>
                        field.onChange(e.target.value.toUpperCase())
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="aadhaar_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Aadhaar number</FormLabel>
                  <FormControl>
                    <Input
                      inputMode="numeric"
                      maxLength={12}
                      placeholder="1234 5678 9012"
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
            name="name_as_per_aadhaar"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name as per Aadhaar</FormLabel>
                <FormControl>
                  <Input
                    placeholder="As printed on the Aadhaar card"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Required when Aadhaar is provided
                </FormDescription>
              </FormItem>
            )}
          />
        </FormPanel.Section>
      </Form>
    </FormPanel>
  );
}
