import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import Home from "./page";

afterEach(cleanup);

it("leads with the calling agent and links to the demo and call flow", () => {
  render(<Home />);

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/give every call a clear next step/i);
  expect(screen.getByRole("link", { name: "Try a sample call" })).toHaveAttribute("href", "#demo");
  expect(screen.getByRole("region", { name: "Sample call" })).toHaveAttribute("id", "demo");
  expect(screen.getByRole("region", { name: "What happens on the call" })).toHaveAttribute("id", "how-it-works");
});
