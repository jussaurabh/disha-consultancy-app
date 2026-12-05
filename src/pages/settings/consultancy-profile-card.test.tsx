/// <reference types="@testing-library/jest-dom" />
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ConsultancyProfileCard,
  type ConsultancyData,
} from "./consultancy-profile-card";

const consultancy: ConsultancyData = {
  name: "Disha Consultancy LLP",
  gstin: "29ABCDE1234F1Z5",
  address: "4th Floor, Prestige Towers, MG Road, Bengaluru 560001",
  supportEmail: "support@dishaconsultancy.in",
  website: "dishaconsultancy.in",
};

afterEach(() => {
  cleanup();
});

describe("ConsultancyProfileCard", () => {
  it("renders all five rows with the mock values", () => {
    render(<ConsultancyProfileCard consultancy={consultancy} onSave={vi.fn()} />);

    expect(screen.getByText("Consultancy profile")).toBeInTheDocument();
    expect(screen.getByText("Consultancy name")).toBeInTheDocument();
    expect(screen.getByText("Disha Consultancy LLP")).toBeInTheDocument();
    expect(screen.getByText("GSTIN")).toBeInTheDocument();
    expect(screen.getByText("29ABCDE1234F1Z5")).toBeInTheDocument();
    expect(screen.getByText("Registered address")).toBeInTheDocument();
    expect(
      screen.getByText("4th Floor, Prestige Towers, MG Road, Bengaluru 560001"),
    ).toBeInTheDocument();
    expect(screen.getByText("Support email")).toBeInTheDocument();
    expect(screen.getByText("support@dishaconsultancy.in")).toBeInTheDocument();
    expect(screen.getByText("Website")).toBeInTheDocument();
    expect(screen.getByText("dishaconsultancy.in")).toBeInTheDocument();
  });

  it("edits only name, GSTIN and address, keeping Support email and Website read-only", async () => {
    render(<ConsultancyProfileCard consultancy={consultancy} onSave={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));

    expect(
      screen.getByRole("textbox", { name: "Consultancy name" }),
    ).toHaveValue("Disha Consultancy LLP");
    expect(screen.getByRole("textbox", { name: "GSTIN" })).toHaveValue(
      "29ABCDE1234F1Z5",
    );
    expect(
      screen.getByRole("textbox", { name: "Registered address" }),
    ).toHaveValue("4th Floor, Prestige Towers, MG Road, Bengaluru 560001");
    expect(screen.getByText("support@dishaconsultancy.in")).toBeInTheDocument();
    expect(screen.getByText("dishaconsultancy.in")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Edit" }),
    ).not.toBeInTheDocument();
  });

  it("keeps edit mode with an error when the GSTIN is not 15 chars", async () => {
    render(<ConsultancyProfileCard consultancy={consultancy} onSave={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    const gstinInput = screen.getByRole("textbox", { name: "GSTIN" });
    await userEvent.clear(gstinInput);
    await userEvent.type(gstinInput, "29ABCDE1234F1Z");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(gstinInput).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="form-message"]'),
    ).not.toBeNull();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("saves valid values, exits edit mode and shows the new values", async () => {
    const onSave = vi.fn();
    render(<ConsultancyProfileCard consultancy={consultancy} onSave={onSave} />);

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    const nameInput = screen.getByRole("textbox", { name: "Consultancy name" });
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "Disha Consulting LLP");
    const gstinInput = screen.getByRole("textbox", { name: "GSTIN" });
    await userEvent.clear(gstinInput);
    await userEvent.type(gstinInput, "29ABCDE1234F1Z6");
    const addressInput = screen.getByRole("textbox", {
      name: "Registered address",
    });
    await userEvent.clear(addressInput);
    await userEvent.type(addressInput, "5th Floor, Prestige Towers, MG Road");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith({
      name: "Disha Consulting LLP",
      gstin: "29ABCDE1234F1Z6",
      address: "5th Floor, Prestige Towers, MG Road",
    });
    expect(
      screen.queryByRole("button", { name: "Save" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Disha Consulting LLP")).toBeInTheDocument();
    expect(screen.getByText("29ABCDE1234F1Z6")).toBeInTheDocument();
    expect(
      screen.getByText("5th Floor, Prestige Towers, MG Road"),
    ).toBeInTheDocument();
    expect(screen.getByText("support@dishaconsultancy.in")).toBeInTheDocument();
    expect(screen.getByText("dishaconsultancy.in")).toBeInTheDocument();
  });

  it("restores previous values on cancel", async () => {
    render(<ConsultancyProfileCard consultancy={consultancy} onSave={vi.fn()} />);

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    const nameInput = screen.getByRole("textbox", { name: "Consultancy name" });
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "Temporary LLP");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.getByText("Disha Consultancy LLP")).toBeInTheDocument();
    expect(screen.queryByText("Temporary LLP")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(
      screen.getByRole("textbox", { name: "Consultancy name" }),
    ).toHaveValue("Disha Consultancy LLP");
  });
});
