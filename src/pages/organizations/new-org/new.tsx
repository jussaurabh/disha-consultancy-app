import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useBlocker } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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

import { STEPS, type StepKey } from "./new-shared";
import { CompanyPanel, COMPANY_DEFAULTS } from "./company-panel";
import { ContactPanel, CONTACT_DEFAULTS } from "./contact-panel";
import { BankPanel, BANK_DEFAULTS } from "./bank-panel";
import { PayrollPanel, PAYROLL_DEFAULTS } from "./payroll-panel";
import { PfPanel, PF_DEFAULTS } from "./pf-panel";
import { EsiPanel, ESI_DEFAULTS } from "./esi-panel";
import {
  readDraft,
  clearDraft,
  isDraftDirty,
  type DraftValue,
} from "@/lib/org-new-draft";
import { buildSubmitPayload } from "@/lib/org-submit";
import { orgsApi } from "@/api/orgs";
import { useAuth } from "@/providers/use-auth";
import { useAlert } from "@/components/ui/alert/use-alert";

const PANEL_COMPONENTS: Record<StepKey, ComponentType> = {
  Company: CompanyPanel,
  Contact: ContactPanel,
  Bank: BankPanel,
  Payroll: PayrollPanel,
  PF: PfPanel,
  ESI: EsiPanel,
};

const DEFAULTS_BY_STEP: Record<StepKey, Record<string, DraftValue>> = {
  Company: COMPANY_DEFAULTS,
  Contact: CONTACT_DEFAULTS,
  Bank: BANK_DEFAULTS,
  Payroll: PAYROLL_DEFAULTS,
  PF: PF_DEFAULTS,
  ESI: ESI_DEFAULTS,
};

export default function NewOrganizationPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const alert = useAlert();
  const [current, setCurrent] = useState(0);
  const [stepErrors, setStepErrors] = useState<Record<StepKey, boolean>>({
    Company: false,
    Contact: false,
    Bank: false,
    Payroll: false,
    PF: false,
    ESI: false,
  });
  const consultancyId = user?.scope_id ?? "";
  const step = STEPS[current];
  const isLast = current === STEPS.length - 1;
  const filledSegments = Math.min(current + 1, STEPS.length - 1);

  const blocker = useBlocker(() => isDraftDirty(DEFAULTS_BY_STEP));

  const goToStep = (index: number) =>
    setCurrent(Math.max(0, Math.min(STEPS.length - 1, index)));
  const advance = () => goToStep(current + 1);

  const createOrgMutation = useMutation({
    mutationFn: (body: ReturnType<typeof buildSubmitPayload>) =>
      orgsApi.createOrg(consultancyId, body).then((r) => r.data),
    onSuccess: () => {
      clearDraft();
      queryClient.invalidateQueries({ queryKey: ["orgs", consultancyId] });
      alert.success("Organization created successfully");
      navigate("/organizations");
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Failed to create organization";
      alert.error(message);
      // Determine which steps have errors based on the error message
      // For now, mark all steps as error - the user can navigate to fix
      setStepErrors({
        Company: true,
        Contact: true,
        Bank: true,
        Payroll: true,
        PF: true,
        ESI: true,
      });
    },
  });

  const handleCreate = () => {
    try {
      const draft = readDraft();
      const payload = buildSubmitPayload(draft);
      createOrgMutation.mutate(payload);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Validation failed";
      alert.error(message);
    }
  };

  const stepsWithErrorState = useMemo(
    () =>
      STEPS.map((s) => ({
        ...s,
        state: stepErrors[s.key] ? ("error" as const) : undefined,
      })),
    [stepErrors]
  );

  const Panel = PANEL_COMPONENTS[step.key];

  return (
    <div className="flex min-h-full flex-col">
      <SecondaryHeader>
        <SecondaryHeader.Back />
        <SecondaryHeader.Breadcrumb
          segments={[
            { label: "Organizations", url: "/organizations" },
            { label: "New organization" },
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
        eyebrow="CLIENT COMPANIES — NEW RECORD"
        title="Create organization"
        description="Register a client company, then configure payroll, statutory and banking setup."
        actions={
          <Button variant="ghost" onClick={() => navigate("/organizations")}>
            Cancel
          </Button>
        }
      />

      <div className="grid flex-1 items-start gap-7 px-4 pt-6 pb-8 md:grid-cols-[268px_1fr] md:px-6">
        <div>
          <Stepper
            steps={stepsWithErrorState.map((s) => ({ title: s.short, subtitle: s.subtitle, state: s.state }))}
            current={current}
          />
          <InfoNote className="mt-3.5">
            Optional sections can be completed later from the organization page.
          </InfoNote>
        </div>

        <Panel />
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
          <Button onClick={isLast ? handleCreate : advance}>
            {isLast
              ? "Create organization"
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
    </div>
  );
}
