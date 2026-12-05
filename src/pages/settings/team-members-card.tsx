"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MoreVertical, Plus } from "lucide-react";
import { toast } from "sonner";
import { usersApi } from "@/api/users";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { DeleteUserConfirmDialog } from "./delete-user-confirm-dialog";
import { InviteUserDialog } from "./invite-user-dialog";
import { DetailSection } from "@/components/ui/detail-section";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTeamRows, type TeamRow } from "./use-team-rows";

const statusLabels: Record<TeamRow["status"], string> = {
  active: "Active",
  archived: "Archived",
  "invite-pending": "Invite pending",
};

const statusDotColors: Record<TeamRow["status"], string> = {
  active: "bg-accent",
  archived: "bg-muted-foreground/40",
  "invite-pending": "bg-copper",
};

function TeamStatus({ status }: { status: TeamRow["status"] }) {
  return (
    <span className="inline-flex items-center gap-2 text-[13px] leading-4 text-muted-foreground">
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${statusDotColors[status]}`}
      />
      {statusLabels[status]}
    </span>
  );
}

function MemberRow({
  row,
  onArchive,
  onUnarchive,
  onDelete,
}: {
  row: TeamRow;
  onArchive: (userId: string) => void;
  onUnarchive: (userId: string) => void;
  onDelete: (row: TeamRow) => void;
}) {
  const isArchived = row.status === "archived";
  return (
    <TableRow
      data-testid={`team-row-${row.key}`}
      className={isArchived ? "opacity-50" : undefined}
    >
      <TableCell>
        <span className="flex items-center gap-3">
          <Avatar size="sm">
            <AvatarFallback>{row.email.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <span
            className={`font-medium ${isArchived ? "line-through" : ""}`}
          >
            {row.email}
          </span>
        </span>
      </TableCell>
      <TableCell>
        {row.roleName ? (
          <Badge variant="secondary" shape="pill">
            {row.roleName}
          </Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </TableCell>
      <TableCell>
        <TeamStatus status={row.status} />
      </TableCell>
      <TableCell className="text-right">
        {row.userId ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Member actions for ${row.email}`}
              >
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {isArchived ? (
                <>
                  <DropdownMenuItem onClick={() => onUnarchive(row.userId!)}>
                    Unarchive
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => onDelete(row)}
                  >
                    Delete
                  </DropdownMenuItem>
                </>
              ) : (
                <DropdownMenuItem onClick={() => onArchive(row.userId!)}>
                  Archive
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </TableCell>
    </TableRow>
  );
}

function mutationErrorMessage(error: unknown, fallback: string) {
  return (
    (error as { response?: { data?: { message?: string } } })?.response?.data
      ?.message ?? fallback
  );
}

/**
 * Settings team members card: consultancy users merged with pending invites,
 * filtered client-side by search, role and status. The "Invite user" button
 * opens the invite dialog.
 */
export function TeamMembersCard() {
  const { rows, roles, isLoading } = useTeamRows();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<TeamRow | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);

  const invalidateUsers = () =>
    queryClient.invalidateQueries({ queryKey: ["settings", "users"] });

  const archiveMutation = useMutation({
    mutationFn: (userId: string) => usersApi.archiveUser(userId),
    onSuccess: () => {
      toast.success("User archived");
      invalidateUsers();
    },
    onError: (error) => {
      toast.error(mutationErrorMessage(error, "Failed to archive user"));
    },
  });

  const unarchiveMutation = useMutation({
    mutationFn: (userId: string) => usersApi.unarchiveUser(userId),
    onSuccess: () => {
      toast.success("User unarchived");
      invalidateUsers();
    },
    onError: (error) => {
      toast.error(mutationErrorMessage(error, "Failed to unarchive user"));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (userId: string) => usersApi.deleteUser(userId),
    onSuccess: () => {
      toast.success("User deleted");
      setDeleteTarget(null);
      invalidateUsers();
    },
    onError: (error) => {
      toast.error(mutationErrorMessage(error, "Failed to delete user"));
    },
  });

  const query = search.trim().toLowerCase();
  const filtered = rows.filter((row) => {
    if (query && !row.email.toLowerCase().includes(query)) return false;
    if (roleFilter !== "all" && row.roleName !== roleFilter) return false;
    if (statusFilter !== "all" && row.status !== statusFilter) return false;
    return true;
  });

  return (
    <DetailSection
      title="Team members"
      action={
        <DetailSection.Action>
          <Button
            type="button"
            size="xsm"
            onClick={() => setInviteOpen(true)}
          >
            <Plus />
            Invite user
          </Button>
        </DetailSection.Action>
      }
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-6 py-3">
        <Input
          type="search"
          placeholder="Search team members..."
          className="w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          {/* shortcut: role filter options come solely from the consultant-scope
              roles query per spec; roles missing from that list (e.g. deleted
              roles) won't be filterable */}
          <SelectTrigger className="w-44" aria-label="Filter by role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            {roles.map((role) => (
              <SelectItem key={role._id} value={role.name}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="invite-pending">Invite pending</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <span className="ml-auto text-[13px] leading-4 text-muted">
          {filtered.length === 1 ? "1 member" : `${filtered.length} members`}
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-2 px-6 py-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="px-6 py-4 text-sm text-muted-foreground">
          No team members match the current filters.
        </p>
      ) : (
        <Table className="rounded-none border-0">
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((row) => (
              <MemberRow
                key={row.key}
                row={row}
                onArchive={(userId) => archiveMutation.mutate(userId)}
                onUnarchive={(userId) => unarchiveMutation.mutate(userId)}
                onDelete={setDeleteTarget}
              />
            ))}
          </TableBody>
        </Table>
      )}

      <DeleteUserConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        email={deleteTarget?.email ?? ""}
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (!deleteTarget?.userId) return;
          deleteMutation.mutate(deleteTarget.userId);
        }}
      />

      {inviteOpen && (
        <InviteUserDialog
          open
          onOpenChange={setInviteOpen}
          roles={roles}
          onSuccess={() => {
            queryClient.invalidateQueries({
              queryKey: ["settings", "invites"],
            });
            invalidateUsers();
          }}
        />
      )}
    </DetailSection>
  );
}
