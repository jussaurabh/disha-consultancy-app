/// <reference types="@testing-library/jest-dom" />
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DeleteUserConfirmDialog } from "./delete-user-confirm-dialog";
import { TeamMembersCard } from "./team-members-card";

// jsdom lacks ResizeObserver, which Radix Select's popper needs on open.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// jsdom lacks the pointer-capture APIs Radix Select reads during selection.
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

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
const invitesFixture = [{ _id: "i1", email: "c@x.com", status: "pending" }];

const {
  listUsersMock,
  listRolesMock,
  listInvitesMock,
  archiveUserMock,
  unarchiveUserMock,
  deleteUserMock,
  toastSuccessMock,
  toastErrorMock,
} = vi.hoisted(() => ({
  listUsersMock: vi.fn(),
  listRolesMock: vi.fn(),
  listInvitesMock: vi.fn(),
  archiveUserMock: vi.fn(),
  unarchiveUserMock: vi.fn(),
  deleteUserMock: vi.fn(),
  toastSuccessMock: vi.fn(),
  toastErrorMock: vi.fn(),
}));

vi.mock("@/api/users", () => ({
  usersApi: {
    listUsers: listUsersMock,
    archiveUser: archiveUserMock,
    unarchiveUser: unarchiveUserMock,
    deleteUser: deleteUserMock,
  },
}));
vi.mock("@/api/roles", () => ({ rolesApi: { listRoles: listRolesMock } }));
vi.mock("@/api/invites", () => ({
  invitesApi: { listInvites: listInvitesMock },
}));
vi.mock("sonner", () => ({
  toast: { success: toastSuccessMock, error: toastErrorMock },
}));
vi.mock("@/providers/use-auth", () => ({
  useAuth: () => ({
    user: { scope: "consultant", scope_id: "consultancy-1" },
  }),
}));

