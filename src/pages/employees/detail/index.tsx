import { useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { employeesApi, type UpdateEmployeeBody } from "@/api/employees";
import { useAvatarUrl } from "@/hooks/useAvatarUrl";
import { orgsApi } from "@/api/orgs";
import { departmentsApi, type Department } from "@/api/departments";
import { designationsApi, type Designation } from "@/api/designations";
import { useAuth } from "@/providers/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SecondaryHeader } from "@/components/ui/secondary-header";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmployeeSection } from "./employee-section";
import { EMPLOYEE_SECTIONS } from "./sections";
import {
  FileUploader,
  type FileUploadItem,
} from "@/components/ui/file-uploader";
import { DetailSection } from "@/components/ui/detail-section";
import { SectionBandActions } from "@/pages/organizations/detail/detail-shared";

// Employee photo section component
function EmployeePhotoSection({
  employee,
  canEdit,
  uploads,
  onFilesAdded,
  onRemove,
  onRetry,
  orgId,
  employeeId,
  consultancyId,
}: {
  employee: {
    employee_photo: string | null;
    employee_name: string;
    _id: string;
  };
  canEdit: boolean;
  uploads: FileUploadItem[];
  onFilesAdded: (files: File[]) => void;
  onRemove: (item: FileUploadItem) => void;
  onRetry: (item: FileUploadItem) => void;
  orgId: string;
  employeeId: string;
  consultancyId: string;
}) {
  const { data: avatarUrlData } = useAvatarUrl({
    orgId,
    employeeId,
    consultancyId,
    employeePhoto: employee.employee_photo,
  });

  const displayUrl = avatarUrlData?.url ?? employee.employee_photo;

  return (
    <DetailSection
      title="Employee photo"
      description="Upload or update employee avatar"
      action={
        <SectionBandActions
          formId="employee-photo-section-form"
          isEditing={false}
          canEdit={canEdit}
          isPending={uploads.some((u) => u.status === "uploading")}
          onEditOpen={() => {}}
          onEditClose={() => {}}
          onReset={() => {}}
        />
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 rounded-full overflow-hidden bg-muted flex-shrink-0">
            {displayUrl ? (
              <img
                src={displayUrl}
                alt={employee.employee_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted">
                <span className="text-2xl font-medium">
                  {employee.employee_name?.charAt(0)?.toUpperCase() ?? "?"}
                </span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-ink">
              {employee.employee_photo ? "Current photo" : "No photo uploaded"}
            </p>
            <p className="text-sm text-muted">
              {employee.employee_photo
                ? "Upload a new photo to replace the current one"
                : "Upload an employee photo (PNG, JPG up to 5 MB)"}
            </p>
          </div>
        </div>

        <FileUploader
          uploads={uploads}
          onFilesAdded={onFilesAdded}
          onRemove={onRemove}
          onRetry={onRetry}
          multiple={false}
          accept="image/*"
          maxSize={5 * 1024 * 1024}
          zoneTitle={
            employee.employee_photo
              ? "Drop new photo here to replace"
              : "Drop employee photo here"
          }
          zoneHint="PNG, JPG up to 5 MB"
          disabled={!canEdit}
        />
      </div>
    </DetailSection>
  );
}

// All scalar fields + enriched refs for the detail view.
const EMPLOYEE_DETAIL_FIELDS = [
  "_id",
  "org_id",
  "employee_code",
  "employee_name",
  "join_date",
  "bank_id",
  "department_id",
  "designation_id",
  "local_address",
  "permanent_address",
  "mobile_number",
  "email",
  "payment_by",
  "ifsc_code",
  "account_number",
  "payee_name",
  "gender",
  "salary_base",
  "pay_scale_on",
  "unit_site",
  "location",
  "marital_status",
  "birth_date",
  "pan_number",
  "aadhaar_number",
  "name_as_per_aadhaar",
  "leave_encashment",
  "bonus",
  "no_pension",
  "pf_deduction",
  "abry_rule",
  "voluntary_pf",
  "pf_number",
  "uan_number",
  "epf_difference_on",
  "pf_join_date",
  "esi_deduction",
  "esi_number",
  "esi_dispensary",
  "esi_join_date",
  "is_archived",
  "created_at",
  "department",
  "designation",
  "employee_photo",
].join(",");

export default function EmployeeDetailPage() {
  const { id: orgId, employee_id: employeeId } = useParams<{
    id: string;
    employee_id: string;
  }>();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const consultancyId = user?.scope_id ?? "";
  const canEdit = hasPermission("org_employee:update");

  // Tab + unsaved-changes state (same pattern as OrganizationDetailPage)
  const [tab, setTab] = useState(EMPLOYEE_SECTIONS[0].id);
  const [isEditing, setIsEditing] = useState(false);
  const [dirtySections, setDirtySections] = useState<Record<string, boolean>>(
    {},
  );
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] =
    useState(false);

  const handleDirtyChange = useCallback(
    (sectionId: string, isDirty: boolean) => {
      setDirtySections((prev) => ({ ...prev, [sectionId]: isDirty }));
    },
    [],
  );

  const hasUnsavedChanges = Object.values(dirtySections).some((dirty) => dirty);

  const handleTabChange = (value: string) => {
    if (hasUnsavedChanges && value !== tab) {
      setPendingTab(value);
      setShowUnsavedChangesDialog(true);
      return;
    }
    setTab(value);
  };

  const employeeKey = ["employee", consultancyId, orgId, employeeId];

  const {
    data: employee,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: employeeKey,
    queryFn: () =>
      employeesApi
        .getEmployee(orgId!, employeeId!, consultancyId, EMPLOYEE_DETAIL_FIELDS)
        .then((r) => r.data),
    enabled: !!orgId && !!employeeId && !!consultancyId,
  });

  // Org for the breadcrumb name (usually cached from the org detail page)
  const { data: org } = useQuery({
    queryKey: ["org", consultancyId, orgId],
    queryFn: () => orgsApi.getOrg(consultancyId, orgId!).then((r) => r.data),
    enabled: !!orgId && !!consultancyId,
  });

  // Departments / designations for the org — edit selects + read-only names
  const { data: departmentsResponse } = useQuery({
    queryKey: ["departments", orgId, consultancyId],
    queryFn: () =>
      departmentsApi
        .list({
          org_id: orgId!,
          consultancy_id: consultancyId,
          page: 1,
          limit: 100,
        })
        .then((r) => r.data),
    enabled: !!orgId && !!consultancyId,
  });
  const { data: designationsResponse } = useQuery({
    queryKey: ["designations", orgId, consultancyId],
    queryFn: () =>
      designationsApi
        .list({
          org_id: orgId!,
          consultancy_id: consultancyId,
          page: 1,
          limit: 100,
        })
        .then((r) => r.data),
    enabled: !!orgId && !!consultancyId,
  });

  const departments: Department[] = departmentsResponse?.data ?? [];
  const designations: Designation[] = designationsResponse?.data ?? [];

  const updateMutation = useMutation({
    mutationFn: (body: UpdateEmployeeBody) =>
      employeesApi
        .updateEmployee(orgId!, employeeId!, body, consultancyId)
        .then((r) => r.data),
    onSuccess: (updated) => {
      queryClient.setQueryData(employeeKey, updated);
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      toast.success("Employee updated");
    },
    onError: (mutationError) => {
      toast.error(
        (mutationError as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ?? "Failed to update employee",
      );
    },
  });

  // Avatar upload mutation
  const [avatarUploads, setAvatarUploads] = useState<FileUploadItem[]>([]);
  const updateAvatarMutation = useMutation({
    mutationFn: (file: File) =>
      employeesApi
        .updateEmployeeAvatar(orgId!, employeeId!, file, consultancyId, (e) => {
          if (e.total) {
            const progress = Math.round((e.loaded / e.total) * 100);
            setAvatarUploads((prev) =>
              prev.map((u) => (u.id === u.id ? { ...u, progress } : u)),
            );
          }
        })
        .then((r) => r.data),
    onSuccess: (updated) => {
      queryClient.setQueryData(employeeKey, updated);
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({
        queryKey: ["avatar-url", orgId, employeeId],
      });
      toast.success("Photo updated");
      setAvatarUploads([]);
    },
    onError: (mutationError) => {
      toast.error(
        (mutationError as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ?? "Failed to update photo",
      );
      setAvatarUploads((prev) =>
        prev.map((u) => ({
          ...u,
          status: "failed",
          error: (mutationError as Error).message ?? "Upload failed",
        })),
      );
    },
  });

  const handleAvatarFilesAdded = useCallback(
    (files: File[]) => {
      if (files.length > 0) {
        const file = files[0];
        // Validate client-side
        if (file.size > 5 * 1024 * 1024) {
          toast.error("File too large", {
            description: "Avatar file must be 5 MB or less.",
          });
          return;
        }
        if (!file.type.startsWith("image/")) {
          toast.error("Invalid file type", {
            description: "Avatar must be an image file.",
          });
          return;
        }

        const uploadId = crypto.randomUUID();
        const newUpload: FileUploadItem = {
          id: uploadId,
          file,
          status: "uploading",
          progress: 0,
        };
        setAvatarUploads([newUpload]);
        updateAvatarMutation.mutate(file);
      }
    },
    [updateAvatarMutation],
  );

  const handleAvatarRemove = useCallback((item: FileUploadItem) => {
    setAvatarUploads((prev) => prev.filter((u) => u.id !== item.id));
  }, []);

  const handleAvatarRetry = useCallback(
    (item: FileUploadItem) => {
      setAvatarUploads((prev) =>
        prev.map((u) =>
          u.id === item.id
            ? { ...u, status: "uploading", progress: 0, error: undefined }
            : u,
        ),
      );
      updateAvatarMutation.mutate(item.file);
    },
    [updateAvatarMutation],
  );

  const isNotFound =
    (error as { response?: { status?: number } })?.response?.status === 404;

  if (isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-[420px] w-full rounded-xl" />
      </div>
    );
  }

  if (isNotFound || (isError && !employee)) {
    const backTo = orgId ? `/organizations/${orgId}` : "/organizations";

    return (
      <div className="flex min-h-[calc(100dvh-4.5rem)] items-center justify-center px-4">
        <EmptyState
          variant="empty"
          title="Employee not found"
          subTitle="This employee may have been removed or you don't have access."
          actions={
            <Button>
              <Link to={backTo}>Back to organization</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!employee) return null;

  return (
    <div className="space-y-6">
      <SecondaryHeader className="py-5" data-testid="employee-context-strip">
        <SecondaryHeader.Breadcrumb
          segments={[
            { label: "Organizations", url: "/organizations" },
            {
              label: org?.company_name ?? "Organization",
              url: `/organizations/${orgId}?tab=employees`,
            },
          ]}
        />
        <SecondaryHeader.Divider />
        <span className="text-[13px] leading-4 font-semibold text-ink">
          {employee.employee_name}
        </span>
        <SecondaryHeader.Actions>
          {employee.is_archived && <Badge variant="secondary">Archived</Badge>}
        </SecondaryHeader.Actions>
      </SecondaryHeader>

      <Tabs
        value={tab}
        onValueChange={handleTabChange}
        className="bg-surface md:px-6 px-4"
      >
        <TabsList variant="line">
          {EMPLOYEE_SECTIONS.map((section) => (
            <TabsTrigger key={section.id} value={section.id}>
              {section.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="px-4 pt-8 pb-14 md:px-6">
        {EMPLOYEE_SECTIONS.map((section) =>
          section.id === tab ? (
            section.id === "photo" ? (
              <div key="photo">
                <EmployeePhotoSection
                  employee={employee}
                  canEdit={canEdit}
                  uploads={avatarUploads}
                  onFilesAdded={handleAvatarFilesAdded}
                  onRemove={handleAvatarRemove}
                  onRetry={handleAvatarRetry}
                  orgId={orgId!}
                  employeeId={employeeId!}
                  consultancyId={consultancyId}
                />
              </div>
            ) : (
              <EmployeeSection
                key={section.id}
                section={section}
                employee={employee}
                canEdit={canEdit}
                isEditing={isEditing}
                onEditOpen={() => setIsEditing(true)}
                onEditClose={() => {
                  setIsEditing(false);
                  setDirtySections((prev) => ({
                    ...prev,
                    [section.id]: false,
                  }));
                }}
                onDirtyChange={(dirty) => handleDirtyChange(section.id, dirty)}
                departments={departments}
                designations={designations}
                onSave={async (body) => {
                  await updateMutation.mutateAsync(body);
                }}
              />
            )
          ) : null,
        )}
      </div>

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
              You have unsaved changes. If you switch tabs, your changes will be
              lost.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => {
                setDirtySections({});
                setIsEditing(false);
                if (pendingTab) setTab(pendingTab);
                setPendingTab(null);
                setShowUnsavedChangesDialog(false);
              }}
            >
              Discard changes
            </Button>
            <Button onClick={() => setShowUnsavedChangesDialog(false)}>
              Continue editing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
