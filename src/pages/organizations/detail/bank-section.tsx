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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DetailSection } from "@/components/ui/detail-section";
import type { Organization } from "@/api/orgs";
import { DetailRow, DetailRowValue, SectionBandActions } from "./detail-shared";
import { useOrgSectionMutation } from "./use-org-section-mutation";
import { SECTION_COPY } from "./sections";
import { BANK_NAME_OPTIONS } from "@/lib/org-options";

// Helper to extract only dirty fields from form values
function getDirtyValues<T extends Record<string, unknown>>(values: T, dirtyFields: Partial<Record<keyof T, boolean>>): Partial<T> {
  return Object.fromEntries(
    Object.entries(values).filter(([key]) => dirtyFields[key as keyof T] === true)
  ) as Partial<T>;
}

const bankSchema = z.object({
  bank_name: z.string().optional(),
  ifsc_code: z.string().optional(),
  account_number: z.string().optional(),
  bank_address: z.string().optional(),
});

type BankValues = z.infer<typeof bankSchema>;

export function BankSection({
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
  const form = useForm<BankValues>({
    resolver: zodResolver(bankSchema),
    defaultValues: {
      bank_name: org.bank_name ?? "",
      ifsc_code: org.ifsc_code ?? "",
      account_number: org.account_number ?? "",
      bank_address: org.bank_address ?? "",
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
    section: "bank",
    onEditClose,
    onReset: () => form.reset(),
  });

  const { dirtyFields } = useFormState({ control: form.control });

  return (
    <DetailSection
      title={SECTION_COPY.bank.title}
      description={SECTION_COPY.bank.description}
      action={
        <SectionBandActions
          formId="bank-details-form"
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
          id="bank-details-form"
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
              <DetailRow label="Bank name">
                <FormField
                  control={form.control}
                  name="bank_name"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <Select
                        value={field.value || undefined}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select…" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {BANK_NAME_OPTIONS.map((o) => (
                            <SelectItem key={o} value={o}>
                              {o}
                            </SelectItem>
                          ))}
                        </SelectContent>
                        <FormMessage />
                      </Select>
                    </FormItem>
                  )}
                />
              </DetailRow>
              <DetailRow label="IFSC code">
                <FormField
                  control={form.control}
                  name="ifsc_code"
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
              <DetailRow label="Account number">
                <FormField
                  control={form.control}
                  name="account_number"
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
              <DetailRow label="Bank address">
                <FormField
                  control={form.control}
                  name="bank_address"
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
            </div>
          ) : (
            <div>
              <DetailRow label="Bank name">
                <DetailRowValue muted={!org.bank_name}>{org.bank_name ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="IFSC code">
                <DetailRowValue muted={!org.ifsc_code}>{org.ifsc_code ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="Account number">
                <DetailRowValue muted={!org.account_number}>{org.account_number ?? "—"}</DetailRowValue>
              </DetailRow>
              <DetailRow label="Bank address">
                <DetailRowValue muted={!org.bank_address}>{org.bank_address ?? "—"}</DetailRowValue>
              </DetailRow>
            </div>
          )}
        </form>
      </Form>
    </DetailSection>
  );
}