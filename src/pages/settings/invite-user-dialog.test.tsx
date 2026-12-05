/// <reference types="@testing-library/jest-dom" />
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InviteUserDialog } from "./invite-user-dialog";

// jsdom lacks ResizeObserver, which Radix Select's popper needs on open.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// jsdom lacks the pointer-capture APIs Radix Select reads during selection.
// Only stub when missing, recording the original descriptors so afterEach can
// restore the prototypes and nothing leaks across tests/files.
const prototypeOriginals: [string, PropertyDescriptor | undefined][] = [];
function stubPrototypeIfMissing(
  name: string,
  impl: (...args: unknown[]) => unknown,
) {
  if (Object.prototype.hasOwnProperty.call(Element.prototype, name)) return;
  prototypeOriginals.push([
    name,
    Object.getOwnPropertyDescriptor(Element.prototype, name),
  ]);
  Object.defineProperty(Element.prototype, name, {
    value: impl,
    configurable: true,
    writable: true,
  });
}
function stubPrototypesIfMissing() {
  stubPrototypeIfMissing("hasPointerCapture", () => false);
  stubPrototypeIfMissing("setPointerCapture", () => {});
  stubPrototypeIfMissing("releasePointerCapture", () => {});
  stubPrototypeIfMissing("scrollIntoView", () => {});
}

const rolesFixture = [
  { _id: "r1", name: "Admin" },
  { _id: "r2", name: "Consultant" },
];

const { createInviteMock, toastSuccessMock, toastErrorMock } = vi.hoisted(() => ({
  createInviteMock: vi.fn(),
  toastSuccessMock: vi.fn(),
  toastErrorMock: vi.fn(),
}));

vi.mock("@/api/invites", () => ({
  invitesApi: { createInvite: createInviteMock },
}));
vi.mock("sonner", () => ({
  toast: { success: toastSuccessMock, error: toastErrorMock },
}));

function renderDialog() {
  const onOpenChange = vi.fn();
  const onSuccess = vi.fn();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <InviteUserDialog
        open
        onOpenChange={onOpenChange}
        roles={rolesFixture}
        onSuccess={onSuccess}
      />
    </QueryClientProvider>,
  );
  return { onOpenChange, onSuccess };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("ResizeObserver", ResizeObserverStub);
  stubPrototypesIfMissing();
  createInviteMock.mockResolvedValue({ data: {} });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  while (prototypeOriginals.length) {
    const [name, desc] = prototypeOriginals.pop()!;
    if (desc) {
      Object.defineProperty(Element.prototype, name, desc);
    } else {
      delete (Element.prototype as unknown as Record<string, unknown>)[name];
    }
  }
  vi.restoreAllMocks();
});

describe("InviteUserDialog", () => {
  it("renders the Email input and a role select listing both roles with the first preselected", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    renderDialog();

    expect(await screen.findByLabelText("Email")).toBeInTheDocument();

    const trigger = screen.getByRole("combobox", { name: "Role" });
    expect(trigger).toHaveTextContent("Admin");

    await user.click(trigger);
    const listbox = screen.getByRole("listbox");
    expect(
      within(listbox).getByRole("option", { name: "Admin" }),
    ).toBeInTheDocument();
    expect(
      within(listbox).getByRole("option", { name: "Consultant" }),
    ).toBeInTheDocument();
  });

  it("keeps the dialog open with an error for an invalid email", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    renderDialog();
    await screen.findByLabelText("Email");

    await user.type(screen.getByLabelText("Email"), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Send invite" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    // zodResolver validation is async — wait for the error re-render.
    await waitFor(() =>
      expect(
        document.querySelector('[data-slot="form-message"]'),
      ).not.toBeNull(),
    );
    expect(createInviteMock).not.toHaveBeenCalled();
    expect(toastSuccessMock).not.toHaveBeenCalled();
  });

  it("calls createInvite with the exact payload, closes and toasts on a valid submit", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const { onOpenChange, onSuccess } = renderDialog();
    await screen.findByLabelText("Email");

    await user.type(screen.getByLabelText("Email"), "d@x.com");
    await user.click(screen.getByRole("button", { name: "Send invite" }));

    await waitFor(() =>
      expect(createInviteMock).toHaveBeenCalledWith({
        invite_type: "consultancy_user",
        email: "d@x.com",
        role_id: "r1",
      }),
    );
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(toastSuccessMock).toHaveBeenCalledWith("Invite sent");
    expect(toastErrorMock).not.toHaveBeenCalled();
  });
});
