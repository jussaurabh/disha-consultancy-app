import { afterEach, expect, it } from "vitest";
import { EMPLOYEE_NEW_DRAFT_KEY, readDraft, loadStepDraft, saveStepDraft, clearDraft, isDraftDirty } from "./employee-new-draft";

afterEach(() => localStorage.removeItem(EMPLOYEE_NEW_DRAFT_KEY));

it("keeps steps isolated", () => {
  saveStepDraft("PF", { pf_deduction: true });
  expect(loadStepDraft("Core", { org_id: "", employee_name: "", join_date: "" }))
    .toEqual({ org_id: "", employee_name: "", join_date: "" });
  expect(loadStepDraft("PF", { pf_deduction: false })).toEqual({ pf_deduction: true });
});

it("reads {} on garbage, clears, and detects dirtiness", () => {
  localStorage.setItem(EMPLOYEE_NEW_DRAFT_KEY, "not json");
  expect(readDraft()).toEqual({});
  saveStepDraft("Photo", { employee_photo: "u" });
  expect(isDraftDirty({ Photo: { employee_photo: "" } })).toBe(true);
  clearDraft();
  expect(localStorage.getItem(EMPLOYEE_NEW_DRAFT_KEY)).toBeNull();
});
