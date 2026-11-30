import { useEffect, useState, useCallback } from "react";
import {
  Link,
  useParams,
  useSearchParams,
  useNavigate,
} from "react-router-dom";
import { useQuery, useMutation, useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { orgsApi } from "@/api/orgs";
import { usersApi } from "@/api/users";
import { useAuth } from "@/providers/use-auth";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { SecondaryHeader } from "@/components/ui/secondary-header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CompanyDetailsSection } from "./company-section";
import { ContactSection } from "./contact-section";
import { BankSection } from "./bank-section";
import { PayrollSection } from "./payroll-section";
import { PfSection } from "./pf-section";
import { EsiSection } from "./esi-section";
import { SettingsSection } from "./settings-section";
import OrgUsersSection from "./users-section";
import OrgDepartmentsSection from "./departments-section";
import OrgDesignationsSection from "./designations-section";
import { StatsRail } from "./detail-shared";
import { SECTIONS, type SectionId } from "./sections";
import { SearchableDropdown } from "@/components/ui/dropdown";

// --- Main page ---

export default function OrganizationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isEditing, setIsEditing] = useState(false);
  const [dirtySections, setDirtySections] = useState<Record<SectionId, boolean>>(
    {} as Record<SectionId, boolean>
  );
  const [pendingTab, setPendingTab] = useState<SectionId | null>(null);
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

  const canEdit = hasPermission("org:update");
  const canDelete = hasPermission("org:delete");
  const canArchive = hasPermission("org:archive");
  const canListUsers = hasPermission("org_user:list");
  const canListDepartments = hasPermission("department:list");
  const canListDesignations = hasPermission("designation:list");
  const consultancyId = user?.scope_id ?? "";

  const {
    data: org,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["org", consultancyId, id],
    queryFn: () => orgsApi.getOrg(consultancyId, id!).then((r) => r.data),
    enabled: !!id && !!consultancyId,
  });

  // Org switcher — paginated, server-searched org list for the header.
  const [switcherSearch, setSwitcherSearch] = useState("");
  const {
    data: switcherPages,
    isFetching: switcherFetching,
    hasNextPage: switcherHasNext,
    fetchNextPage: fetchNextOrgs,
  } = useInfiniteQuery({
    queryKey: ["orgs", "switcher", consultancyId, switcherSearch],
    queryFn: ({ pageParam }) =>
      orgsApi
        .listOrgs(consultancyId, {
          page: pageParam,
          limit: 20,
          include_archived: true,
          search: switcherSearch || undefined,
        })
        .then((r) => r.data),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.totalPages ? last.page + 1 : undefined,
    enabled: !!consultancyId,
  });
  const switcherOptions =
    switcherPages?.pages
      .flatMap((page) => page.data)
      .map((orgItem) => ({
        value: orgItem._id,
        label: orgItem.company_name,
      })) ?? [];

  const [usersData, setUsersData] = useState<any>(null);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState(null);

  useEffect(() => {
    if (org && canListUsers) {
      setUsersLoading(true);
      usersApi
        .listUsers({ page: 1, limit: 100, org_id: id! })
        .then((r) => {
          setUsersData(r.data);
          setUsersLoading(false);
          setUsersError(null);
        })
        .catch((err) => {
          setUsersLoading(false);
          setUsersError(err);
        });
    }
  }, [org, id, canListUsers]);

  const usersTotal = usersData?.total;

  const navigate = useNavigate();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => orgsApi.deleteOrg(consultancyId, id!).then((r) => r.data),
    onSuccess: () => {
      toast.success("Organization deleted");
      navigate("/organizations");
    },
    onError: (error) => {
      toast.error(
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to delete organization",
      );
    },
  });

  const archiveOrgMutation = useMutation({
    mutationFn: () =>
      orgsApi.archiveOrg(consultancyId, id!).then((r) => r.data),
    onSuccess: (updated) => {
      queryClient.setQueryData(["org", consultancyId, id], updated);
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
    mutationFn: () =>
      orgsApi.unarchiveOrg(consultancyId, id!).then((r) => r.data),
    onSuccess: (updated) => {
      queryClient.setQueryData(["org", consultancyId, id], updated);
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

  const isNotFound =
    (error as { response?: { status?: number } })?.response?.status === 404;

  const handleDirtyChange = useCallback((sectionId: SectionId, isDirty: boolean) => {
    setDirtySections((prev) => ({ ...prev, [sectionId]: isDirty }));
  }, []);

  const hasUnsavedChanges = Object.values(dirtySections).some((dirty) => dirty);

  const handleTabChange = (value: string) => {
    const newTab = value as SectionId;
    if (hasUnsavedChanges && newTab !== tab) {
      setPendingTab(newTab);
      setShowUnsavedChangesDialog(true);
      return;
    }
    setSearchParams(value === "company" ? {} : { tab: value });
  };

  const handleConfirmTabChange = () => {
    if (pendingTab) {
      setSearchParams(pendingTab === "company" ? {} : { tab: pendingTab });
      setPendingTab(null);
    }
    setShowUnsavedChangesDialog(false);
  };

  const handleCancelEditing = () => {
    // Reset all dirty forms
    setDirtySections({} as Record<SectionId, boolean>);
    if (pendingTab) {
      setSearchParams(pendingTab === "company" ? {} : { tab: pendingTab });
      setPendingTab(null);
    }
    setShowUnsavedChangesDialog(false);
  };

  const rawTab = searchParams.get("tab");
  const visibleSections = [
    ...SECTIONS.filter(
      (section) => section.id !== "settings" || canDelete || canArchive,
    ),
  ]
    .filter((section) => section.id !== "users" || canListUsers)
    .filter((section) => section.id !== "departments" || canListDepartments)
    .filter((section) => section.id !== "designations" || canListDesignations);
  const SECTION_IDS = visibleSections.map((section) => section.id);
  const tab = SECTION_IDS.includes(rawTab as SectionId)
    ? (rawTab as SectionId)
    : "company";

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-4 w-40" />

        <div className="flex items-start gap-4">
          <Skeleton className="size-12 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>

        <div className="flex gap-8">
          <div className="hidden w-[200px] shrink-0 flex-col gap-2 lg:flex">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-9 w-full rounded-md" />
            ))}
          </div>
          <Skeleton className="h-[420px] flex-1 rounded-xl" />
        </div>
      </div>
    );
  }

  if (isNotFound || (isError && !org)) {
    const backTo = "/organizations";

    return (
      <div className="flex min-h-[calc(100dvh-4.5rem)] items-center justify-center px-4">
        <EmptyState
          variant="empty"
          title="Organization not found"
          subTitle="This organization may have been removed or you don't have access."
          actions={
            <Button>
              <Link to={backTo}>Back to organizations</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!org) return null;

  return (
    <>
      <div className="space-y-6">
        {/* Context strip */}
        <SecondaryHeader className="py-5" data-testid="detail-context-strip">
          <SecondaryHeader.Breadcrumb
            segments={[{ label: "Organizations", url: "/organizations" }]}
          />
          <SecondaryHeader.Divider />
          <div className="w-64">
            <SearchableDropdown
              options={switcherOptions}
              value={id}
              defaultOption={{ value: org._id, label: org.company_name }}
              onValueChange={(nextId) => navigate(`/organizations/${nextId}`)}
              placeholder="Switch organization"
              searchPlaceholder="Search organizations…"
              loading={switcherFetching}
              hasMore={switcherHasNext}
              onLoadMore={() => fetchNextOrgs()}
              onSearchChange={setSwitcherSearch}
            />
          </div>
          <SecondaryHeader.Actions>
            <Button
              className="h-10 gap-2 rounded-md bg-accent px-[18px] font-body text-[13px] font-semibold text-surface hover:bg-accent/90"
              onClick={() => navigate(`/organizations/${id}/employees/new`)}
            >
              <Plus className="size-[13px]" />
              Add employee
            </Button>
          </SecondaryHeader.Actions>
        </SecondaryHeader>

        {/* Section tabs */}
        <Tabs
          value={tab}
          onValueChange={handleTabChange}
          className="bg-surface md:px-6 px-4"
        >
          <TabsList variant="line">
            {visibleSections.map((section) => (
              <TabsTrigger
                key={section.id}
                value={section.id}
                count={section.id === "users" ? usersTotal : undefined}
              >
                {section.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {tab === "company" && (
          <div className="flex items-start gap-8 px-4 pt-8 pb-14 md:px-6">
            <CompanyDetailsSection
              org={org}
              canEdit={canEdit}
              isEditing={isEditing}
              onEditOpen={() => setIsEditing(true)}
              onEditClose={() => setIsEditing(false)}
              onDirtyChange={(dirty) => handleDirtyChange("company", dirty)}
            />
            <StatsRail usersTotal={usersTotal} />
          </div>
        )}
        {tab === "contact" && (
          <div className="px-4 pt-8 pb-14 md:px-6">
            <ContactSection
              org={org}
              canEdit={canEdit}
              isEditing={isEditing}
              onEditOpen={() => setIsEditing(true)}
              onEditClose={() => setIsEditing(false)}
              onDirtyChange={(dirty) => handleDirtyChange("contact", dirty)}
            />
          </div>
        )}
        {tab === "bank" && (
          <div className="px-4 pt-8 pb-14 md:px-6">
            <BankSection
              org={org}
              canEdit={canEdit}
              isEditing={isEditing}
              onEditOpen={() => setIsEditing(true)}
              onEditClose={() => setIsEditing(false)}
              onDirtyChange={(dirty) => handleDirtyChange("bank", dirty)}
            />
          </div>
        )}
        {tab === "payroll" && (
          <div className="px-4 pt-8 pb-14 md:px-6">
            <PayrollSection
              org={org}
              canEdit={canEdit}
              isEditing={isEditing}
              onEditOpen={() => setIsEditing(true)}
              onEditClose={() => setIsEditing(false)}
              onDirtyChange={(dirty) => handleDirtyChange("payroll", dirty)}
            />
          </div>
        )}
        {tab === "pf" && (
          <div className="px-4 pt-8 pb-14 md:px-6">
            <PfSection
              org={org}
              canEdit={canEdit}
              isEditing={isEditing}
              onEditOpen={() => setIsEditing(true)}
              onEditClose={() => setIsEditing(false)}
              onDirtyChange={(dirty) => handleDirtyChange("pf", dirty)}
            />
          </div>
        )}
        {tab === "esi" && (
          <div className="px-4 pt-8 pb-14 md:px-6">
            <EsiSection
              org={org}
              canEdit={canEdit}
              isEditing={isEditing}
              onEditOpen={() => setIsEditing(true)}
              onEditClose={() => setIsEditing(false)}
              onDirtyChange={(dirty) => handleDirtyChange("esi", dirty)}
            />
          </div>
        )}
        {tab === "departments" && (
          <div className="px-4 pt-8 pb-14 md:px-6">
            <OrgDepartmentsSection orgId={org._id} />
          </div>
        )}
        {tab === "designations" && (
          <div className="px-4 pt-8 pb-14 md:px-6">
            <OrgDesignationsSection orgId={org._id} />
          </div>
        )}
        {tab === "settings" && (
          <div className="px-4 pt-8 pb-14 md:px-6">
            <SettingsSection
              org={org}
              canDelete={canDelete}
              canArchive={canArchive}
              isArchived={!!org.is_archived}
              onDelete={() => setDeleteOpen(true)}
              onArchive={() => archiveOrgMutation.mutate()}
              onUnarchive={() => unarchiveOrgMutation.mutate()}
            />
          </div>
        )}
        {tab === "users" && (
          <div className="px-4 pt-8 pb-14 md:px-6">
            <OrgUsersSection orgId={org._id} />
          </div>
        )}
      </div>

      <Dialog
        open={deleteOpen}
        onOpenChange={(open) => {
          if (!open) setDeleteOpen(false);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete organization</DialogTitle>
            <DialogDescription>
              Delete {org.company_name}? This permanently removes the
              organization and its users. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showUnsavedChangesDialog}
        onOpenChange={(open) => {
          if (!open) {
            setShowUnsavedChangesDialog(false);
            setPendingTab(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Unsaved changes</DialogTitle>
            <DialogDescription>
              You have unsaved changes. If you switch tabs, your changes will be lost.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={handleCancelEditing}>
              Cancel editing
            </Button>
            <Button onClick={handleConfirmTabChange}>
              Continue editing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}