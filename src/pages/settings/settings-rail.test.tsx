import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SettingsRail, type SettingsRailSection } from "./settings-rail";

const sections: SettingsRailSection[] = [
  { id: "profile", label: "Profile", group: "Personal" },
  { id: "password-security", label: "Password & security", group: "Personal" },
  { id: "consultancy-profile", label: "Consultancy profile", group: "Workspace" },
  { id: "team-members", label: "Team members", group: "Workspace" },
  { id: "danger-zone", label: "Danger zone", group: "Workspace" },
];

afterEach(() => {
  cleanup();
});

describe("SettingsRail", () => {
  it("renders both group labels uppercase and all five items", () => {
    render(<SettingsRail sections={sections} activeId="profile" onSelect={vi.fn()} />);

    expect(screen.getByText("PERSONAL")).toBeInTheDocument();
    expect(screen.getByText("WORKSPACE")).toBeInTheDocument();
    expect(screen.getByText("Profile")).toBeInTheDocument();
    expect(screen.getByText("Password & security")).toBeInTheDocument();
    expect(screen.getByText("Consultancy profile")).toBeInTheDocument();
    expect(screen.getByText("Team members")).toBeInTheDocument();
    expect(screen.getByText("Danger zone")).toBeInTheDocument();
  });

  it("clicking an item calls onSelect with its id", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<SettingsRail sections={sections} activeId="profile" onSelect={onSelect} />);

    await user.click(screen.getByText("Team members"));
    expect(onSelect).toHaveBeenCalledWith("team-members");
  });

  it("marks the active item with data-active=true and others false", () => {
    render(<SettingsRail sections={sections} activeId="consultancy-profile" onSelect={vi.fn()} />);

    expect(screen.getByText("Consultancy profile").closest("button")).toHaveAttribute(
      "data-active",
      "true",
    );
    expect(screen.getByText("Consultancy profile").closest("button")).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByText("Profile").closest("button")).toHaveAttribute(
      "data-active",
      "false",
    );
    expect(screen.getByText("Profile").closest("button")).not.toHaveAttribute(
      "aria-current",
    );
  });
});
