"use client";

import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { orgsApi } from "@/api/orgs";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/providers/use-auth";
import {
  Plus,
  Download,
  Upload,
  Ellipsis,
} from "lucide-react";
import { OrganizationsList } from "./tabs/OrganizationsList";
import { EmployeesList } from "./tabs/EmployeesList";

const TABS = [
  { id: "organizations", label: "All organizations" },
  { id: "employees", label: "Employees" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function OrganizationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, hasPermission } = useAuth();
  const rawTab = searchParams.get("tab");
  const tab: TabId = rawTab === "employees" ? "employees" : "organizations";

  const consultancyId = user?.scope_id ?? "";
  const canArchive = hasPermission("org:archive");

  const { data: response, isLoading } = useQuery({
    queryKey: ["orgs", consultancyId, false],
    queryFn: () =>
      orgsApi
        .listOrgs(consultancyId, { include_archived: false })
        .then((r) => r.data),
    enabled: !!consultancyId,
  });

  const total = response?.total;
  const showCounts = !isLoading && total !== undefined;

  const handleTabChange = (value: string) => {
    setSearchParams(value === "employees" ? { tab: "employees" } : {});
  };

  const isOrganizationsTab = tab === "organizations";

  const uiVariationProps = isOrganizationsTab
    ? {
        variant: "index" as const,
        eyebrow: showCounts ? `Client companies · ${total} total` : undefined,
        title: "Organizations",
        actions: (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="h-10 rounded-md px-4 font-body text-[13px] font-semibold"
                >
                  <Ellipsis className="size-3.75 text-muted" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Organizations
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Link to="/organizations/new">
              <Button className="h-10 gap-2 rounded-md bg-accent px-[18px] font-body text-[13px] font-semibold text-surface hover:bg-accent/90">
                <Plus className="size-[13px]" />
                Create organization
              </Button>
            </Link>
          </>
        ),
      }
    : {
        variant: "index" as const,
        eyebrow: "People",
        title: "Employees",
        actions: (
          <>
            <Button
              variant="outline"
              className="h-10 rounded-md px-4 font-body text-[13px] font-semibold"
            >
              Import CSV
            </Button>
            <Button className="h-10 gap-2 rounded-md bg-accent px-[18px] font-body text-[13px] font-semibold text-surface hover:bg-accent/90">
              <Plus className="size-[13px]" />
              Add employee
            </Button>
          </>
        ),
      };

  return (
    <div className="pb-4 md:pb-6">
      {/* Section tabs */}
      <Tabs
        value={tab}
        onValueChange={handleTabChange}
        className="bg-surface md:px-6"
      >
        <TabsList variant="line">
          {TABS.map((t) => (
            <TabsTrigger
              key={t.id}
              value={t.id}
              count={t.id === "organizations" && showCounts ? total : undefined}
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <PageHeader {...uiVariationProps} />

      {tab === "organizations" && (
        <OrganizationsList consultancyId={consultancyId} canArchive={canArchive} />
      )}

      {tab === "employees" && (
        <EmployeesList consultancyId={consultancyId} />
      )}

      {/* Archive dialog is now handled within OrganizationsList component */}
    </div>
  );
}