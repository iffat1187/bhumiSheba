import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "./page";
import { generateStaticParams } from "./services/[slug]/page";
import { MobileNavigation } from "@/components/landing-controls";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it.each([
  [undefined, undefined],
  ["false", "+12025550123"],
  ["true", ""],
  ["true", "16122"],
])("promotes the sample unless a verified live number is configured (%s, %s)", (enabled, number) => {
  vi.stubEnv("FERBEX_CALLING_ENABLED", enabled);
  vi.stubEnv("FERBEX_CALLING_NUMBER", number);
  const { container } = render(<Home />);

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("ভূমিসেবা নিয়ে প্রশ্ন? ফোনে বাংলায় জেনে নিন");
  for (const link of screen.getAllByRole("link", { name: "কলের ডেমো দেখুন" })) {
    expect(link).toHaveAttribute("href", "#demo");
  }
  expect(screen.getByRole("region", { name: "FERBEX কলিং এজেন্ট" })).toHaveAttribute("id", "demo");
  expect(container.querySelector('[href^="tel:"]')).not.toBeInTheDocument();
});

it("links to the configured number from the header, hero, feature, and closing CTA", () => {
  vi.stubEnv("FERBEX_CALLING_ENABLED", "true");
  vi.stubEnv("FERBEX_CALLING_NUMBER", " +12025550123 ");
  render(<Home />);

  const buttons = screen.getAllByRole("link", { name: "ফোন করুন" });
  expect(buttons).toHaveLength(4);
  for (const button of buttons) expect(button).toHaveAttribute("href", "tel:+12025550123");
  expect(screen.getAllByRole("link", { name: "+12025550123" })).toHaveLength(2);
  expect(screen.getByRole("button", { name: "ফোন নম্বর কপি করুন" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "কলের ডেমো দেখুন" })).toHaveAttribute("href", "#demo");
});

it("links to each of the 18 distinct prerendered service profiles", () => {
  const { container } = render(<Home />);
  const links = Array.from(container.querySelectorAll<HTMLAnchorElement>("[data-service-profile]"));
  expect(links.map((link) => link.dataset.serviceProfile).sort()).toEqual(
    Array.from({ length: 18 }, (_, index) => "A" + String(index + 1).padStart(2, "0")),
  );
  expect(new Set(links.map((link) => link.getAttribute("href")))).toEqual(
    new Set(generateStaticParams().map(({ slug }) => "/services/" + slug)),
  );
});

it("opens and closes an FAQ answer with its Accordion trigger", () => {
  render(<Home />);
  const trigger = screen.getByRole("button", { name: "আবেদন কোথায় করব?" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText(/প্রযোজ্য সরকারি ওয়েবসাইট বা অফিসে আবেদন করুন/)).toBeVisible();
  fireEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "false");
});

it("exposes real section links when the mobile sheet is open", () => {
  render(<MobileNavigation links={[{ href: "#services", label: "সেবাসমূহ" }]} />);
  fireEvent.click(screen.getByRole("button", { name: "মেনু খুলুন" }));
  expect(screen.getByRole("dialog", { name: "মেনু" })).toBeVisible();
  expect(screen.getByRole("link", { name: "সেবাসমূহ" })).toHaveAttribute("href", "#services");
});
