import { useForm, useFormState } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useRef } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  RadioGroup,
  RadioOption,
} from "@/components/ui/radio-group";
import { DetailSection } from "@/components/ui/detail-section";
import type { Organization } from "@/api/orgs";
import { DetailRow, DetailRowValue, SectionBandActions } from "./detail-shared";
import { useOrgSectionMutation } from "./use-org-section-mutation";
import { SECTION_COPY } from "./sections";

// Helper to extract only dirty fields from form values
function getDirtyValues<T extends Record<string, unknown>>(values: T, dirtyFields: Partial<Record<keyof T, boolean>>): Partial<T> {
  return Object.fromEntries(
    Object.entries(values).filter(([key]) => dirtyFields[key as keyof T] === true)
  ) as Partial<T>;
}

const pfSchema = z.object({
  pf_number: z.string().optional(),
  pf_start_date: z.string().optional(),
  pf_office: z.string().optional(),
  pf_group: z.string().optional(),
  pf_company_group: z.string().optional(),
  pf_limit: z.number().optional(),
  extension_code: z.string().optional(),
  diff_epf: z.number().optional(),
  pf_calculated_on: z.enum(["basic", "allowance"]).optional(),
  pension_ac10: z.number().optional(),
  ac2: z.number().optional(),
  ac2_min: z.number().optional(),
  ac21: z.number().optional(),
  ac21_min: z.number().optional(),
  ac22: z.number().optional(),
  ac22_min: z.number().optional(),
});

type PfValues = z.infer<typeof pfSchema>;

function PfCalDisplay({ value }: { value: "basic" | "allowance" | undefined }) {
  if (value === undefined) return "—";
  return value === "basic" ? "Basic" : "Allowance";
}

