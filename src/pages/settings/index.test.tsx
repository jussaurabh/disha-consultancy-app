import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import SettingsPage, { SETTINGS_SECTIONS } from "./index";

vi.mock("@/providers/use-auth", () => ({
  useAuth: () => ({
    user: { email: "arjun@dishaconsultancy.in" },
  }),
}));

afterEach(() => {
  cleanup();
});

describe("SettingsPage", () => {
  it("shows the Settings header with the signed-in email", () => {
    render(<SettingsPage />);

    expect(screen.getByText("Settings")).toBeInTheDocument();
    expect(
      screen.getByText("Signed in as arjun@dishaconsultancy.in"),
    ).toBeInTheDocument();
  });

  it("renders all five rail items in board order", () => {
    render(<SettingsPage />);

    const labels = SETTINGS_SECTIONS.map((s) => s.label);
    expect(labels).toEqual([
      "Profile",
      "Password & security",
      "Consultancy profile",
      "Team members",
      "Danger zone",
    ]);
    for (const label of labels) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });

  it("renders a placeholder slot for each section by testid", () => {
    render(<SettingsPage />);

    for (const section of SETTINGS_SECTIONS) {
      expect(screen.getByTestId(`settings-${section.id}`)).toBeInTheDocument();
    }
  });
});
