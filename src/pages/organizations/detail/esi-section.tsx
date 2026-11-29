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

const esiSchema = z.object({
  esi_number: z.string().optional(),
  esi_start_date: z.string().optional(),
  local_office: z.string().optional(),
  esi_company_group: z.string().optional(),
  esi_limit: z.number().optional(),
  employee_percent: z.number().optional(),
  employer_percent: z.number().optional(),
  esi_calculated_on: z.enum(["gross", "all_components"]).optional(),
});

type EsiValues = z.infer<typeof esiSchema>;

function EsiCalDisplay({ value }: { value: "gross" | "all_components" | undefined }) {
  if (value === undefined) return "—";
  return value === "gross" ? "Gross" : "All";
}

export function EsiSection({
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
  const form = useForm<EsiValues>({
    resolver: zodResolver(esiSchema),
    defaultValues: {
      esi_number: org.esi_number ?? "",
      esi_start_date: org.esi_start_date ?? "",
      local_office: org.local_office ?? "",
      esi_company_group: org.esi_company_group ?? "",
      esi_limit: org.esi_limit ?? 0,
      employee_percent: org.employee_percent ?? 0,
      employer_percent: org.employer_percent ?? 0,
      esi_calculated_on: org.esi_calculated_on ?? undefined,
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
    section: "esi",
    onEditClose,
    onReset: () => form.reset(),
  });

  const { dirtyFields } = useFormState({ control: form.control });

  return (
    <DetailSection
      title={SECTION_COPY.esi.title}
      description={SECTION_COPY.esi.description}
      action={
        <SectionBandActions
          formId="esi-details-form"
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
          id="esi-details-form"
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
              <DetailRow label="ESI number" required>
                <FormField
                  control={form.control}
                  name="esi_number"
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
              <DetailRow label="ESI start date">
                <FormField
                  control={form.control}
                  name="esi_start_date"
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
              <DetailRow label="ESI local office">
                <FormField
                  control={form.control}
                  name="local_office"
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
              <DetailRow label="ESI company group">
                <FormField
                  control={form.control}
                  name="esi_company_group"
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
              <DetailRow label="ESI limit">
                <FormField
                  control={form.control}
                  name="esi_limit"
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
              <DetailRow label="Employee %">
                <FormField
                  control={form.control}
                  name="employee_percent"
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
              <DetailRow label="Employer %">
                <FormField
                  control={form.control}
                  name="employer_percent"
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
              <DetailRow label="ESI calculated on">
                <FormField
                  control={form.control}
                  name="esi_calculated_on"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <RadioGroup
                          variant="pill"
                          value={field.value || undefined}
                          onValueChange={field.onChange}
                          className="flex flex-wrap gap-3"
                        >
                          <RadioOption value="gross" label="Gross" />
                          <RadioOption value="all_components" label="All" />
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DetailRow>
            </div>
          ) : (
            <div>
              <DetailRow label="ESI number" required>
                <DetailRowValue muted={!org.esi_number}>{org.esi_number ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="ESI start date">
                <DetailRowValue muted={!org.esi_start_date}>{org.esi_start_date ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="ESI local office">
                <DetailRowValue muted={!org.local_office}>{org.local_office ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="ESI company group">
                <DetailRowValue muted={!org.esi_company_group}>{org.esi_company_group ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="ESI limit">
                <DetailRowValue muted={org.esi_limit === undefined}>
                  {org.esi_limit ?? "—"}
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="Employee %">
                <DetailRowValue muted={org.employee_percent === undefined}>
                  {org.employee_percent ?? "—"}
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="Employer %">
                <DetailRowValue muted={org.employer_percent === undefined}>
                  {org.employer_percent ?? "—"}
                </DetailRowValue>
              </DetailRow>
              <DetailRow label="ESI calculated on">
                <DetailRowValue muted={org.esi_calculated_on === undefined}>
                  <EsiCalDisplay value={org.esi_calculated_on} />
                </DetailRowValue>
              </DetailRow>
            </div>
          )}
        </form>
      </Form>
    </DetailSection>
  );
}