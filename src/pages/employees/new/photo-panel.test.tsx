/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { AlertProvider } from "@/components/ui/alert";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";
import { employeesApi } from "@/api/employees";
import { PhotoPanel } from "./photo-panel";

declare global {
  var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

vi.mock("@/api/employees", () => ({
  employeesApi: { uploadAvatar: vi.fn(), createEmployee: vi.fn() },
}));

vi.mock("@/providers/use-auth", () => ({
  useAuth: () => ({ user: { scope_id: "c1" } }),
}));

// Mock ResizeObserver for Radix UI components
beforeAll(() => {
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const renderPanel = () =>
  render(
    <AlertProvider>
      <PhotoPanel />
    </AlertProvider>,
  );

afterEach(() => {
  cleanup();
  localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY);
  vi.mocked(employeesApi.uploadAvatar).mockReset();
});

describe("PhotoPanel", () => {
  it("uploads a picked avatar and stores the URL in the draft", async () => {
    vi.mocked(employeesApi.uploadAvatar).mockResolvedValue({
      data: { key: "k", fileUrl: "https://s3/x.png" },
    } as never);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const { container } = renderPanel();
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, new File(["x"], "me.png", { type: "image/png" }));
    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).employee_photo).toBe(
        "https://s3/x.png",
      ),
    );
  });

  it("marks a failed upload and keeps the form usable", async () => {
    localStorage.setItem(EMPLOYEE_NEW_DRAFT_KEY, JSON.stringify({}));
    vi.mocked(employeesApi.uploadAvatar).mockRejectedValue(new Error("upload failed"));
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const { container } = renderPanel();
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, new File(["x"], "me.png", { type: "image/png" }));
    await waitFor(() => screen.findByText(/upload failed|failed/i));
    expect(JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!).employee_photo).toBe("");
  });
});
