import { describe, it, expect } from "vitest";
import {
  validatePanNumber,
  validateTanNumber,
  validateIfscCode,
  validatePhoneNumber,
  validatePincode,
  validateAccountNumber,
  validateEsiNumber,
  validateRequiredString,
  validateOptionalString,
  validateNumber,
  validateBoolean,
  validateDateString,
  validateEnum,
  buildSubmitPayload,
} from "./org-submit";

describe("org-submit validation helpers", () => {
  describe("validatePanNumber", () => {
    it("uppercases valid PAN and returns it", () => {
      expect(validatePanNumber("abcde1234f")).toBe("ABCDE1234F");
      expect(validatePanNumber("ABCDE1234F")).toBe("ABCDE1234F");
    });

    it("returns undefined for invalid PAN format", () => {
      expect(validatePanNumber("abcde1234")).toBeUndefined();
      expect(validatePanNumber("abcde1234fg")).toBeUndefined();
      expect(validatePanNumber("1234567890")).toBeUndefined();
    });

    it("returns undefined for empty/whitespace/missing", () => {
      expect(validatePanNumber("")).toBeUndefined();
      expect(validatePanNumber("   ")).toBeUndefined();
      expect(validatePanNumber(undefined)).toBeUndefined();
      expect(validatePanNumber(null)).toBeUndefined();
    });
  });

  describe("validateTanNumber", () => {
    it("uppercases valid TAN and returns it", () => {
      expect(validateTanNumber("abcd12345e")).toBe("ABCD12345E");
      expect(validateTanNumber("ABCD12345E")).toBe("ABCD12345E");
    });

    it("returns undefined for invalid TAN format", () => {
      expect(validateTanNumber("abcd12345")).toBeUndefined();
      expect(validateTanNumber("abcd12345ef")).toBeUndefined();
    });

    it("returns undefined for empty/whitespace/missing", () => {
      expect(validateTanNumber("")).toBeUndefined();
      expect(validateTanNumber(undefined)).toBeUndefined();
    });
  });

  describe("validateIfscCode", () => {
    it("uppercases valid IFSC and returns it", () => {
      expect(validateIfscCode("sbin0001234")).toBe("SBIN0001234");
      expect(validateIfscCode("SBIN0001234")).toBe("SBIN0001234");
    });

    it("returns undefined for invalid IFSC format", () => {
      expect(validateIfscCode("SBIN001234")).toBeUndefined();
      expect(validateIfscCode("SBIN00012345")).toBeUndefined();
    });

    it("returns undefined for empty/whitespace/missing", () => {
      expect(validateIfscCode("")).toBeUndefined();
      expect(validateIfscCode(undefined)).toBeUndefined();
    });
  });

  describe("validatePhoneNumber", () => {
    it("returns 10-digit number", () => {
      expect(validatePhoneNumber("9876543210")).toBe("9876543210");
      expect(validatePhoneNumber(" 9876543210 ")).toBe("9876543210");
    });

    it("returns undefined for non-10-digit", () => {
      expect(validatePhoneNumber("987654321")).toBeUndefined();
      expect(validatePhoneNumber("98765432101")).toBeUndefined();
      expect(validatePhoneNumber("98765abcde")).toBeUndefined();
    });
  });

  describe("validatePincode", () => {
    it("returns 6-digit pincode", () => {
      expect(validatePincode("400001")).toBe("400001");
    });

    it("returns undefined for non-6-digit", () => {
      expect(validatePincode("40000")).toBeUndefined();
      expect(validatePincode("4000011")).toBeUndefined();
    });
  });

  describe("validateAccountNumber", () => {
    it("returns 9-18 digit account number", () => {
      expect(validateAccountNumber("123456789")).toBe("123456789");
      expect(validateAccountNumber("123456789012345678")).toBe("123456789012345678");
    });

    it("returns undefined for out-of-range", () => {
      expect(validateAccountNumber("12345678")).toBeUndefined();
      expect(validateAccountNumber("1234567890123456789")).toBeUndefined();
    });
  });

  describe("validateEsiNumber", () => {
    it("returns 10-digit ESI number", () => {
      expect(validateEsiNumber("1234567890")).toBe("1234567890");
    });

    it("returns undefined for non-10-digit", () => {
      expect(validateEsiNumber("123456789")).toBeUndefined();
      expect(validateEsiNumber("12345678901")).toBeUndefined();
    });
  });

  describe("validateRequiredString", () => {
    it("trims and returns non-empty string", () => {
      expect(validateRequiredString("  hello  ")).toBe("hello");
    });

    it("returns undefined for empty/whitespace/missing", () => {
      expect(validateRequiredString("")).toBeUndefined();
      expect(validateRequiredString("   ")).toBeUndefined();
      expect(validateRequiredString(undefined)).toBeUndefined();
      expect(validateRequiredString(null)).toBeUndefined();
    });
  });

  describe("validateOptionalString", () => {
    it("trims and returns non-empty string", () => {
      expect(validateOptionalString("  hello  ")).toBe("hello");
    });

    it("returns undefined for empty/whitespace/missing", () => {
      expect(validateOptionalString("")).toBeUndefined();
      expect(validateOptionalString("   ")).toBeUndefined();
      expect(validateOptionalString(undefined)).toBeUndefined();
      expect(validateOptionalString(null)).toBeUndefined();
    });
  });

  describe("validateNumber", () => {
    it("returns valid number", () => {
      expect(validateNumber(42)).toBe(42);
      expect(validateNumber("42")).toBe(42);
      expect(validateNumber(3.14)).toBe(3.14);
    });

    it("returns undefined for NaN/non-numeric", () => {
      expect(validateNumber("abc")).toBeUndefined();
      expect(validateNumber(undefined)).toBeUndefined();
      expect(validateNumber(null)).toBeUndefined();
    });
  });

  describe("validateBoolean", () => {
    it("returns true for true-like values", () => {
      expect(validateBoolean(true)).toBe(true);
      expect(validateBoolean("true")).toBe(true);
      expect(validateBoolean("TRUE")).toBe(true);
    });

    it("returns false for false-like values", () => {
      expect(validateBoolean(false)).toBe(false);
      expect(validateBoolean("false")).toBe(false);
      expect(validateBoolean("FALSE")).toBe(false);
    });

    it("returns undefined for other values", () => {
      expect(validateBoolean("yes")).toBeUndefined();
      expect(validateBoolean(1)).toBeUndefined();
      expect(validateBoolean(undefined)).toBeUndefined();
    });
  });

  describe("validateDateString", () => {
    it("returns valid ISO date string", () => {
      expect(validateDateString("2024-01-15")).toBe("2024-01-15");
      expect(validateDateString("2024-01-15T10:30:00Z")).toBe("2024-01-15T10:30:00Z");
    });

    it("returns undefined for invalid date", () => {
      expect(validateDateString("not-a-date")).toBeUndefined();
      expect(validateDateString("")).toBeUndefined();
      expect(validateDateString(undefined)).toBeUndefined();
    });
  });

  describe("validateEnum", () => {
    it("returns value if in allowed list", () => {
      expect(validateEnum("active", ["active", "inactive"] as const)).toBe("active");
      expect(validateEnum("inactive", ["active", "inactive"] as const)).toBe("inactive");
    });

    it("returns undefined if not in allowed list", () => {
      expect(validateEnum("pending", ["active", "inactive"] as const)).toBeUndefined();
      expect(validateEnum("", ["active", "inactive"] as const)).toBeUndefined();
      expect(validateEnum(undefined, ["active", "inactive"] as const)).toBeUndefined();
    });
  });
});

