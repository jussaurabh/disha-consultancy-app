"use client";

import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useAuth } from "@/providers/use-auth";
import { readDraft } from "@/lib/employee-new-draft";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { SearchableDropdown } from "@/components/ui/dropdown/searchable-dropdown";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft } from "@/lib/employee-new-draft";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";
import { departmentsApi } from "@/api/departments";
import { designationsApi } from "@/api/designations";

export type EmploymentValues = {
  salary_base: string;
  pay_scale_on: string;
  unit_site: string;
  location: string;
  department_id: string;
  designation_id: string;
};

export const EMPLOYMENT_DEFAULTS: EmploymentValues = {
  salary_base: "",
  pay_scale_on: "",
  unit_site: "",
  location: "",
  department_id: "",
  designation_id: "",
};

const stepIndex = STEPS.findIndex((s) => s.key === "Employment");

const SALARY_BASE_OPTIONS = [
  { value: "Salary", label: "Salary" },
  { value: "Per Day", label: "Per Day" },
] as const;

const PAY_SCALE_ON_OPTIONS = [
  { value: "Monthly", label: "Monthly" },
  { value: "Daily", label: "Daily" },
  { value: "Hourly", label: "Hourly" },
  { value: "Basic", label: "Basic" },
  { value: "Gross", label: "Gross" },
  { value: "CTC", label: "CTC" },
] as const;

export function EmploymentPanel() {
  const { user } = useAuth();
  const consultancyId = user?.scope_id ?? "";

  const form = useForm<EmploymentValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, EMPLOYMENT_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  const orgId = readDraft().org_id ?? "";
  const hasOrg = !!orgId;

  // Debounced search state — mirrors org switcher pattern (src/pages/organizations/detail/index.tsx:75-96)
  const [deptSearch, setDeptSearch] = useState("");
  const [desigSearch, setDesigSearch] = useState("");

  // Departments infinite query
  const {
    data: departmentsData,
    isFetching: departmentsFetching,
    hasNextPage: departmentsHasNext,
    fetchNextPage: fetchNextDepartments,
  } = useInfiniteQuery({
    queryKey: ["departments", orgId, consultancyId, deptSearch],
    queryFn: ({ pageParam }) =>
      departmentsApi
        .list({ org_id: orgId, consultancy_id: consultancyId, page: pageParam, limit: 20, search: deptSearch || undefined })
        .then((r) => r.data),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.totalPages ? last.page + 1 : undefined,
    enabled: hasOrg && !!consultancyId,
  });

  // Designations infinite query
  const {
    data: designationsData,
    isFetching: designationsFetching,
    hasNextPage: designationsHasNext,
    fetchNextPage: fetchNextDesignations,
  } = useInfiniteQuery({
    queryKey: ["designations", orgId, consultancyId, desigSearch],
    queryFn: ({ pageParam }) =>
      designationsApi
        .list({ org_id: orgId, consultancy_id: consultancyId, page: pageParam, limit: 20, search: desigSearch || undefined })
        .then((r) => r.data),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.totalPages ? last.page + 1 : undefined,
    enabled: hasOrg && !!consultancyId,
  });

  const departmentOptions =
    departmentsData?.pages
      .flatMap((page) => page.data)
      .map((d) => ({
        value: d._id,
        label: d.name,
      })) ?? [];

  const designationOptions =
    designationsData?.pages
      .flatMap((page) => page.data)
      .map((d) => ({
        value: d._id,
        label: d.name,
      })) ?? [];

  return (
    <FormPanel {...panelHeaderProps(STEPS[stepIndex], stepIndex)}>
      <Form {...form}>
        <FormPanel.Section title="EMPLOYMENT DETAILS">
          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="salary_base"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Salary basis</FormLabel>
                  <FormControl>
                    <SearchableDropdown
                      options={SALARY_BASE_OPTIONS}
                      placeholder="Select salary basis"
                      onValueChange={field.onChange}
                      defaultOption={field.value ? SALARY_BASE_OPTIONS.find((o) => o.value === field.value) : undefined}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pay_scale_on"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pay scale on</FormLabel>
                  <FormControl>
                    <SearchableDropdown
                      options={PAY_SCALE_ON_OPTIONS}
                      placeholder="Select pay scale"
                      onValueChange={field.onChange}
                      defaultOption={field.value ? PAY_SCALE_ON_OPTIONS.find((o) => o.value === field.value) : undefined}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <FormPanel.Separator />

          <div className="grid gap-5 md:grid-cols-2">
            <FormField
              control={form.control}
              name="unit_site"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Unit / Site</FormLabel>
                  <FormControl>
                    <Input placeholder="Unit or site name" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="Location" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <FormPanel.Separator />

          <FormField
            control={form.control}
            name="department_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Department</FormLabel>
                <FormControl>
                  <SearchableDropdown
                    options={departmentOptions}
                    placeholder="Select department"
                    disabled={!hasOrg}
                    loading={departmentsFetching}
                    hasMore={departmentsHasNext}
                    onLoadMore={fetchNextDepartments}
                    onSearchChange={setDeptSearch}
                    onValueChange={field.onChange}
                    defaultOption={field.value ? departmentOptions.find((o) => o.value === field.value) : undefined}
                  />
                </FormControl>
                {!hasOrg && (
                  <FormDescription>
                    Select an organization in Core details first
                  </FormDescription>
                )}
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="designation_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Designation</FormLabel>
                <FormControl>
                  <SearchableDropdown
                    options={designationOptions}
                    placeholder="Select designation"
                    disabled={!hasOrg}
                    loading={designationsFetching}
                    hasMore={designationsHasNext}
                    onLoadMore={fetchNextDesignations}
                    onSearchChange={setDesigSearch}
                    onValueChange={field.onChange}
                    defaultOption={field.value ? designationOptions.find((o) => o.value === field.value) : undefined}
                  />
                </FormControl>
                {!hasOrg && (
                  <FormDescription>
                    Select an organization in Core details first
                  </FormDescription>
                )}
              </FormItem>
            )}
          />
        </FormPanel.Section>
      </Form>
    </FormPanel>
  );
}