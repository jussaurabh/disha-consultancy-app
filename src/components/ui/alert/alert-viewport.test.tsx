/// <reference types="@testing-library/jest-dom" />
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AlertProvider } from "./alert-store";
import { AlertSlot, AlertViewport } from "./alert-viewport";
import { useAlert } from "./use-alert";

afterEach(cleanup); // vitest globals are off — RTL auto-cleanup never registers

function Trigger({ run }: { run: (api: ReturnType<typeof useAlert>) => void }) {
  run(useAlert());
  return null;
}

function fire(options: Parameters<ReturnType<typeof useAlert>["show"]>[0]) {
  let api!: ReturnType<typeof useAlert>;
  render(
    <AlertProvider>
      <AlertViewport />
      <Trigger run={(a) => { api = a; }} />
    </AlertProvider>,
  );
  act(() => { api.show(options); });
}

describe("corner positions", () => {
  it("portals a top-right alert into a fixed region on body", () => {
    fire({ title: "Heads up" }); // default position top-right
    const region = document.body.querySelector('[data-slot="alert-region"][data-position="top-right"]')!;
    expect(region).toHaveClass("fixed", "right-4", "top-4", "z-50", "pointer-events-none");
    expect(region.querySelector('[data-slot="alert"]')).toHaveTextContent("Heads up");
    expect(region.querySelector('[data-slot="alert"]')).toHaveClass("w-fit", "max-w-[520px]", "pointer-events-auto");
  });

  it("stacks newest first and evicts beyond five", () => {
    let api!: ReturnType<typeof useAlert>;
    render(
      <AlertProvider>
        <AlertViewport />
        <Trigger run={(a) => { api = a; }} />
      </AlertProvider>,
    );
    act(() => { for (let i = 1; i <= 6; i++) api.show({ title: `Toast ${i}` }); });
    const region = document.body.querySelector('[data-slot="alert-region"][data-position="top-right"]')!;
    const alerts = region.querySelectorAll('[data-slot="alert"]');
    expect(alerts).toHaveLength(5);
    expect(alerts[0]).toHaveTextContent("Toast 6");
    expect(alerts[4]).toHaveTextContent("Toast 2");
  });
});

describe("docked full-width regions", () => {
  it("renders the below-header region in place with the shared gutter", () => {
    fire({ title: "March run is locked", position: "below-header" });
    const region = document.querySelector('[data-slot="alert-region"][data-position="below-header"]')!;
    expect(region).toHaveClass("px-4", "pt-4", "md:px-6");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region.querySelector('[data-slot="alert"]')).toHaveClass("w-full");
  });

  it("portals below-secondary-header alerts into a registered AlertSlot", () => {
    let api!: ReturnType<typeof useAlert>;
    render(
      <AlertProvider>
        <AlertViewport />
        <AlertSlot />
        <Trigger run={(a) => { api = a; }} />
      </AlertProvider>,
    );
    act(() => { api.show({ title: "Docked", position: "below-secondary-header" }); });
    const slot = document.querySelector('[data-slot="alert-slot"]')!;
    expect(slot.querySelector('[data-slot="alert"]')).toHaveTextContent("Docked");
  });

  it("falls back to the below-header region when no slot is registered", () => {
    fire({ title: "Orphan", position: "below-secondary-header" });
    const region = document.querySelector('[data-slot="alert-region"][data-position="below-header"]')!;
    expect(region.querySelector('[data-slot="alert"]')).toHaveTextContent("Orphan");
  });
});

describe("dismissal", () => {
  it("removes the alert when its close button is clicked", async () => {
    fire({ title: "Dismiss me" });
    const close = document.querySelector('[data-slot="alert-close"]')!;
    await userEvent.click(close);
    expect(document.querySelector('[data-slot="alert"]')).not.toBeInTheDocument();
  });

  it("auto-dismisses after the duration and treats duration <= 0 as sticky", () => {
    vi.useFakeTimers();
    try {
      let api!: ReturnType<typeof useAlert>;
      render(
        <AlertProvider>
          <AlertViewport />
          <Trigger run={(a) => { api = a; }} />
        </AlertProvider>,
      );
      act(() => {
        api.show({ title: "Timed", duration: 4000 });
        api.show({ title: "Zero", duration: 0 });
      });
      act(() => { vi.advanceTimersByTime(3999); });
      expect(screen.getByText("Timed")).toBeInTheDocument();
      act(() => { vi.advanceTimersByTime(1); });
      expect(screen.queryByText("Timed")).not.toBeInTheDocument();
      expect(screen.getByText("Zero")).toBeInTheDocument(); // duration 0 = sticky
    } finally {
      vi.useRealTimers();
    }
  });

  it("clears the pending timer when dismissed early", () => {
    vi.useFakeTimers();
    try {
      let api!: ReturnType<typeof useAlert>;
      render(
        <AlertProvider>
          <AlertViewport />
          <Trigger run={(a) => { api = a; }} />
        </AlertProvider>,
      );
      let id!: string;
      act(() => { id = api.show({ title: "Race", duration: 1000 }); });
      act(() => { api.dismiss(id); });
      act(() => { vi.advanceTimersByTime(5000); }); // must not throw or re-add anything
      expect(screen.queryByText("Race")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("renders the action instead of the close button in the corner slot", () => {
    fire({ title: "EPF challan bounced", variant: "destructive", action: <button>Fix now</button> });
    const alert = document.querySelector('[data-slot="alert"]')!;
    expect(alert.querySelector('[data-slot="alert-action"]')).toBeInTheDocument();
    expect(alert.querySelector('[data-slot="alert-close"]')).not.toBeInTheDocument();
  });
});
