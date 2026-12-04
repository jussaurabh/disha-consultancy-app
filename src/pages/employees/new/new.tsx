import { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useBlocker } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { ComponentType } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SecondaryHeader } from "@/components/ui/secondary-header";
import { PageHeader } from "@/components/ui/page-header";
import { Stepper } from "@/components/ui/stepper";
import { InfoNote } from "@/components/ui/info-note";
import { StickyActionBar } from "@/components/ui/sticky-action-bar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SearchableDropdown } from "@/components/ui/dropdown/searchable-dropdown";
import { orgsApi } from "@/api/orgs";

import { STEPS, type StepKey } from "./new-shared";
import { CorePanel, CORE_DEFAULTS } from "./core-panel";
import { PersonalPanel, PERSONAL_DEFAULTS } from "./personal-panel";
import { GovIdsPanel, GOVIDS_DEFAULTS } from "./gov-ids-panel";
import {
  EmploymentBankingPanel,
  EMPLOYMENT_BANKING_DEFAULTS,
} from "./employment-banking-panel";
import {
  BenefitsSchemesPanel,
  BENEFITS_SCHEMES_DEFAULTS,
} from "./benefits-schemes-panel";
import { LeaveBonusPanel, LEAVE_DEFAULTS } from "./leave-bonus-panel";
import {
  readDraft,
  clearDraft,
  isDraftDirty,
  saveStepDraft,
  type DraftValue,
} from "@/lib/employee-new-draft";
import { buildSubmitPayload } from "@/lib/employee-submit";
import { employeesApi } from "@/api/employees";
import { useAuth } from "@/providers/use-auth";
import { useAlert } from "@/components/ui/alert/use-alert";
import { Label } from "@/components/ui/label";

const PANEL_COMPONENTS: Record<StepKey, ComponentType> = {
  Core: CorePanel,
  Personal: PersonalPanel,
  GovIds: GovIdsPanel,
  EmploymentBanking: EmploymentBankingPanel,
  BenefitsSchemes: BenefitsSchemesPanel,
  Leave: LeaveBonusPanel,
};

const DEFAULTS_BY_STEP: Record<StepKey, Record<string, DraftValue>> = {
  Core: CORE_DEFAULTS,
  Personal: PERSONAL_DEFAULTS,
  GovIds: GOVIDS_DEFAULTS,
  EmploymentBanking: EMPLOYMENT_BANKING_DEFAULTS,
  BenefitsSchemes: BENEFITS_SCHEMES_DEFAULTS,
  Leave: LEAVE_DEFAULTS,
};

