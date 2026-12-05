"use client";

import { useState } from "react";
import { DetailSection } from "@/components/ui/detail-section";
import { ChangePasswordDialog } from "./change-password-dialog";

/**
 * Password & security card: a read-only last-changed row whose Change action
 * opens the change-password dialog.
 */
export function PasswordSecurityCard() {
  const [changing, setChanging] = useState(false);

  return (
    <>
      <DetailSection
        title="Password & security"
        action={
          <DetailSection.Action>
            <button
              type="button"
              className="text-[12px] leading-4 font-semibold text-accent"
              onClick={() => setChanging(true)}
            >
              Change
            </button>
          </DetailSection.Action>
        }
      >
        <div className="flex min-h-12 items-center gap-6 border-b border-line px-6 py-3 last:border-b-0">
          <span className="w-[220px] shrink-0 text-[13px] leading-4 text-muted">
            Password
          </span>
          <span className="text-[13px] leading-4 text-muted">
            Last changed 12 Aug 2026
          </span>
        </div>
      </DetailSection>
      <ChangePasswordDialog open={changing} onOpenChange={setChanging} />
    </>
  );
}
