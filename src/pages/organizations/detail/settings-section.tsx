import { Button } from "@/components/ui/button";
import { DetailSection } from "@/components/ui/detail-section";
import type { Organization } from "@/api/orgs";
import { DetailRow, DetailRowValue } from "./detail-shared";
import { Archive, ArchiveRestore } from "lucide-react";

export function SettingsSection({
  org,
  canDelete,
  canArchive,
  isArchived,
  onDelete,
  onArchive,
  onUnarchive,
}: {
  org: Organization;
  canDelete: boolean;
  canArchive: boolean;
  isArchived: boolean;
  onDelete: () => void;
  onArchive: () => void;
  onUnarchive: () => void;
}) {
  return (
    <DetailSection title="Settings" description="Organization settings and administration">
      <DetailRow label="Organization">
        <DetailRowValue>{org.company_name}</DetailRowValue>
      </DetailRow>
      <DetailRow label="Danger zone">
        <div className="flex flex-wrap items-center gap-2">
          {!isArchived && canArchive && (
            <Button type="button" variant="destructive" size="sm" onClick={onArchive}>
              <Archive className="mr-1.5 size-3.5" />
              Archive organization
            </Button>
          )}
          {isArchived && canArchive && (
            <Button type="button" variant="default" size="sm" onClick={onUnarchive}>
              <ArchiveRestore className="mr-1.5 size-3.5" />
              Unarchive organization
            </Button>
          )}
          <Button type="button" variant="destructive" size="sm" disabled={!canDelete} onClick={onDelete}>
            Delete organization
          </Button>
        </div>
      </DetailRow>
    </DetailSection>
  );
}