"use client";

import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ArchiveOrgConfirmDialogProps {
  open: boolean;
  orgName: string;
  isArchiving: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ArchiveOrgConfirmDialog({
  open,
  orgName,
  isArchiving,
  onConfirm,
  onCancel,
}: ArchiveOrgConfirmDialogProps) {
  if (!open) return null;

  const action = isArchiving ? "Archive" : "Unarchive";
  const actioning = isArchiving ? "Archiving" : "Unarchiving";

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent data-testid="archive-org-confirm-dialog">
        <DialogHeader>
          <DialogTitle>{action} organization</DialogTitle>
          <DialogDescription>
            {action} <span className="font-medium text-foreground">{orgName}</span>?{" "}
            {isArchiving
              ? "It will be hidden from the default list. You can unarchive it later."
              : "It will be restored to the default list."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary" onClick={onCancel} disabled={isArchiving}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            disabled={isArchiving}
            onClick={onConfirm}
          >
            {isArchiving ? `${actioning}…` : action}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}