import { useQuery } from "@tanstack/react-query";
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SearchableDropdown } from "@/components/ui/dropdown/searchable-dropdown";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft } from "@/lib/employee-new-draft";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";
import { banksApi } from "@/api/banks";

export type BankingValues = {
  bank_id: string;
  payment_by: string;
  ifsc_code: string;
  account_number: string;
  payee_name: string;
};

export const BANKING_DEFAULTS: BankingValues = {
  bank_id: "",
  payment_by: "",
  ifsc_code: "",
  account_number: "",
  payee_name: "",
};

const stepIndex = STEPS.findIndex((s) => s.key === "Banking");

const PAYMENT_OPTIONS = [
  { value: "Bank", label: "Bank" },
  { value: "Cash", label: "Cash" },
  { value: "Cheque", label: "Cheque" },
  { value: "NEFT/RTGS", label: "NEFT/RTGS" },
] as const;

export function BankingPanel() {
  const form = useForm<BankingValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, BANKING_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  const { data: banks, isLoading } = useQuery({
    queryKey: ["banks"],
    queryFn: banksApi.getBanks,
  });

  const bankOptions = (banks ?? []).map((b) => ({
    value: b._id,
    label: b.name,
  }));

  return (
    <FormPanel {...panelHeaderProps(STEPS[stepIndex], stepIndex)}>
      <Form {...form}>
        <FormPanel.Section title="BANKING DETAILS">
          <FormField
            control={form.control}
            name="bank_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bank</FormLabel>
                <FormControl>
                  <SearchableDropdown
                    options={bankOptions}
                    placeholder="Select bank"
                    disabled={isLoading}
                    onValueChange={field.onChange}
                    defaultOption={field.value ? bankOptions.find((o) => o.value === field.value) : undefined}
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormPanel.Separator />

          <FormField
            control={form.control}
            name="payment_by"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payment mode</FormLabel>
                <FormControl>
                  <RadioGroup
                    variant="pill"
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex flex-wrap gap-2"
                  >
                    {PAYMENT_OPTIONS.map((opt) => (
                      <RadioGroupItem key={opt.value} value={opt.value} className="px-4 py-2" />
                    ))}
                  </RadioGroup>
                </FormControl>
              </FormItem>
            )}
          />

          <FormPanel.Separator />

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="ifsc_code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>IFSC code</FormLabel>
                  <InputGroup>
                    <InputGroupAddon align="inline-start">
                      <InputGroupText>IFSC</InputGroupText>
                    </InputGroupAddon>
                    <FormControl>
                      <InputGroupInput
                        placeholder="SBIN0001234"
                        {...field}
                        onChange={(e) =>
                          field.onChange(e.target.value.toUpperCase())
                        }
                      />
                    </FormControl>
                  </InputGroup>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="account_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account number</FormLabel>
                  <InputGroup>
                    <InputGroupAddon align="inline-start">
                      <InputGroupText>A/C</InputGroupText>
                    </InputGroupAddon>
                    <FormControl>
                      <InputGroupInput
                        inputMode="numeric"
                        maxLength={18}
                        placeholder="123456789012345678"
                        {...field}
                        onChange={(e) =>
                          field.onChange(e.target.value.replace(/\D/g, ""))
                        }
                      />
                    </FormControl>
                  </InputGroup>
                </FormItem>
              )}
            />
          </div>

          <FormPanel.Separator />

          <FormField
            control={form.control}
            name="payee_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payee name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="As per bank records"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Bank fields become required when payment mode is Bank, Cheque or NEFT/RTGS (enforced at submit).
                </FormDescription>
              </FormItem>
            )}
          />
        </FormPanel.Section>
      </Form>
    </FormPanel>
  );
}