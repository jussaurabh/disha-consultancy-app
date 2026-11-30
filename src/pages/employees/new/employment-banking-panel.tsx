"use client";

import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useAuth } from "@/providers/use-auth";
import { banksApi } from "@/api/banks";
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
import { RadioGroup, RadioOption } from "@/components/ui/radio-group";
import { SearchableDropdown } from "@/components/ui/dropdown/searchable-dropdown";
import { FormPanel } from "@/components/ui/form-panel";
import { loadStepDraft } from "@/lib/employee-new-draft";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";
import { departmentsApi } from "@/api/departments";
import { designationsApi } from "@/api/designations";

export type EmploymentBankingValues = {
  salary_base: string;
  pay_scale_on: string;
  unit_site: string;
  location: string;
  department_id: string;
  designation_id: string;
  payment_by: string;
  bank_id: string;
  ifsc_code: string;
  account_number: string;
  payee_name: string;
};

export const EMPLOYMENT_BANKING_DEFAULTS: EmploymentBankingValues = {
  salary_base: "",
  pay_scale_on: "",
  unit_site: "",
  location: "",
  department_id: "",
  designation_id: "",
  payment_by: "",
  bank_id: "",
  ifsc_code: "",
  account_number: "",
  payee_name: "",
};

const stepIndex = STEPS.findIndex((s) => s.key === "EmploymentBanking");

const SALARY_BASE_OPTIONS = [
  { value: "Salary", label: "Salary" },
  { value: "Per Day", label: "Per Day" },
];

const PAY_SCALE_ON_OPTIONS = [
  { value: "Monthly", label: "Monthly" },
  { value: "Daily", label: "Daily" },
  { value: "Hourly", label: "Hourly" },
  { value: "Basic", label: "Basic" },
  { value: "Gross", label: "Gross" },
  { value: "CTC", label: "CTC" },
];

const PAYMENT_OPTIONS = [
  { value: "Bank", label: "Bank" },
  { value: "Cash", label: "Cash" },
  { value: "Cheque", label: "Cheque" },
  { value: "NEFT/RTGS", label: "NEFT/RTGS" },
] as const;

export function EmploymentBankingPanel() {
  const { user } = useAuth();
  const consultancyId = user?.scope_id ?? "";
  const params = useParams<{ org_id: string }>();
  const orgId = params.org_id ?? "";

  const form = useForm<EmploymentBankingValues>({
    defaultValues: loadStepDraft(
      STEPS[stepIndex].key,
      EMPLOYMENT_BANKING_DEFAULTS,
    ),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  const hasOrg = !!orgId;

  // Reset department and designation when org changes
  useEffect(() => {
    form.setValue("department_id", "", { shouldValidate: true });
    form.setValue("designation_id", "", { shouldValidate: true });
  }, [orgId, form]);

  // Debounced search state — mirrors org switcher pattern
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
        .list({
          org_id: orgId,
          consultancy_id: consultancyId,
          page: pageParam,
          limit: 20,
          search: deptSearch || undefined,
        })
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
        .list({
          org_id: orgId,
          consultancy_id: consultancyId,
          page: pageParam,
          limit: 20,
          search: desigSearch || undefined,
        })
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

  // Banks
  const { data: banks, isLoading: banksLoading } = useQuery({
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
                      defaultOption={
                        field.value
                          ? SALARY_BASE_OPTIONS.find(
                              (o) => o.value === field.value,
                            )
                          : undefined
                      }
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
                      defaultOption={
                        field.value
                          ? PAY_SCALE_ON_OPTIONS.find(
                              (o) => o.value === field.value,
                            )
                          : undefined
                      }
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
                    defaultOption={
                      field.value
                        ? departmentOptions.find((o) => o.value === field.value)
                        : undefined
                    }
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
                    defaultOption={
                      field.value
                        ? designationOptions.find(
                            (o) => o.value === field.value,
                          )
                        : undefined
                    }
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

        <FormPanel.Separator />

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
                    disabled={banksLoading}
                    onValueChange={field.onChange}
                    defaultOption={
                      field.value
                        ? bankOptions.find((o) => o.value === field.value)
                        : undefined
                    }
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
                      <RadioOption
                        key={opt.value}
                        value={opt.value}
                        label={opt.label}
                      />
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
                  <Input placeholder="As per bank records" {...field} />
                </FormControl>
                <FormDescription>
                  Bank fields become required when payment mode is Bank, Cheque
                  or NEFT/RTGS (enforced at submit).
                </FormDescription>
              </FormItem>
            )}
          />
        </FormPanel.Section>
      </Form>
    </FormPanel>
  );
}
