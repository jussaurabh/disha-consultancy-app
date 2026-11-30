import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { STEPS, usePersistStep } from "./new-shared";
import { EMPLOYEE_NEW_DRAFT_KEY } from "@/lib/employee-new-draft";

afterEach(() => { cleanup(); localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY); });

it("defines 10 steps in the pinned order", () => {
  expect(STEPS.map((s) => s.key)).toEqual(
    ["Core", "Personal", "Contact", "GovIds", "Banking", "Employment", "PF", "ESI", "Leave", "Photo"],
  );
});

function Harness() {
  const form = useForm({ defaultValues: { employee_name: "" } });
  usePersistStep("Core", form);
  return <input aria-label="Employee name" {...form.register("employee_name")} />;
}

it("persists Core edits under the employee draft key", async () => {
  render(<Harness />);
  await userEvent.type(screen.getByLabelText("Employee name"), "Ravi");
  const stored = JSON.parse(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)!);
  expect(stored.employee_name).toBe("Ravi");
});
