/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SettingsPage, { SETTINGS_SECTIONS } from "./index";

const { toastSuccessMock, toastErrorMock } = vi.hoisted(() => ({
  toastSuccessMock: vi.fn(),
  toastErrorMock: vi.fn(),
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
  return render(<SettingsPage />);
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

describe("SettingsPage", () => {
  it("shows the Settings header with the signed-in email", () => {
    renderPage();

    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(
      screen.getByText("Signed in as arjun@dishaconsultancy.in"),
    ).toBeInTheDocument();
  });

  it("renders all four rail items in board order", () => {
    renderPage();

    const rail = within(
      screen.getByRole("navigation", { name: "Settings sections" }),
    );
    const labels = SETTINGS_SECTIONS.map((s) => s.label);
    expect(labels).toEqual([
      "Profile",
      "Password & security",
      "Consultancy profile",
      "Danger zone",
    ]);
    for (const label of labels) {
      expect(rail.getByText(label)).toBeInTheDocument();
    }
  });

  it("renders the real card with the spec's mock data in each section slot", () => {
    renderPage();

    const cardTitles: Record<string, string> = {
      profile: "Profile",
      "password-security": "Password & security",
      "consultancy-profile": "Consultancy profile",
      "danger-zone": "Danger zone",
    };
    for (const section of SETTINGS_SECTIONS) {
      const slot = screen.getByTestId(`settings-${section.id}`);
      expect(within(slot).getByText(cardTitles[section.id])).toBeInTheDocument();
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
    const user = userEvent.setup();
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
});