function renderCard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <TeamMembersCard />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("ResizeObserver", ResizeObserverStub);
  listUsersMock.mockResolvedValue({ data: { data: usersFixture } });
  listRolesMock.mockResolvedValue({ data: rolesFixture });
  listInvitesMock.mockResolvedValue({ data: invitesFixture });
  archiveUserMock.mockResolvedValue({ data: {} });
  unarchiveUserMock.mockResolvedValue({ data: {} });
  deleteUserMock.mockResolvedValue({ data: {} });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("TeamMembersCard", () => {
  it("renders the header, invite action, toolbar and all three merged rows", async () => {
    renderCard();

    expect(await screen.findByText("Team members")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Invite user" }),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Search team members..."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Filter by role" }),
    ).toHaveTextContent("All roles");
    expect(
      screen.getByRole("combobox", { name: "Filter by status" }),
    ).toHaveTextContent("All");
    // The count is the last thing to render once all three queries resolve.
    await screen.findByText("3 members");
    expect(screen.getByText("3 members")).toBeInTheDocument();

    expect(screen.getByTestId("team-row-u1")).toBeInTheDocument();
    expect(screen.getByTestId("team-row-u2")).toBeInTheDocument();
    expect(screen.getByTestId("team-row-i1")).toBeInTheDocument();

    // User rows show initials avatar, email, role badge and status.
    expect(screen.getByText("A")).toBeInTheDocument();
    expect(screen.getByText("B")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
    expect(screen.getByText("Consultant")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Archived")).toBeInTheDocument();
    expect(screen.getByText("Invite pending")).toBeInTheDocument();
  });

  it("filters rows by search text", async () => {
    renderCard();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await screen.findByText("a@x.com");

    await user.type(
      screen.getByPlaceholderText("Search team members..."),
      "a@x",
    );

    expect(screen.getAllByTestId(/^team-row-/)).toHaveLength(1);
    expect(screen.getByText("a@x.com")).toBeInTheDocument();
    expect(screen.queryByText("b@x.com")).not.toBeInTheDocument();
    expect(screen.queryByText("c@x.com")).not.toBeInTheDocument();
    expect(screen.getByText("1 member")).toBeInTheDocument();
  });

  it("filters rows by role", async () => {
    renderCard();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await screen.findByText("a@x.com");

    await user.click(screen.getByRole("combobox", { name: "Filter by role" }));
    await user.click(screen.getByRole("option", { name: "Consultant" }));

    expect(screen.getAllByTestId(/^team-row-/)).toHaveLength(1);
    expect(screen.getByText("b@x.com")).toBeInTheDocument();
    expect(screen.queryByText("a@x.com")).not.toBeInTheDocument();
    expect(screen.queryByText("c@x.com")).not.toBeInTheDocument();
  });

  it("filters rows by status", async () => {
    renderCard();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await screen.findByText("a@x.com");

    await user.click(
      screen.getByRole("combobox", { name: "Filter by status" }),
    );
    await user.click(screen.getByRole("option", { name: "Active" }));

    expect(screen.getAllByTestId(/^team-row-/)).toHaveLength(1);
    expect(screen.getByText("a@x.com")).toBeInTheDocument();
    expect(screen.queryByText("b@x.com")).not.toBeInTheDocument();
    expect(screen.queryByText("c@x.com")).not.toBeInTheDocument();
  });

  it("combines search and status filters, showing the empty state", async () => {
    renderCard();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await screen.findByText("a@x.com");

    await user.type(
      screen.getByPlaceholderText("Search team members..."),
      "a@x",
    );
    await user.click(
      screen.getByRole("combobox", { name: "Filter by status" }),
    );
    await user.click(screen.getByRole("option", { name: "Archived" }));

    expect(screen.queryByTestId(/^team-row-/)).not.toBeInTheDocument();
    expect(
      screen.getByText("No team members match the current filters."),
    ).toBeInTheDocument();
    expect(screen.getByText("0 members")).toBeInTheDocument();
  });

  it("renders no menu button on the invite-pending row", async () => {
    renderCard();
    await screen.findByText("c@x.com");

    const inviteRow = screen.getByTestId("team-row-i1");
    expect(
      within(inviteRow).queryByRole("button"),
    ).not.toBeInTheDocument();
  });

  it("active row menu lists Archive only; archiving calls the API, toasts and refetches", async () => {
    renderCard();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await screen.findByText("a@x.com");

    await user.click(
      within(screen.getByTestId("team-row-u1")).getByRole("button"),
    );

    expect(
      await screen.findByRole("menuitem", { name: "Archive" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("menuitem", { name: "Unarchive" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("menuitem", { name: "Delete" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("menuitem", { name: "Archive" }));

    expect(archiveUserMock).toHaveBeenCalledWith("u1");
    await waitFor(() => expect(listUsersMock).toHaveBeenCalledTimes(2));
    expect(toastSuccessMock).toHaveBeenCalledWith("User archived");
  });

  it("archived row menu lists Unarchive and Delete but not Archive", async () => {
    renderCard();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await screen.findByText("b@x.com");

    await user.click(
      within(screen.getByTestId("team-row-u2")).getByRole("button"),
    );

    expect(
      await screen.findByRole("menuitem", { name: "Unarchive" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Delete" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("menuitem", { name: "Archive" }),
    ).not.toBeInTheDocument();
  });

  it("Unarchive on the archived row calls the API, toasts and refetches", async () => {
    renderCard();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await screen.findByText("b@x.com");

    await user.click(
      within(screen.getByTestId("team-row-u2")).getByRole("button"),
    );
    await user.click(await screen.findByRole("menuitem", { name: "Unarchive" }));

    expect(unarchiveUserMock).toHaveBeenCalledWith("u2");
    await waitFor(() => expect(listUsersMock).toHaveBeenCalledTimes(2));
    expect(toastSuccessMock).toHaveBeenCalledWith("User unarchived");
  });

  it("Delete opens the confirm dialog showing the email; confirming deletes and closes", async () => {
    renderCard();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await screen.findByText("b@x.com");

    await user.click(
      within(screen.getByTestId("team-row-u2")).getByRole("button"),
    );
    await user.click(await screen.findByRole("menuitem", { name: "Delete" }));

    const dialog = await screen.findByTestId("delete-user-confirm-dialog");
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByText(/This will remove b@x\.com's access/),
    ).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Delete" }));

    expect(deleteUserMock).toHaveBeenCalledWith("u2");
    await waitFor(() =>
      expect(
        screen.queryByTestId("delete-user-confirm-dialog"),
      ).not.toBeInTheDocument(),
    );
    expect(toastSuccessMock).toHaveBeenCalledWith("User deleted");
  });

  it("Delete dialog cancel closes without deleting", async () => {
    renderCard();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await screen.findByText("b@x.com");

    await user.click(
      within(screen.getByTestId("team-row-u2")).getByRole("button"),
    );
    await user.click(await screen.findByRole("menuitem", { name: "Delete" }));
    await screen.findByTestId("delete-user-confirm-dialog");

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() =>
      expect(
        screen.queryByTestId("delete-user-confirm-dialog"),
      ).not.toBeInTheDocument(),
    );
    expect(deleteUserMock).not.toHaveBeenCalled();
  });

  it("Delete dialog buttons are disabled while the delete mutation is pending", () => {
    render(
      <DeleteUserConfirmDialog
        open
        onOpenChange={vi.fn()}
        email="b@x.com"
        onConfirm={vi.fn()}
        isPending
      />,
    );

    expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
  });

  it("shows an error toast when archiving fails", async () => {
    archiveUserMock.mockRejectedValueOnce(new Error("boom"));
    renderCard();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await screen.findByText("a@x.com");

    await user.click(
      within(screen.getByTestId("team-row-u1")).getByRole("button"),
    );
    await user.click(await screen.findByRole("menuitem", { name: "Archive" }));

    await waitFor(() =>
      expect(toastErrorMock).toHaveBeenCalledWith("Failed to archive user"),
    );
  });
});
