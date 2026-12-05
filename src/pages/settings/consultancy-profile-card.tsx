"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DetailSection } from "@/components/ui/detail-section";

export interface ConsultancyData {
  name: string;
  gstin: string;
  address: string;
  supportEmail: string;
  website: string;
}

const consultancySchema = z.object({
  name: z.string().min(1),
  gstin: z.string().regex(/^[0-9A-Z]{15}$/),
  address: z.string().min(1),
});

type ConsultancyValues = z.infer<typeof consultancySchema>;

/** Label/value row copied from the organizations detail DetailRow pattern. */
function ConsultancyRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div
      data-slot="consultancy-row"
      className="flex min-h-12 items-center gap-6 border-b border-line px-6 py-3 last:border-b-0"
    >
      <span className="w-[220px] shrink-0 text-[13px] leading-4 text-muted">
        {label}
      </span>
      {children}
    </div>
  );
}

function ConsultancyValue({ children }: { children: ReactNode }) {
  return (
    <span className="text-[14px] leading-[18px] font-semibold text-ink">
      {children}
    </span>
  );
}

/**
 * Settings consultancy profile card: read-only rows with an inline edit form
 * for name/GSTIN/address. Mock save — the page wires persistence and toast.
 */
export function ConsultancyProfileCard({
  consultancy,
  onSave,
}: {
  consultancy: ConsultancyData;
  onSave: (next: { name: string; gstin: string; address: string }) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(consultancy);

  const form = useForm<ConsultancyValues>({
    resolver: zodResolver(consultancySchema),
    defaultValues: {
      name: saved.name,
      gstin: saved.gstin,
      address: saved.address,
    },
  });

  const handleSave = form.handleSubmit((values) => {
    setSaved({ ...saved, ...values });
    onSave(values);
    setEditing(false);
  });

  const handleCancel = () => {
    form.reset({ name: saved.name, gstin: saved.gstin, address: saved.address });
    setEditing(false);
  };

  const openEdit = () => {
    form.reset({ name: saved.name, gstin: saved.gstin, address: saved.address });
    setEditing(true);
  };

  return (
    <DetailSection
      title="Consultancy profile"
      action={
        editing ? (
          <DetailSection.Action>
            <Button type="button" variant="outline" size="xsm" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" size="xsm" form="consultancy-profile-card-form">
              Save
            </Button>
          </DetailSection.Action>
        ) : (
          <DetailSection.Action>
            <button
              type="button"
              className="text-[12px] leading-4 font-semibold text-accent"
              onClick={openEdit}
            >
              Edit
            </button>
          </DetailSection.Action>
        )
      }
    >
      {editing ? (
        <Form {...form}>
          <form
            id="consultancy-profile-card-form"
            onSubmit={handleSave}
            noValidate
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="flex min-h-12 items-start gap-6 border-b border-line px-6 py-3">
                  <FormLabel className="w-[220px] shrink-0 pt-2.5 text-[13px] leading-4 font-normal text-muted">
                    Consultancy name
                  </FormLabel>
                  <div className="min-w-0 flex-1">
                    <FormControl>
                      <Input type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="gstin"
              render={({ field }) => (
                <FormItem className="flex min-h-12 items-start gap-6 border-b border-line px-6 py-3">
                  <FormLabel className="w-[220px] shrink-0 pt-2.5 text-[13px] leading-4 font-normal text-muted">
                    GSTIN
                  </FormLabel>
                  <div className="min-w-0 flex-1">
                    <FormControl>
                      <Input type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="flex min-h-12 items-start gap-6 border-b border-line px-6 py-3">
                  <FormLabel className="w-[220px] shrink-0 pt-2.5 text-[13px] leading-4 font-normal text-muted">
                    Registered address
                  </FormLabel>
                  <div className="min-w-0 flex-1">
                    <FormControl>
                      <Input type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />
            <ConsultancyRow label="Support email">
              <ConsultancyValue>{saved.supportEmail}</ConsultancyValue>
            </ConsultancyRow>
            <ConsultancyRow label="Website">
              <ConsultancyValue>{saved.website}</ConsultancyValue>
            </ConsultancyRow>
          </form>
        </Form>
      ) : (
        <div>
          <ConsultancyRow label="Consultancy name">
            <ConsultancyValue>{saved.name}</ConsultancyValue>
          </ConsultancyRow>
          <ConsultancyRow label="GSTIN">
            <ConsultancyValue>{saved.gstin}</ConsultancyValue>
          </ConsultancyRow>
          <ConsultancyRow label="Registered address">
            <ConsultancyValue>{saved.address}</ConsultancyValue>
          </ConsultancyRow>
          <ConsultancyRow label="Support email">
            <ConsultancyValue>{saved.supportEmail}</ConsultancyValue>
          </ConsultancyRow>
          <ConsultancyRow label="Website">
            <ConsultancyValue>{saved.website}</ConsultancyValue>
          </ConsultancyRow>
        </div>
      )}
    </DetailSection>
  );
}
