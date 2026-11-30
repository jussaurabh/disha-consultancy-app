"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { orgsApi } from "@/api/orgs";
import { Button } from "@/components/ui/button";
import { FilterBar, SearchInput, FilterSelect } from "@/components/ui/filter-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { useAuth } from "@/providers/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

interface EmployeesListProps {
  consultancyId: string;
}

export function EmployeesList({ consultancyId }: EmployeesListProps) {
  const navigate = useNavigate();
  useAuth();

  // Filter states
  const [employeeSearchQuery, setEmployeeSearchQuery] = useState("");
  const [orgFilter, setOrgFilter] = useState("");
  const [designationFilter, setDesignationFilter] = useState("");

  const { data: orgsResponse } = useQuery({
    queryKey: ["orgs", consultancyId, false],
    queryFn: () =>
      orgsApi.listOrgs(consultancyId, { include_archived: false }).then((r) => r.data),
    enabled: !!consultancyId,
  });

  const orgs = orgsResponse?.data ?? [];

  // TODO: Replace with actual employees query when API is ready
  // const { data: employeesResponse, isLoading } = useQuery({
  //   queryKey: ["employees", consultancyId, orgFilter, designationFilter, employeeSearchQuery],
  //   queryFn: () =>
  //     employeesApi
  //       .listEmployees(consultancyId, {
  //         org_id: orgFilter || undefined,
  //         designation: designationFilter || undefined,
  //         search: employeeSearchQuery || undefined,
  //       })
  //       .then((r) => r.data),
  //   enabled: !!consultancyId,
  // });

  const handleAddEmployee = () => {
    navigate("/organizations/new/employees/new");
  };

  return (
    <div className="mx-4 mt-6 md:mx-6">
      <FilterBar
        className="mt-6"
        aria-label="Employee filters"
        left={
          <>
            <SearchInput
              placeholder="Search employees…"
              value={employeeSearchQuery}
              onChange={setEmployeeSearchQuery}
              width="w-[280px]"
            />
            <FilterSelect
              options={[
                { value: "", label: "All organizations" },
                ...orgs.map((org) => ({
                  value: org._id,
                  label: org.company_name,
                })),
              ]}
              value={orgFilter}
              onValueChange={setOrgFilter}
              placeholder="All organizations"
              width="w-[250px]"
            />
            <FilterSelect
              options={[
                { value: "", label: "All designations" },
                { value: "engineer", label: "Software Engineer" },
                { value: "manager", label: "Manager" },
                { value: "designer", label: "Designer" },
              ]}
              value={designationFilter}
              onValueChange={setDesignationFilter}
              placeholder="Designation"
              width="w-[170px]"
            />
          </>
        }
      />

      <EmptyState
        variant="empty"
        title="No employees yet"
        subTitle="Add employees to start managing payroll."
        actions={
          <Button
            className="h-10 gap-2 rounded-md bg-accent px-[18px] font-body text-[13px] font-semibold text-surface hover:bg-accent/90"
            onClick={handleAddEmployee}
          >
            <Plus className="size-[13px]" />
            Add employee
          </Button>
        }
      />
    </div>
  );
}