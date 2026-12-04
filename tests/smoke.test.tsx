import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("test setup", () => {
  it("renders and asserts with jest-dom", () => {
    render(<div data-testid="hello">hello</div>);
    expect(screen.getByTestId("hello")).toBeInTheDocument();
  });
});