import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { DatePickerSegmented } from "@/components/ui/date-picker";
import { FormPanel } from "@/components/ui/form-panel";
import { SearchableDropdown } from "@/components/ui/dropdown/searchable-dropdown";
import { loadStepDraft, saveStepDraft } from "@/lib/employee-new-draft";
import { orgsApi } from "@/api/orgs";
import { useAuth } from "@/providers/use-auth";
import { STEPS, usePersistStep, panelHeaderProps } from "./new-shared";

export type CoreValues = {
  org_id: string;
  employee_name: string;
  join_date: string;
};

export const CORE_DEFAULTS: CoreValues = {
  org_id: "",
  employee_name: "",
  join_date: "",
};

const stepIndex = STEPS.findIndex((s) => s.key === "Core");

export function CorePanel() {
  const { user } = useAuth();
  const consultancyId = user?.scope_id ?? "";
  const [searchParams] = useSearchParams();
  const orgId = searchParams.get("org_id");

  const form = useForm<CoreValues>({
    defaultValues: loadStepDraft(STEPS[stepIndex].key, CORE_DEFAULTS),
  });
  usePersistStep(STEPS[stepIndex].key, form);

  // ?org_id= locks the organization — one lookup for the trigger label.
  const { data: lockedOrg } = useQuery({
    queryKey: ["org", consultancyId, orgId],
    queryFn: () => orgsApi.getOrg(consultancyId, orgId!).then((r) => r.data),
    enabled: !!orgId && !!consultancyId,
  });

  // Unlocked — paginated, server-searched org list, same wiring as the
  // org switcher in src/pages/organizations/detail/index.tsx.
  const [search, setSearch] = useState("");
  const {
    data: orgPages,
    isFetching,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["orgs", "employee-new", consultancyId, search],
    queryFn: ({ pageParam }) =>
      orgsApi
        .listOrgs(consultancyId, {
          page: pageParam,
          limit: 20,
          search: search || undefined,
        })
        .then((r) => r.data),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.totalPages ? last.page + 1 : undefined,
    enabled: !orgId && !!consultancyId,
  });
  const orgOptions =
    orgPages?.pages
      .flatMap((page) => page.data)
      .map((orgItem) => ({
        value: orgItem._id,
        label: orgItem.company_name,
      })) ?? [];

  // Seed the pinned org once — into the form (so later watches keep it) and
  // the draft — only when the param exists and differs from what is stored.
  const orgIdValue = form.watch("org_id");
  useEffect(() => {
    if (!orgId || orgIdValue === orgId) return;
    form.setValue("org_id", orgId);
    saveStepDraft("Core", { org_id: orgId });
  }, [orgId, orgIdValue, form]);

  return (
    <FormPanel {...panelHeaderProps(STEPS[stepIndex], stepIndex)}>
      <Form {...form}>
        <FormPanel.Section title="IDENTIFICATION">
          <FormField
            control={form.control}
            name="org_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Organization</FormLabel>
                <FormControl>
                  {orgId ? (
                    // The dropdown caches its label from defaultOption at
                    // mount, so render only once the lookup has resolved.
                    lockedOrg ? (
                      <SearchableDropdown
                        options={[]}
                        value={orgId}
                        defaultOption={{
                          value: orgId,
                          label: lockedOrg.company_name,
                        }}
                        disabled
                        placeholder="Organization"
                      />
                    ) : null
                  ) : (
                    <SearchableDropdown
                      options={orgOptions}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder="Select organization"
                      searchPlaceholder="Search organizations…"
                      loading={isFetching}
                      hasMore={hasNextPage}
                      onLoadMore={fetchNextPage}
                      onSearchChange={setSearch}
                    />
                  )}
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="employee_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Employee name <span className="text-copper">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Ravi Kumar" {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="join_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Joining date <span className="text-copper">*</span>
                </FormLabel>
                <FormControl>
                  <DatePickerSegmented
                    label="Joining date"
                    className="w-full"
                    value={field.value}
                    // A cleared date emits null; drafts only hold "".
                    onValueChange={(value) => field.onChange(value ?? "")}
                    align="start"
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </FormPanel.Section>
      </Form>
    </FormPanel>
  );
}