export default function NewEmployeePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const alert = useAlert();
  const params = useParams<{ org_id: string }>();
  const draftOrgId = readDraft().org_id;
  const orgId = params.org_id ?? (typeof draftOrgId === "string" ? draftOrgId : "");
  const [current, setCurrent] = useState(0);
  const [stepErrors, setStepErrors] = useState<Record<StepKey, boolean>>({
    Core: false,
    Personal: false,
    GovIds: false,
    EmploymentBanking: false,
    BenefitsSchemes: false,
    Leave: false,
  });
  const [orgSwitchTarget, setOrgSwitchTarget] = useState<string | null>(null);
  const [showOrgSwitchDialog, setShowOrgSwitchDialog] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const consultancyId = user?.scope_id ?? "";
  const step = STEPS[current];

  // Save org_id from URL params to draft so uploads and other steps can use it
  useEffect(() => {
    if (params.org_id) {
      saveStepDraft("Core", { org_id: params.org_id });
    }
  }, [params.org_id]);
  const isLast = current === STEPS.length - 1;
  const filledSegments = Math.min(current + 1, STEPS.length - 1);

  const blocker = useBlocker(() => isDraftDirty(DEFAULTS_BY_STEP));

  // Orgs for the dropdown
  const [orgSearch, setOrgSearch] = useState("");
  const {
    data: orgPages,
    isFetching: orgsFetching,
    hasNextPage: orgsHasNext,
    fetchNextPage: fetchNextOrgs,
  } = useInfiniteQuery({
    queryKey: ["orgs", "employee-new", consultancyId, orgSearch],
    queryFn: ({ pageParam }) =>
      orgsApi
        .listOrgs(consultancyId, {
          page: pageParam,
          limit: 20,
          search: orgSearch || undefined,
        })
        .then((r) => r.data),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.totalPages ? last.page + 1 : undefined,
    enabled: !!consultancyId,
  });

  const orgOptions =
    orgPages?.pages
      .flatMap((page) => page.data)
      .map((org) => ({
        value: org._id,
        label: org.company_name,
      })) ?? [];

  // Resolve current org label for the trigger
  const [currentOrgLabel, setCurrentOrgLabel] = useState<string>(
    "Select organization",
  );
  useEffect(() => {
    if (!orgId) {
      setCurrentOrgLabel("Select organization");
      return;
    }
    const found = orgOptions.find((o) => o.value === orgId);
    if (found) {
      setCurrentOrgLabel(found.label);
    } else if (orgId) {
      // Org not in loaded pages yet — fetch single
      orgsApi
        .getOrg(consultancyId, orgId)
        .then((r) => setCurrentOrgLabel(r.data.company_name))
        .catch(() => setCurrentOrgLabel("Unknown organization"));
    }
  }, [orgId, orgOptions, consultancyId]);

  const handleOrgChange = useCallback(
    (newOrgId: string) => {
      if (newOrgId === orgId) return;

      if (isDraftDirty(DEFAULTS_BY_STEP)) {
        setOrgSwitchTarget(newOrgId);
        setShowOrgSwitchDialog(true);
      } else {
        navigate(`/organizations/${newOrgId}/employees/new`);
      }
    },
    [orgId, navigate],
  );

  const goToStep = (index: number) =>
    setCurrent(Math.max(0, Math.min(STEPS.length - 1, index)));
  const advance = () => goToStep(current + 1);

  const createEmployeeMutation = useMutation({
    mutationFn: ({
      orgId,
      payload,
      consultancyId,
      avatarFile,
    }: {
      orgId: string;
      payload: ReturnType<typeof buildSubmitPayload>;
      consultancyId: string;
      avatarFile?: File | null;
    }) =>
      employeesApi
        .createEmployee(orgId, payload, consultancyId, avatarFile ?? undefined)
        .then((r) => r.data),
    onSuccess: (created) => {
      clearDraft();
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
      queryClient.invalidateQueries({ queryKey: ["employees", orgId] });
      alert.success(`Employee ${created.employee_code} created`);
      navigate(`/organizations/${orgId}`);
    },
    onError: (error: unknown) => {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? "Failed to create employee";
      alert.error(message);
      setStepErrors({
        Core: true,
        Personal: true,
        GovIds: true,
        EmploymentBanking: true,
        BenefitsSchemes: true,
        Leave: true,
      });
    },
  });

  const handleCreate = () => {
    if (!orgId) {
      alert.error("Select an organization first");
      return;
    }
    try {
      const draft = readDraft();
      const payload = buildSubmitPayload(draft);
      createEmployeeMutation.mutate({
        orgId,
        payload,
        consultancyId: user?.scope_id ?? "",
        avatarFile,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Validation failed";
      alert.error(message);
    }
  };

  const handleAvatarFileChange = useCallback((file: File | null) => {
    setAvatarFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setAvatarPreviewUrl(url);
    } else {
      if (avatarPreviewUrl) {
        URL.revokeObjectURL(avatarPreviewUrl);
      }
      setAvatarPreviewUrl(null);
    }
  }, [avatarPreviewUrl]);

  const stepsWithErrorState = useMemo(
    () =>
      STEPS.map((s) => ({
        ...s,
        state: stepErrors[s.key] ? ("error" as const) : undefined,
      })),
    [stepErrors],
  );

  const Panel = PANEL_COMPONENTS[step.key];

  const corePanelProps = step.key === "Core" ? {
    onAvatarFileChange: handleAvatarFileChange,
    avatarPreviewUrl,
  } : {};

  return (
    <div className="flex min-h-full flex-col">
      <SecondaryHeader>
        <SecondaryHeader.Back />
        <SecondaryHeader.Breadcrumb
          segments={[
            { label: "Employees", url: "/organizations" },
            { label: "New employee" },
          ]}
        />
        <SecondaryHeader.Actions>
          <span className="rounded-full border border-line bg-ground px-2.5 py-[5px]">
            <SecondaryHeader.Pill text="DRAFT · NOT SAVED" />
          </span>
        </SecondaryHeader.Actions>
      </SecondaryHeader>

      <PageHeader
        variant="form"
        eyebrow="EMPLOYEES — NEW RECORD"
        title="Create employee"
        description="Onboard a new employee through core identification, personal & contact, government IDs, employment & banking, benefits & schemes, and leave & documents."
        actions={
          <Button variant="ghost" onClick={() => navigate("/organizations")}>
            Cancel
          </Button>
        }
      />

      <div className="grid flex-1 items-start gap-7 px-4 pt-6 pbe-24 md:grid-cols-[268px_1fr] md:px-6">
        <div>
          <Label className="mb-2">Select organization</Label>
          <SearchableDropdown
            options={orgOptions}
            value={orgId}
            defaultOption={
              orgId ? { value: orgId, label: currentOrgLabel } : undefined
            }
            placeholder="Select organization"
            searchPlaceholder="Search organizations…"
            loading={orgsFetching}
            hasMore={orgsHasNext}
            onLoadMore={fetchNextOrgs}
            onSearchChange={setOrgSearch}
            onValueChange={handleOrgChange}
            className="w-full mb-8"
          />

          <Stepper
            steps={stepsWithErrorState.map((s) => ({
              title: s.short,
              subtitle: s.subtitle,
              state: s.state,
            }))}
            current={current}
          />
          <InfoNote className="mt-3.5">
            Optional sections can be completed later from the employee page.
          </InfoNote>
        </div>

        {step.key === "Core" ? (
          <CorePanel {...corePanelProps} />
        ) : (
          <Panel />
        )}
      </div>

      <StickyActionBar>
        <StickyActionBar.Left>
          <span className="flex items-center gap-1.5">
            {STEPS.map((_, i) => (
              <span
                key={i}
                className={`h-1 w-5 rounded-[2px] ${
                  i < filledSegments ? "bg-accent" : "bg-line"
                }`}
              />
            ))}
          </span>
          <span className="text-[13px] font-semibold leading-4 text-ink">
            Step {current + 1} of {STEPS.length}
          </span>
          <span className="text-[13px] leading-4 text-muted">
            — {step.title}
          </span>
        </StickyActionBar.Left>
        <StickyActionBar.Right>
          <Button
            variant="outline"
            disabled={current === 0}
            onClick={() => goToStep(current - 1)}
          >
            <ArrowLeft />
            Back
          </Button>
          <Button
            onClick={isLast ? handleCreate : advance}
            loading={isLast && createEmployeeMutation.isPending}
          >
            {isLast
              ? "Create employee"
              : `Continue to ${STEPS[current + 1].short}`}
            <ArrowRight />
          </Button>
        </StickyActionBar.Right>
      </StickyActionBar>

      <Dialog
        open={blocker.state === "blocked"}
        onOpenChange={(open) => {
          if (!open) blocker.reset?.();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave without saving?</DialogTitle>
            <DialogDescription>All changes will be lost.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                clearDraft();
                blocker.proceed?.();
              }}
            >
              Cancel & leave
            </Button>
            <Button onClick={() => blocker.reset?.()}>Continue</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showOrgSwitchDialog}
        onOpenChange={(open) => {
          if (!open) setShowOrgSwitchDialog(false);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Switch organization?</DialogTitle>
            <DialogDescription>
              You have unsaved changes. Switching organizations will discard
              them.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                clearDraft();
                if (orgSwitchTarget) {
                  navigate(`/organizations/${orgSwitchTarget}/employees/new`);
                }
                setShowOrgSwitchDialog(false);
                setOrgSwitchTarget(null);
              }}
            >
              Cancel & leave
            </Button>
            <Button onClick={() => setShowOrgSwitchDialog(false)}>
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
