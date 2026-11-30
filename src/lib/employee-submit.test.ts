import { expect, it } from "vitest";
import { buildSubmitPayload } from "./employee-submit";

const base = { employee_name: "Ravi Kumar", join_date: "2026-04-01" };

it("converts ISO dates to epoch ms and drops empty optional fields", () => {
  const payload = buildSubmitPayload({ ...base, mobile_number: "", birth_date: "1990-01-15", pf_deduction: false });
  expect(payload.join_date).toBe(new Date("2026-04-01").getTime());
  expect(payload.birth_date).toBe(new Date("1990-01-15").getTime());
  expect(payload).not.toHaveProperty("mobile_number");
  expect(payload).not.toHaveProperty("pf_deduction");
});

it("throws on missing required fields and out-of-DTO enum values", () => {
  expect(() => buildSubmitPayload({})).toThrow("employee_name is required");
  expect(() => buildSubmitPayload({ join_date: "" })).toThrow("join_date is required");
  expect(() => buildSubmitPayload({ ...base, gender: "Other" })).toThrow();
});

it("throws on an unparseable join_date", () => {
  expect(() => buildSubmitPayload({ employee_name: "Ravi Kumar", join_date: "garbage" })).toThrow("join_date is required");
});

it("mirrors employee-rules conditional requirements", () => {
  expect(() => buildSubmitPayload({ ...base, pf_deduction: true })).toThrow(/pf_number/);
  expect(() => buildSubmitPayload({ ...base, payment_by: "Bank" })).toThrow(/bank_id/);
  expect(() => buildSubmitPayload({ ...base, aadhaar_number: "123412341234" })).toThrow(/name_as_per_aadhaar/);
  expect(() => buildSubmitPayload({ ...base, esi_deduction: true })).toThrow(/esi_number/);
});
