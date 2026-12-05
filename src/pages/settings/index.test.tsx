/// <reference types="@testing-library/jest-dom" />
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SettingsPage, { SETTINGS_SECTIONS } from "./index";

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
];
const rolesFixture = [{ _id: "r2", name: "Consultant" }];
const invitesFixture = [];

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
    user: {
      email: "arjun@dishaconsultancy.in",
      roles: [],
      scope: "consultant",
      scope_id: "consultancy-1",
    },
  }),
}));

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <SettingsPage />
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

describe("SettingsPage", () => {
  it("shows the Settings header with the signed-in email", () => {
    renderPage();

    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(
      screen.getByText("Signed in as arjun@dishaconsultancy.in"),
    ).toBeInTheDocument();
  });

  it("renders all five rail items in board order", () => {
    renderPage();

    const rail = within(
      screen.getByRole("navigation", { name: "Settings sections" }),
    );
    const labels = SETTINGS_SECTIONS.map((s) => s.label);
    expect(labels).toEqual([
      "Profile",
      "Password & security",
      "Consultancy profile",
      "Team members",
      "Danger zone",
    ]);
    for (const label of labels) {
      expect(rail.getByText(label)).toBeInTheDocument();
    }
  });

  it("renders the real card with the spec's mock data in each section slot", async () => {
    renderPage();

    const cardTitles: Record<string, string> = {
      profile: "Profile",
      "password-security": "Password & security",
      "consultancy-profile": "Consultancy profile",
      "team-members": "Team members",
      "danger-zone": "Danger zone",
    };
    for (const section of SETTINGS_SECTIONS) {
      const slot = screen.getByTestId(`settings-${section.id}`);
      expect(
        await within(slot).findByText(cardTitles[section.id]),
      ).toBeInTheDocument();
    }

    const profileSlot = screen.getByTestId("settings-profile");
    expect(within(profileSlot).getByText("Arjun Kulkarni")).toBeInTheDocument();
    expect(
      within(profileSlot).getByText("+91 98450 21223"),
    ).toBeInTheDocument();
    expect(
      within(profileSlot).getByText("Consultant admin"),
    ).toBeInTheDocument();

    const consultancySlot = screen.getByTestId("settings-consultancy-profile");
    expect(
      within(consultancySlot).getByText("Disha Consultancy LLP"),
    ).toBeInTheDocument();
    expect(
      within(consultancySlot).getByText("29ABCDE1234F1Z5"),
    ).toBeInTheDocument();
    expect(
      within(consultancySlot).getByText(
        "4th Floor, Prestige Towers, MG Road, Bengaluru 560001",
      ),
    ).toBeInTheDocument();
    expect(
      within(consultancySlot).getByText("support@dishaconsultancy.in"),
    ).toBeInTheDocument();
    expect(
      within(consultancySlot).getByText("dishaconsultancy.in"),
    ).toBeInTheDocument();
  });

  it("editing the profile name and saving updates the row and toasts", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    renderPage();

    const slot = screen.getByTestId("settings-profile");
    await user.click(within(slot).getByRole("button", { name: "Edit" }));
    const nameInput = within(slot).getByRole("textbox", { name: "Full name" });
    await user.clear(nameInput);
    await user.type(nameInput, "Asha Rao");
    await user.click(within(slot).getByRole("button", { name: "Save" }));

    expect(within(slot).getByText("Asha Rao")).toBeInTheDocument();
    expect(toastSuccessMock).toHaveBeenCalledWith("Profile updated");
    expect(toastErrorMock).not.toHaveBeenCalled();
  });

  it("renders the team members toolbar with mocked data", async () => {
    renderPage();

    const slot = screen.getByTestId("settings-team-members");
    expect(
      await within(slot).findByPlaceholderText("Search team members..."),
    ).toBeInTheDocument();
    expect(await within(slot).findByText("1 members")).toBeInTheDocument();
    expect(
      within(slot).getByRole("button", { name: "Invite user" }),
    ).toBeInTheDocument();
  });
});