describe("buildSubmitPayload", () => {
  const minimalDraft = {
    company_name: "Test Company",
    state: "MH",
    pan_number: "ABCDE1234F",
    pf_number: "MH12345",
    esi_number: "1234567890",
  };

  it("builds payload with only required fields", () => {
    const payload = buildSubmitPayload(minimalDraft);

    expect(payload.company_name).toBe("Test Company");
    expect(payload.state).toBe("MH");
    expect(payload.pan_number).toBe("ABCDE1234F");
    expect(payload.pf_number).toBe("MH12345");
    expect(payload.esi_number).toBe("1234567890");
    expect(Object.keys(payload).length).toBe(5);
  });

  it("includes optional fields when provided and valid", () => {
    const draft = {
      ...minimalDraft,
      address: "123 Main St",
      email: "test@example.com",
      phone_number: "9876543210",
      pincode: "400001",
      status: "active",
      bank_name: "HDFC Bank",
      ifsc_code: "HDFC0001234",
      account_number: "1234567890",
      tan_number: "ABCD12345E",
    };

    const payload = buildSubmitPayload(draft);

    expect(payload.address).toBe("123 Main St");
    expect(payload.email).toBe("test@example.com");
    expect(payload.phone_number).toBe("9876543210");
    expect(payload.pincode).toBe("400001");
    expect(payload.status).toBe("active");
    expect(payload.bank_name).toBe("HDFC Bank");
    expect(payload.ifsc_code).toBe("HDFC0001234");
    expect(payload.account_number).toBe("1234567890");
    expect(payload.tan_number).toBe("ABCD12345E");
  });

  it("uppercases PAN/TAN/IFSC before including", () => {
    const draft = {
      ...minimalDraft,
      pan_number: "abcde1234f",
      tan_number: "abcd12345e",
      ifsc_code: "hdfc0001234",
    };

    const payload = buildSubmitPayload(draft);

    expect(payload.pan_number).toBe("ABCDE1234F");
    expect(payload.tan_number).toBe("ABCD12345E");
    expect(payload.ifsc_code).toBe("HDFC0001234");
  });

  it("omits empty strings, NaN, and invalid values", () => {
    const draft = {
      ...minimalDraft,
      address: "",
      phone_number: "123", // invalid - not 10 digits
      pincode: "abc", // invalid
      min_wage_limit: NaN,
      bonus_percent: "not-a-number",
    };

    const payload = buildSubmitPayload(draft);

    expect("address" in payload).toBe(false);
    expect("phone_number" in payload).toBe(false);
    expect("pincode" in payload).toBe(false);
    expect("min_wage_limit" in payload).toBe(false);
    expect("bonus_percent" in payload).toBe(false);
  });

  it("throws on missing required field", () => {
    const draft = { ...minimalDraft, company_name: undefined };

    expect(() => buildSubmitPayload(draft)).toThrow("company_name is required");
  });

  it("throws on empty required field", () => {
    const draft = { ...minimalDraft, state: "   " };

    expect(() => buildSubmitPayload(draft)).toThrow("state is required");
  });

  it("throws on invalid required PAN", () => {
    const draft = { ...minimalDraft, pan_number: "invalid" };

    expect(() => buildSubmitPayload(draft)).toThrow("pan_number is required");
  });

  it("throws on invalid required PF number", () => {
    const draft = { ...minimalDraft, pf_number: "" };

    expect(() => buildSubmitPayload(draft)).toThrow("pf_number is required");
  });

  it("throws on invalid required ESI number", () => {
    const draft = { ...minimalDraft, esi_number: "123" };

    expect(() => buildSubmitPayload(draft)).toThrow("esi_number is required");
  });

  it("validates enum fields and omits invalid ones", () => {
    const draft = {
      ...minimalDraft,
      status: "invalid_status",
      est_type: "Factory",
      company_view: "Branch",
    };

    const payload = buildSubmitPayload(draft);

    expect("status" in payload).toBe(false);
    expect(payload.est_type).toBe("Factory");
    expect(payload.company_view).toBe("Branch");
  });

  it("validates boolean fields", () => {
    const draft = {
      ...minimalDraft,
      professional_tax: true,
      it_auto: "false",
      esi_on_ot: "TRUE",
      pt_as_per_employee_state: "not-a-boolean",
    };

    const payload = buildSubmitPayload(draft);

    expect(payload.professional_tax).toBe(true);
    expect(payload.it_auto).toBe(false);
    expect(payload.esi_on_ot).toBe(true);
    expect("pt_as_per_employee_state" in payload).toBe(false);
  });

  it("validates number fields with bounds", () => {
    const draft = {
      ...minimalDraft,
      min_wage_limit: 15000,
      bonus_percent: 8.33,
      bonus_limit: 7000,
      ot_ratio: 2,
      pension_ac10: 100,
      ac2: 50,
      ac21: 0,
      ac22: 1.16,
    };

    const payload = buildSubmitPayload(draft);

    expect(payload.min_wage_limit).toBe(15000);
    expect(payload.bonus_percent).toBe(8.33);
    expect(payload.bonus_limit).toBe(7000);
    expect(payload.ot_ratio).toBe(2);
    expect(payload.pension_ac10).toBe(100);
    expect(payload.ac2).toBe(50);
    expect(payload.ac21).toBe(0);
    expect(payload.ac22).toBe(1.16);
  });

  it("validates date fields", () => {
    const draft = {
      ...minimalDraft,
      pf_start_date: "2024-01-01",
      esi_start_date: "2024-02-15T00:00:00Z",
    };

    const payload = buildSubmitPayload(draft);

    expect(payload.pf_start_date).toBe("2024-01-01");
    expect(payload.esi_start_date).toBe("2024-02-15T00:00:00Z");
  });

  it("omits unknown keys not in whitelist", () => {
    const draft = {
      ...minimalDraft,
      unknown_field: "should not appear",
      another_unknown: 123,
    };

    const payload = buildSubmitPayload(draft);

    expect("unknown_field" in payload).toBe(false);
    expect("another_unknown" in payload).toBe(false);
  });
});