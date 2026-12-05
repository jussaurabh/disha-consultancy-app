"use client";

import { Button } from "@/components/ui/button";
import { DetailSection } from "@/components/ui/detail-section";

/**
 * Danger zone card: disabled placeholder — the close-consultancy-account flow
 * is not built yet, so the button renders disabled with no handler. Danger
 * tone per board F6U-1: danger border + danger-tinted header label.
 */
export function DangerZoneCard() {
  return (
    <DetailSection
      title="Danger zone"
      className="border-danger/40 [&>div:first-child span]:text-danger"
    >
      <div className="flex min-h-12 items-center gap-6 border-b border-line px-6 py-3 last:border-b-0">
        <span className="w-[220px] shrink-0 text-[13px] leading-4 text-muted">
          Close consultancy account
        </span>
        <Button type="button" variant="destructive" size="sm" disabled>
          Close account
        </Button>
      </div>
    </DetailSection>
  );
}
