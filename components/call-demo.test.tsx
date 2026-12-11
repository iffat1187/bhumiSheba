import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CallDemo } from "./call-demo";

afterEach(cleanup);

function openTypedDemo() {
  const details = screen.getByText("লিখে নমুনা দেখুন").closest("details");
  if (!details) throw new Error("The written sample must be inside its disclosure.");
  details.open = true;
  return screen.getByRole("textbox", { name: "আপনার জমির কাজটি লিখুন" });
}

describe("the sample call", () => {
  it("shows the fictional inheritance conversation and three outcomes", () => {
    render(<CallDemo />);
    expect(screen.getByText("নমুনা কল")).toBeVisible();
    expect(screen.getByText("মায়ের জমিতে আমাদের সবার নাম তুলতে চাই।")).toBeVisible();
    expect(screen.getByText(/ওয়ারিশ সনদ আছে\? যৌথ খতিয়ান চান/)).toBeVisible();
    for (const label of ["প্রযোজ্য কাগজ", "পরের করণীয়", "সরকারি সেবার পথ"]) {
      expect(screen.getByText(label, { exact: true })).toBeVisible();
    }
    expect(screen.getByRole("link", { name: "সরকারি ই-নামজারি নির্দেশিকা" })).toHaveAttribute("href", "https://mutation.land.gov.bd/nirdeshika");
  });

  it("prompts for text when the reply is only whitespace", () => {
    render(<CallDemo />);
    const input = openTypedDemo();
    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "নমুনা প্রশ্ন পাঠান" }));
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveFocus();
    expect(screen.getByRole("alert")).toHaveTextContent("জমির কাজটি লিখে শুরু করুন।");
  });

  it("shows a clarifying question, then resets the input and restores focus", () => {
    render(<CallDemo />);
    const input = openTypedDemo();
    fireEvent.change(input, { target: { value: "  জমির বিষয়ে সাহায্য চাই  " } });
    fireEvent.click(screen.getByRole("button", { name: "নমুনা প্রশ্ন পাঠান" }));
    expect(screen.getByText("জমির বিষয়ে সাহায্য চাই", { exact: true })).toBeVisible();
    expect(screen.getByText(/জমি কোন এলাকায়\?/)).toBeVisible();
    expect(input).toHaveValue("");

    fireEvent.click(screen.getByRole("button", { name: "নমুনা কল আবার দেখুন" }));
    expect(screen.queryByText("জমির বিষয়ে সাহায্য চাই", { exact: true })).not.toBeInTheDocument();
    expect(input).toHaveFocus();
    expect(screen.getByText("মায়ের জমিতে আমাদের সবার নাম তুলতে চাই।")).toBeVisible();
  });
});
