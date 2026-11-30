"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { orgsApi } from "@/api/orgs";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FilterBar, SearchInput, FilterSelect, FilterSwitch } from "@/components/ui/filter-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { useAuth } from "@/providers/use-auth";
import {
  Plus,
  Loader2,
  MoreVertical,
  Download,
  Upload,
  Ellipsis,
  Settings,
  Archive,
  ArchiveRestore,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ArchiveOrgConfirmDialog } from "@/components/dialogs/archive-org-confirm-dialog";

const TABS = [
  { id: "organizations", label: "All organizations" },
  { id: "employees", label: "Employees" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function OrganizationsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const rawTab = searchParams.get("tab");
  const tab: TabId = rawTab === "employees" ? "employees" : "organizations";

  const consultancyId = user?.scope_id ?? "";
  const [showArchived, setShowArchived] = useState(false);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const [archiveDialogOrg, setArchiveDialogOrg] = useState<{
    id: string;
    name: string;
    isArchiving: boolean;
  } | null>(null);

  const canArchive = hasPermission("org:archive");

  // Filter states
  const [orgSearchQuery, setOrgSearchQuery] = useState("");
  const [employeeSearchQuery, setEmployeeSearchQuery] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [orgFilter, setOrgFilter] = useState("");
  const [designationFilter, setDesignationFilter] = useState("");

  const { data: response, isLoading } = useQuery({
    queryKey: ["orgs", consultancyId, showArchived],
    queryFn: () =>
      orgsApi
        .listOrgs(consultancyId, { include_archived: showArchived })
        .then((r) => r.data),
    enabled: !!consultancyId,
  });

  const orgs = response?.data ?? [];
  const total = response?.total;
  const showCounts = !isLoading && total !== undefined;

  const handleTabChange = (value: string) => {
    setSearchParams(value === "employees" ? { tab: "employees" } : {});
  };

  const isOrganizationsTab = tab === "organizations";
  const filtersBarKey = isOrganizationsTab ? "organizations" : "employees";

  const archiveOrgMutation = useMutation({
    mutationFn: (orgId: string) =>
      orgsApi.archiveOrg(consultancyId, orgId).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orgs"] });
      toast.success("Organization archived");
    },
    onError: (error) => {
      toast.error(
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to archive organization",
      );
    },
  });

  const unarchiveOrgMutation = useMutation({
    mutationFn: (orgId: string) =>
      orgsApi.unarchiveOrg(consultancyId, orgId).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orgs"] });
      toast.success("Organization unarchived");
    },
    onError: (error) => {
      toast.error(
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to unarchive organization",
      );
    },
  });

  const handleArchiveConfirm = async () => {
    if (!archiveDialogOrg) return;
    try {
      if (archiveDialogOrg.isArchiving) {
        await archiveOrgMutation.mutateAsync(archiveDialogOrg.id);
      } else {
        await unarchiveOrgMutation.mutateAsync(archiveDialogOrg.id);
      }
      setArchiveDialogOpen(false);
      setArchiveDialogOrg(null);
    } catch {
      // Error is handled by mutation onError
    }
  };

  const handleArchiveClick = (org: {
    _id: string;
    company_name: string;
    is_archived?: boolean;
  }) => {
    setArchiveDialogOrg({
      id: org._id,
      name: org.company_name,
      isArchiving: !org.is_archived,
    });
    setArchiveDialogOpen(true);
  };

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
      <FilterBar
        key={filtersBarKey}
        className="mt-6"
        aria-label={isOrganizationsTab ? "Organization filters" : "Employee filters"}
        left={
          isOrganizationsTab ? (
            <>
              <SearchInput
                placeholder="Search companies…"
                value={orgSearchQuery}
                onChange={setOrgSearchQuery}
                width="w-[280px]"
              />
              <FilterSelect
                options={[
                  { value: "", label: "All states" },
                  { value: "CA", label: "California" },
                  { value: "NY", label: "New York" },
                  { value: "TX", label: "Texas" },
                  { value: "FL", label: "Florida" },
                ]}
                value={stateFilter}
                onValueChange={setStateFilter}
                placeholder="State"
                width="w-[170px]"
              />
              <FilterSelect
                options={[
                  { value: "", label: "All" },
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ]}
                value={statusFilter}
                onValueChange={setStatusFilter}
                placeholder="Active"
                width="w-[150px]"
                hasDot
              />
            </>
          ) : (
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
          )
        }
        right={
          isOrganizationsTab ? (
            <FilterSwitch
              label="Show archived"
              checked={showArchived}
              onCheckedChange={setShowArchived}
            />
          ) : null
        }
      />

      {tab === "organizations" && (
        <div className="mx-4 mt-6 md:mx-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted" />
            </div>
          ) : orgs.length === 0 ? (
            <EmptyState
              variant="no-data"
              title="No organizations yet"
              subTitle="Get started by creating your first organization."
              actions={
                <Link to="/organizations/new">
                  <Button className="h-10 gap-2 rounded-md bg-accent px-4.5 font-body text-[13px] font-semibold text-surface hover:bg-accent/90">
                    <Plus className="size-3.25" />
                    Create organization
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <Table data-testid="orgs-table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Company Name</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orgs.map((org) => (
                    <TableRow
                      key={org._id}
                      className={cn(
                        "cursor-pointer",
                        org.is_archived && "opacity-50",
                      )}
                      onClick={() => navigate(`/organizations/${org._id}`)}
                    >
                      <TableCell className="font-medium">
                        <Link
                          to={`/organizations/${org._id}`}
                          className={cn(
                            "text-foreground hover:underline",
                            org.is_archived && "line-through",
                          )}
                        >
                          {org.company_name}
                        </Link>
                      </TableCell>
                      <TableCell>{org.state}</TableCell>
                      <TableCell>
                        {org.is_archived ? (
                          <Badge variant="secondary" shape="tag">
                            <Archive className="mr-1.5 size-3" />
                            Archived
                          </Badge>
                        ) : org.status === "active" ? (
                          <Badge dot shape="tag">
                            Active
                          </Badge>
                        ) : (
                          <Badge dot shape="tag" variant="destructive">
                            Inactive
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-8"
                            >
                              <MoreVertical className="size-4" />
                              <span className="sr-only">Open actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Plus />
                              <Link
                                to={`/organizations/${org._id}/employees/new`}
                              >
                                Add Employee
                              </Link>
                            </DropdownMenuItem>
                            {canArchive && !org.is_archived && (
                              <DropdownMenuItem
                                onClick={() => handleArchiveClick(org)}
                              >
                                <Archive className="h-4 w-4" />
                                Archive
                              </DropdownMenuItem>
                            )}
                            {canArchive && org.is_archived && (
                              <DropdownMenuItem
                                onClick={() => {
                                  unarchiveOrgMutation.mutate(org._id);
                                }}
                              >
                                <ArchiveRestore className="h-4 w-4" />
                                Unarchive
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem asChild>
                              <Settings />
                              <Link
                                to={`/organizations/${org._id}?tab=settings`}
                              >
                                Settings
                              </Link>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      )}

      {tab === "employees" && (
        <div className="mx-4 mt-6 md:mx-6">
          <EmptyState
            variant="empty"
            title="No employees yet"
            subTitle="Add employees to start managing payroll."
            actions={
              <Button className="h-10 gap-2 rounded-md bg-accent px-[18px] font-body text-[13px] font-semibold text-surface hover:bg-accent/90">
                <Plus className="size-[13px]" />
                Add employee
              </Button>
            }
          />
        </div>
      )}

      <ArchiveOrgConfirmDialog
        open={archiveDialogOpen}
        orgName={archiveDialogOrg?.name ?? ""}
        isArchiving={archiveDialogOrg?.isArchiving ?? true}
        onConfirm={handleArchiveConfirm}
        onCancel={() => {
          setArchiveDialogOpen(false);
          setArchiveDialogOrg(null);
        }}
      />
    </div>
  );
}
