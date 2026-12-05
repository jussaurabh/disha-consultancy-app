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
import { Badge } from "@/components/ui/badge";
import { DetailSection } from "@/components/ui/detail-section";

export interface ProfileData {
  fullName: string;
  email: string;
  role: string;
}

const profileSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
});

type ProfileValues = z.infer<typeof profileSchema>;

/** First letters of the first two words, uppercased — e.g. "Arjun Kulkarni" → "AK". */
function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

/** Label/value row copied from the organizations detail DetailRow pattern. */
function ProfileRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      data-slot="profile-row"
      className="flex min-h-12 items-center gap-6 border-b border-line px-6 py-3 last:border-b-0"
    >
      <span className="w-[220px] shrink-0 text-[13px] leading-4 text-muted">
        {label}
      </span>
      {children}
    </div>
  );
}

function ProfileValue({ children }: { children: ReactNode }) {
  return (
    <span className="text-[14px] leading-[18px] font-semibold text-ink">
      {children}
    </span>
  );
}

/**
 * Settings profile card: read-only rows with an inline edit form for
 * name/email. Mock save — the page wires persistence and toast.
 */
export function ProfileCard({
  profile,
  onSave,
}: {
  profile: ProfileData;
  onSave: (next: { fullName: string; email: string }) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(profile);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: saved.email,
    },
  });

  const handleSave = form.handleSubmit((values) => {
    const fullName = `${values.firstName} ${values.lastName}`.trim();
    setSaved({ ...saved, fullName, email: values.email });
    onSave({ fullName, email: values.email });
    setEditing(false);
  });

  const handleCancel = () => {
    const [firstName, ...rest] = saved.fullName.split(" ");
    const lastName = rest.join(" ");
    form.reset({ firstName, lastName, email: saved.email });
    setEditing(false);
  };

  const openEdit = () => {
    const [firstName, ...rest] = saved.fullName.split(" ");
    const lastName = rest.join(" ");
    form.reset({ firstName, lastName, email: saved.email });
    setEditing(true);
  };

  return (
    <DetailSection
      title="Profile"
      action={
        editing ? (
          <DetailSection.Action>
            <Button type="button" variant="outline" size="xsm" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" size="xsm" form="profile-card-form">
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
      {/* Static initials avatar — no photo upload */}
      <div className="flex items-center gap-4 border-b border-line px-6 py-4">
        <div
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-full bg-accent-soft text-[16px] leading-tight font-semibold text-accent"
        >
          {initialsOf(saved.fullName)}
        </div>
      </div>

      {editing ? (
        <Form {...form}>
          <form id="profile-card-form" onSubmit={handleSave} noValidate>
            <FormItem className="flex min-h-12 items-start gap-6 border-b border-line px-6 py-3">
              <FormLabel className="w-[220px] shrink-0 pt-2.5 text-[13px] leading-4 font-normal text-muted">
                Full name
              </FormLabel>
              <div className="min-w-0 flex-1 flex gap-3">
                <FormControl className="flex-1">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <Input type="text" placeholder="First name" {...field} />
                    )}
                  />
                </FormControl>
                <FormControl className="flex-1">
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <Input type="text" placeholder="Last name" {...field} />
                    )}
                  />
                </FormControl>
              </div>
              <FormMessage name="firstName" />
              <FormMessage name="lastName" />
            </FormItem>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="flex min-h-12 items-start gap-6 border-b border-line px-6 py-3">
                  <FormLabel className="w-[220px] shrink-0 pt-2.5 text-[13px] leading-4 font-normal text-muted">
                    Email
                  </FormLabel>
                  <div className="min-w-0 flex-1">
                    <FormControl>
                      <Input type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />
            <ProfileRow label="Role">
              <ProfileValue>{saved.role}</ProfileValue>
            </ProfileRow>
          </form>
        </Form>
      ) : (
        <div>
          <ProfileRow label="Full name">
            <ProfileValue>{saved.fullName}</ProfileValue>
          </ProfileRow>
          <ProfileRow label="Email">
            <div className="flex items-center gap-2">
              <ProfileValue>{saved.email}</ProfileValue>
              <Badge>Verified</Badge>
            </div>
          </ProfileRow>
          <ProfileRow label="Role">
            <ProfileValue>{saved.role}</ProfileValue>
          </ProfileRow>
        </div>
      )}
    </DetailSection>
  );
}
