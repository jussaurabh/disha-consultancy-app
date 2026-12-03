import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FilterBar, SearchInput, FilterSelect, FilterSwitch } from "@/components/ui/filter-bar";

describe("FilterBar (composable)", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders left and right slots", () => {
    render(
      <FilterBar
        left={<span data-testid="left">Left Content</span>}
        right={<span data-testid="right">Right Content</span>}
      />
    );
    expect(screen.getByTestId("left")).toBeInTheDocument();
    expect(screen.getByTestId("right")).toBeInTheDocument();
  });

  it("applies the shared gutter with px-4 md:px-6", () => {
    const { container } = render(
      <FilterBar left={<div />} right={<div />} />
    );
    const root = container.querySelector('[data-slot="filter-bar"]')!;
    expect(root).toHaveClass("px-4", "md:px-6");
  });
});

describe("SearchInput", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders with placeholder", () => {
    render(<SearchInput placeholder="Search…" />);
    expect(screen.getByPlaceholderText("Search…")).toBeInTheDocument();
  });

  it("accepts and displays value", () => {
    render(<SearchInput value="test" onChange={() => {}} />);
    expect(screen.getByDisplayValue("test")).toBeInTheDocument();
  });

  it("calls onChange when typing", async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();
    render(<SearchInput value="" onChange={handleChange} />);
    const input = screen.getByPlaceholderText("Search…");
    await user.type(input, "hello");
    expect(handleChange).toHaveBeenCalledWith("hello");
  });
});

describe("FilterSelect", () => {
  afterEach(() => {
    cleanup();
  });

  const options = [
    { value: "", label: "All" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  it("renders with placeholder when no value", () => {
    render(<FilterSelect options={options} placeholder="Select…" />);
    expect(screen.getByText("Select…")).toBeInTheDocument();
  });

  it("renders selected label when value is set", () => {
    render(<FilterSelect options={options} value="active" placeholder="Select…" />);
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("shows accent dot when hasDot is true", () => {
    const { container } = render(
      <FilterSelect options={options} value="active" hasDot />
    );
    const dot = container.querySelector(".rounded-full.bg-accent");
    expect(dot).not.toBeNull();
  });
});

describe("FilterSwitch", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders label and switch", () => {
    render(<FilterSwitch label="Show archived" />);
    expect(screen.getByText("Show archived")).toBeInTheDocument();
    expect(screen.getByRole("switch")).toBeInTheDocument();
  });

  it("calls onCheckedChange when toggled", async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();
    render(<FilterSwitch label="Show archived" checked={false} onCheckedChange={handleChange} />);
    const switchEl = screen.getByRole("switch");
    await user.click(switchEl);
    expect(handleChange).toHaveBeenCalledWith(true);
  });
});