import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft } from "@/lib/employee-new-draft";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";

export type ContactValues = {
  mobile_number: string;
  email: string;
};

export const CONTACT_DEFAULTS: ContactValues = {
  mobile_number: "",
  email: "",
};

const stepIndex = STEPS.findIndex((s) => s.key === "Contact");

export function ContactPanel() {
  const form = useForm<ContactValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, CONTACT_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  return (
    <FormPanel {...panelHeaderProps(STEPS[stepIndex], stepIndex)}>
      <Form {...form}>
        <FormPanel.Section title="COMMUNICATION">
          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="mobile_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mobile number</FormLabel>
                  {/* FormControl sits on the input itself — the labeled
                      control must be the typeable element, not the group. */}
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
