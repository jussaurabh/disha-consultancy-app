import { useQuery } from "@tanstack/react-query";
import { invitesApi } from "@/api/invites";
import { rolesApi } from "@/api/roles";
import { usersApi } from "@/api/users";
import { useAuth } from "@/providers/use-auth";

export type TeamRow = {
  key: string;
  userId?: string;
  email: string;
  roleName: string | null;
  status: "active" | "archived" | "invite-pending";
};

/**
 * Merged team rows for the settings team members card: consultancy users
 * (active/archived) followed by pending invites. `role_ids` entries may be
 * populated `{_id, name}` objects or bare string IDs, so string IDs are
 * resolved against the fetched roles list.
 */
export function useTeamRows() {
  const { user } = useAuth();

  const { data: usersResponse, isLoading: usersLoading } = useQuery({
    queryKey: ["settings", "users"],
    queryFn: () =>
      usersApi.listUsers({ page: 1, limit: 100 }).then((r) => r.data),
  });

  const { data: roles, isLoading: rolesLoading } = useQuery({
    queryKey: ["settings", "roles"],
    queryFn: () =>
      rolesApi
        .listRoles({
          scope: user!.scope,
          scope_id: user!.scope_id ?? undefined,
        })
        .then((r) => r.data),
  });

  const { data: invites, isLoading: invitesLoading } = useQuery({
    queryKey: ["settings", "invites"],
    queryFn: () =>
      invitesApi
        .listInvites({
          invite_type: "consultancy_user",
          scope_id: user?.scope_id ?? undefined,
        })
        .then((r) => r.data),
  });

  const roleList = roles ?? [];
  const roleNameById = new Map(roleList.map((r) => [r._id, r.name]));

  const userRows: TeamRow[] = (usersResponse?.data ?? []).map((u) => {
    const first = u.role_ids?.[0];
    const roleName =
      typeof first === "string"
        ? (roleNameById.get(first) ?? null)
        : (first?.name ?? null);
    return {
      key: u._id,
      userId: u._id,
      email: u.email,
      roleName,
      status: u.is_archived ? "archived" : "active",
    };
  });

  const inviteRows: TeamRow[] = (invites ?? [])
    .filter((inv) => inv.status === "pending")
    .map((inv) => {
      // The API may return role_id as a populated object or a bare string ID,
      // same variance as user role_ids.
      const role = inv.role_id as { _id: string; name: string } | string | undefined;
      const roleName =
        typeof role === "string"
          ? (roleNameById.get(role) ?? null)
          : (role?.name ?? null);
      return {
        key: inv._id,
        email: inv.email,
        roleName,
        status: "invite-pending" as const,
      };
    });

  return {
    rows: [...userRows, ...inviteRows],
    roles: roleList,
    isLoading: usersLoading || rolesLoading || invitesLoading,
  };
}