export function PfSection({
  org,
  canEdit,
  isEditing,
  onEditOpen,
  onEditClose,
  onDirtyChange,
}: {
  org: Organization;
  canEdit: boolean;
  isEditing: boolean;
  onEditOpen: () => void;
  onEditClose: () => void;
  onDirtyChange?: (isDirty: boolean) => void;
}) {
  const form = useForm<PfValues>({
    resolver: zodResolver(pfSchema),
    defaultValues: {
      pf_number: org.pf_number ?? "",
      pf_start_date: org.pf_start_date ?? "",
      pf_office: org.pf_office ?? "",
      pf_group: org.pf_group ?? "",
      pf_company_group: org.pf_company_group ?? "",
      pf_limit: org.pf_limit ?? 0,
      extension_code: org.extension_code ?? "",
      diff_epf: org.diff_epf ?? 0,
      pf_calculated_on: org.pf_calculated_on ?? undefined,
      pension_ac10: org.pension_ac10 ?? 0,
      ac2: org.ac2 ?? 0,
      ac2_min: org.ac2_min ?? 0,
      ac21: org.ac21 ?? 0,
      ac21_min: org.ac21_min ?? 0,
      ac22: org.ac22 ?? 0,
      ac22_min: org.ac22_min ?? 0,
    },
  });

  // Track form dirty state - only notify parent when dirty state actually changes
  const { isDirty } = useFormState({ control: form.control });
  const prevIsDirtyRef = useRef(isDirty);
  useEffect(() => {
    if (isDirty !== prevIsDirtyRef.current) {
      prevIsDirtyRef.current = isDirty;
      onDirtyChange?.(isDirty);
    }
  }, [isDirty, onDirtyChange]);

  const mutation = useOrgSectionMutation({
    orgId: org._id,
    consultancyId: org.consultancy_id,
    section: "pf",
    onEditClose,
    onReset: () => form.reset(),
  });

  const { dirtyFields } = useFormState({ control: form.control });

  return (
    <DetailSection
      title={SECTION_COPY.pf.title}
      description={SECTION_COPY.pf.description}
      action={
        <SectionBandActions
          formId="pf-details-form"
          isEditing={isEditing}
          canEdit={canEdit}
          isPending={mutation.isPending}
          onEditOpen={onEditOpen}
          onEditClose={onEditClose}
          onReset={() => form.reset()}
        />
      }
    >
      <Form {...form}>
        <form
          id="pf-details-form"
          onSubmit={form.handleSubmit((v) => {
            const payload = getDirtyValues(v, dirtyFields);
            if (Object.keys(payload).length > 0) {
              mutation.mutate(payload);
            } else {
              onEditClose();
            }
          })}
        >
          {isEditing ? (
            <div data-slot="detail-band-edit">
              <DetailRow label="PF number" required>
                <FormField
                  control={form.control}
                  name="pf_number"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="PF start date">
                <FormField
                  control={form.control}
                  name="pf_start_date"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input type="date" {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="PF office">
                <FormField
                  control={form.control}
                  name="pf_office"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="PF group">
                <FormField
                  control={form.control}
                  name="pf_group"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="PF company group">
                <FormField
                  control={form.control}
                  name="pf_company_group"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="PF limit">
                <FormField
                  control={form.control}
                  name="pf_limit"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="Extension code">
                <FormField
                  control={form.control}
                  name="extension_code"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="Diff EPF">
                <FormField
                  control={form.control}
                  name="diff_epf"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="PF calculated on">
                <FormField
                  control={form.control}
                  name="pf_calculated_on"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <RadioGroup
                          variant="pill"
                          value={field.value || undefined}
                          onValueChange={field.onChange}
                          className="flex flex-wrap gap-3"
                        >
                          <RadioOption value="basic" label="Basic" />
                          <RadioOption value="allowance" label="Allowance" />
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="Pension (A/C 10)">
                <FormField
                  control={form.control}
                  name="pension_ac10"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="A/C-2">
                <FormField
                  control={form.control}
                  name="ac2"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="A/C-2 min (Rs.)">
                <FormField
                  control={form.control}
                  name="ac2_min"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="A/C-21">
                <FormField
                  control={form.control}
                  name="ac21"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="A/C-21 min (Rs.)">
                <FormField
                  control={form.control}
                  name="ac21_min"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="A/C-22">
                <FormField
                  control={form.control}
                  name="ac22"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="A/C-22 min (Rs.)">
                <FormField
                  control={form.control}
                  name="ac22_min"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
            </div>
          ) : (
            <div>
              <DetailRow label="PF number" required>
                <DetailRowValue muted={!org.pf_number}>{org.pf_number ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="PF start date">
                <DetailRowValue muted={!org.pf_start_date}>{org.pf_start_date ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="PF office">
                <DetailRowValue muted={!org.pf_office}>{org.pf_office ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="PF group">
                <DetailRowValue muted={!org.pf_group}>{org.pf_group ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="PF company group">
                <DetailRowValue muted={!org.pf_company_group}>{org.pf_company_group ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="PF limit">
                <DetailRowValue muted={org.pf_limit === undefined}>
                  {org.pf_limit ?? "—"}
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="Extension code">
                <DetailRowValue muted={!org.extension_code}>{org.extension_code ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="Diff EPF">
                <DetailRowValue muted={org.diff_epf === undefined}>
                  {org.diff_epf ?? "—"}
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="PF calculated on">
                <DetailRowValue muted={org.pf_calculated_on === undefined}>
                  <PfCalDisplay value={org.pf_calculated_on} />
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="Pension (A/C 10)">
                <DetailRowValue muted={org.pension_ac10 === undefined}>
                  {org.pension_ac10 ?? "—"}
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="A/C-2">
                <DetailRowValue muted={org.ac2 === undefined}>
                  {org.ac2 ?? "—"}
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="A/C-2 min (Rs.)">
                <DetailRowValue muted={org.ac2_min === undefined}>
                  {org.ac2_min ?? "—"}
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="A/C-21">
                <DetailRowValue muted={org.ac21 === undefined}>
                  {org.ac21 ?? "—"}
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="A/C-21 min (Rs.)">
                <DetailRowValue muted={org.ac21_min === undefined}>
                  {org.ac21_min ?? "—"}
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="A/C-22">
                <DetailRowValue muted={org.ac22 === undefined}>
                  {org.ac22 ?? "—"}
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="A/C-22 min (Rs.)">
                <DetailRowValue muted={org.ac22_min === undefined}>
                  {org.ac22_min ?? "—"}
                </DetailRowValue>
              </DetailRow>
            </div>
          )}
        </form>
      </Form>
    </DetailSection>
  );
}