/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DangerZoneCard } from "./danger-zone-card";

afterEach(() => {
  cleanup();
});

describe("DangerZoneCard", () => {
  it("renders the title and the Close consultancy account row with a disabled Close account button whose click has no effect", async () => {
    render(<DangerZoneCard />);

    expect(screen.getByText("Danger zone")).toBeInTheDocument();
    expect(screen.getByText("Close consultancy account")).toBeInTheDocument();

    const button = screen.getByRole("button", { name: "Close account" });
    expect(button).toBeDisabled();

    await userEvent.click(button);
    expect(screen.getByText("Close consultancy account")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Close account" }),
    ).toBeDisabled();
  });

  it("carries the danger tone — border-danger/40 card border, danger-tinted header label — and renders no description", () => {
    const { container } = render(<DangerZoneCard />);

    const card = container.querySelector('[data-slot="detail-section"]')!;
    expect(card.className).toContain("border-danger/40");
    // Danger-tinted header label is applied via the tint variant on the card.
    expect(card.className).toContain("text-danger");

    // No description: the header band renders the title span only.
    const headerBand = card.firstElementChild!;
    expect(headerBand.querySelectorAll("span")).toHaveLength(1);
  });
});
