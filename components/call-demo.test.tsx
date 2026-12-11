import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CallDemo } from "./call-demo";

afterEach(cleanup);

describe("the sample call", () => {
  it("ignores replies made up of whitespace", () => {
    render(<CallDemo />);
    const input = screen.getByRole("textbox", { name: "Reply as the caller" });
    const send = screen.getByRole("button", { name: "Send sample reply" });

    expect(send).toBeDisabled();
    fireEvent.change(input, { target: { value: "   " } });
    expect(send).toBeDisabled();
    const form = input.closest("form");
    if (!form) throw new Error("The reply must be inside its form.");
    fireEvent.submit(form);
    expect(screen.queryByRole("list", { name: "Latest reply" })).not.toBeInTheDocument();
  });

  it("shows the reply and next step, then resets and restores focus", () => {
    render(<CallDemo />);
    const input = screen.getByRole("textbox", { name: "Reply as the caller" });

    fireEvent.change(input, { target: { value: "  Thursday afternoon  " } });
    fireEvent.click(screen.getByRole("button", { name: "Send sample reply" }));
    expect(screen.getByText("Thursday afternoon", { exact: true })).toBeInTheDocument();
    expect(screen.getByText(/team can follow up to confirm/)).toBeInTheDocument();
    expect(input).toHaveValue("");

    fireEvent.click(screen.getByRole("button", { name: "Reset sample call" }));
    expect(screen.queryByRole("list", { name: "Latest reply" })).not.toBeInTheDocument();
    expect(input).toHaveFocus();
  });
});
