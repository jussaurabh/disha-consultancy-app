/// <reference types="@testing-library/jest-dom" />
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "./alert";

const bySlot = (container: HTMLElement) => container.querySelector('[data-slot="alert"]')!;

describe("Alert variant registers", () => {
  it("renders the info register on surface with a line border and muted icon", () => {
    const { container } = render(<Alert title="March run is locked">PF validation is in progress.</Alert>);
    const root = bySlot(container);
    expect(root).toHaveClass("bg-surface", "border-line", "rounded-lg", "py-3", "pl-3.5", "pr-3", "gap-2.5", "w-full");
    expect(root).toHaveAttribute("data-variant", "info");
    expect(root).toHaveAttribute("role", "status");
    expect(root.querySelector('[data-slot="alert-icon"]')).toHaveClass("text-muted");
    expect(root.querySelector('[data-slot="alert-title"]')).toHaveClass("text-[13px]", "font-semibold", "text-ink");
  });

  it.each([
    ["destructive", "bg-danger-soft", "border-danger/35", "text-danger"],
    ["success", "bg-accent-soft", "border-accent/35", "text-accent"],
    ["caution", "bg-copper-soft", "border-copper/35", "text-copper"],
  ] as const)("tints %s with a 35%% border and variant-colored icon and title", (variant, bg, border, tone) => {
    const { container } = render(<Alert variant={variant} title="Payment failed">Check the bank account.</Alert>);
    const root = bySlot(container);
    expect(root).toHaveClass(bg, border);
    expect(root).toHaveAttribute("role", variant === "destructive" ? "alert" : "status");
    expect(root.querySelector('[data-slot="alert-icon"]')).toHaveClass(tone);
    expect(root.querySelector('[data-slot="alert-title"]')).toHaveClass(tone);
  });
});

describe("Alert corner slot rule", () => {
  it("renders the action and suppresses the close button", () => {
    const { container } = render(
      <Alert variant="destructive" title="EPF challan bounced" action={<button>Fix now</button>} onClose={() => {}}>
        Fix it before the 15th.
      </Alert>,
    );
    expect(container.querySelector('[data-slot="alert-action"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="alert-close"]')).not.toBeInTheDocument();
  });

  it("renders the ghost close and calls onClose once", async () => {
    const onClose = vi.fn();
    const { container } = render(<Alert title="March run is locked" onClose={onClose} />);
    const close = container.querySelector('[data-slot="alert-close"]')!;
    expect(close).toHaveClass("size-6", "rounded-sm", "text-muted");
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders no corner slot when neither action nor onClose is given", () => {
    const { container } = render(<Alert title="Sticky guidance">No dismissal.</Alert>);
    expect(container.querySelector('[data-slot="alert-close"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="alert-action"]')).not.toBeInTheDocument();
  });
});

describe("Alert registers", () => {
  it("hides the icon when icon is false", () => {
    const { container } = render(<Alert title="Text-only" icon={false} />);
    expect(container.querySelector('[data-slot="alert-icon"]')).not.toBeInTheDocument();
  });

  it("renders inline width as fit-content capped at 520", () => {
    const { container } = render(<Alert title="Inline" width="inline" />);
    expect(bySlot(container)).toHaveClass("w-fit", "max-w-[520px]");
  });

  it("renders title only and description only", () => {
    const { container: titleOnly } = render(<Alert title="Title only" />);
    expect(titleOnly.querySelector('[data-slot="alert-title"]')).toBeInTheDocument();
    expect(titleOnly.querySelector('[data-slot="alert-description"]')).not.toBeInTheDocument();

    const { container: descOnly } = render(<Alert>Description only — a single line of guidance with no heading.</Alert>);
    expect(descOnly.querySelector('[data-slot="alert-title"]')).not.toBeInTheDocument();
    expect(descOnly.querySelector('[data-slot="alert-description"]')).toBeInTheDocument();
  });
});
