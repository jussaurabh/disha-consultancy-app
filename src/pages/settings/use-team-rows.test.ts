import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { useTeamRows } from "./use-team-rows";

const usersFixture = [
  {
    _id: "u1",
    email: "a@x.com",
    role_ids: [{ _id: "r1", name: "Admin" }],
    is_archived: false,
  },
  {
    _id: "u2",
    email: "b@x.com",
    role_ids: ["r2"],
    is_archived: true,
  },
];
const rolesFixture = [{ _id: "r2", name: "Consultant" }];
const invitesFixture = [
  { _id: "i1", email: "c@x.com", status: "pending" },
  { _id: "i2", email: "d@x.com", status: "pending", role_id: "r2" },
];

const { listUsersMock, listRolesMock, listInvitesMock } = vi.hoisted(() => ({
  listUsersMock: vi.fn(),
  listRolesMock: vi.fn(),
  listInvitesMock: vi.fn(),
}));

vi.mock("@/api/users", () => ({ usersApi: { listUsers: listUsersMock } }));
vi.mock("@/api/roles", () => ({ rolesApi: { listRoles: listRolesMock } }));
vi.mock("@/api/invites", () => ({
  invitesApi: { listInvites: listInvitesMock },
}));
vi.mock("@/providers/use-auth", () => ({
  useAuth: () => ({
    user: { scope: "consultant", scope_id: "consultancy-1" },
  }),
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  // .ts file — no JSX syntax allowed, so build the provider with createElement.
  return createElement(QueryClientProvider, { client: queryClient }, children);
}

describe("useTeamRows", () => {
  it("merges users and pending invites, resolving string role_ids via the roles list", async () => {
    listUsersMock.mockResolvedValue({ data: { data: usersFixture } });
    listRolesMock.mockResolvedValue({ data: rolesFixture });
    listInvitesMock.mockResolvedValue({ data: invitesFixture });

    const { result } = renderHook(() => useTeamRows(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.rows).toEqual([
      {
        key: "u1",
        userId: "u1",
        email: "a@x.com",
        roleName: "Admin",
        status: "active",
      },
      {
        key: "u2",
        userId: "u2",
        email: "b@x.com",
        roleName: "Consultant",
        status: "archived",
      },
      { key: "i1", email: "c@x.com", roleName: null, status: "invite-pending" },
      {
        key: "i2",
        email: "d@x.com",
        roleName: "Consultant",
        status: "invite-pending",
      },
    ]);
    expect(result.current.roles).toEqual(rolesFixture);
  });
});
