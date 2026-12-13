import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CallDemo } from "./call-demo";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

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
    expect(screen.getByText(/ওয়ারিশ সনদ আছে\? সবার নাম একই খতিয়ানে/)).toBeVisible();
    for (const label of ["নমুনা চেকলিস্ট", "পরের করণীয়", "সরকারি সেবার পথ"]) {
      expect(screen.getByText(label, { exact: true })).toBeVisible();
    }
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "সরকারি ই-নামজারি নির্দেশিকা" })).toHaveAttribute("href", "https://mutation.land.gov.bd/nirdeshika");
  });

  it("plays the selected example in stages and offers that service's checklist", async () => {
    vi.useFakeTimers();
    render(<CallDemo />);
    const choice = screen.getByRole("button", { name: "খতিয়ান কোথায় পাব?" });
    const transcript = () => within(screen.getByRole("list", { name: "নমুনা কথোপকথন" }));
    choice.focus();
    fireEvent.click(choice);

    expect(choice).toHaveAttribute("aria-pressed", "true");
    expect(transcript().getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    await act(async () => vi.advanceTimersByTimeAsync(519));
    expect(transcript().getAllByRole("listitem")).toHaveLength(1);
    await act(async () => vi.advanceTimersByTimeAsync(1));
    expect(transcript().getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("তথ্য মিলিয়ে দেখা")).toHaveAttribute("aria-current", "step");
    await act(async () => vi.advanceTimersByTimeAsync(600));
    expect(transcript().getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("status")).toHaveTextContent("প্রাসঙ্গিক সেবা খোঁজা হচ্ছে");
    expect(screen.queryByRole("heading", { name: "নমুনা ফল" })).not.toBeInTheDocument();
    await act(async () => vi.advanceTimersByTimeAsync(720));
    expect(screen.getByRole("status")).toHaveTextContent("নমুনা ফল ও চেকলিস্ট প্রস্তুত।");
    expect(screen.getByRole("checkbox", { name: "জরিপের ধরন" })).toBeVisible();
    expect(screen.getByRole("link", { name: "সেবার বিস্তারিত দেখুন" })).toHaveAttribute("href", "/services/certified-khatian");
    expect(choice).toHaveFocus();
  });

  it("cancels the previous timers when switching, replaying, or skipping", async () => {
    vi.useFakeTimers();
    render(<CallDemo />);
    const transcript = () => within(screen.getByRole("list", { name: "নমুনা কথোপকথন" }));
    const tax = screen.getByRole("button", { name: "দাখিলা কীভাবে পাব?" });
    const replay = screen.getByRole("button", { name: "আবার দেখুন" });

    fireEvent.click(screen.getByRole("button", { name: "খতিয়ান কোথায় পাব?" }));
    await act(async () => vi.advanceTimersByTimeAsync(300));
    fireEvent.click(tax);
    await act(async () => vi.advanceTimersByTimeAsync(220));
    expect(transcript().getAllByRole("listitem")).toHaveLength(1);
    expect(transcript().getByText("ভূমি কর দিয়েছি। দাখিলা কোথায় পাব?")).toBeVisible();

    replay.focus();
    fireEvent.click(replay);
    await act(async () => vi.advanceTimersByTimeAsync(300));
    expect(transcript().getAllByRole("listitem")).toHaveLength(1);
    expect(replay).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: "ফল দেখুন" }));
    const heading = screen.getByRole("heading", { name: "নমুনা ফল" });
    expect(heading).toHaveFocus();
    expect(heading.closest(".demo-body")).toHaveAttribute("data-animate", "false");
    expect(transcript().getAllByRole("listitem")).toHaveLength(3);
    await act(async () => vi.advanceTimersByTimeAsync(2000));
    expect(heading).toHaveFocus();
    expect(tax).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("link", { name: "সেবার বিস্তারিত দেখুন" })).toHaveAttribute("href", "/services/tax-receipt");
  });

  it("preserves checks per question and lets the citizen skip and replay", () => {
    render(<CallDemo />);
    fireEvent.click(screen.getByRole("checkbox", { name: "ওয়ারিশ সনদ" }));
    expect(screen.getByText("১ / ৩ প্রস্তুত")).toBeVisible();
    expect(screen.getByRole("checkbox", { name: "ওয়ারিশ সনদ" })).toBeChecked();

    fireEvent.click(screen.getByRole("button", { name: "দাখিলা কীভাবে পাব?" }));
    fireEvent.click(screen.getByRole("button", { name: "ফল দেখুন" }));
    expect(screen.getByRole("checkbox", { name: "হোল্ডিং নম্বর" })).not.toBeChecked();
    expect(screen.getByRole("link", { name: "সেবার বিস্তারিত দেখুন" })).toHaveAttribute("href", "/services/tax-receipt");

    fireEvent.click(screen.getByRole("button", { name: "নামজারি করব কীভাবে?" }));
    fireEvent.click(screen.getByRole("button", { name: "ফল দেখুন" }));
    expect(screen.getByRole("checkbox", { name: "ওয়ারিশ সনদ" })).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "আবার দেখুন" }));
    fireEvent.click(screen.getByRole("button", { name: "ফল দেখুন" }));
    expect(screen.getByRole("checkbox", { name: "ওয়ারিশ সনদ" })).not.toBeChecked();
    expect(screen.getByText("০ / ৩ প্রস্তুত")).toBeVisible();
  });

  it("shows a different checklist immediately when reduced motion is requested", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<CallDemo />);
    fireEvent.click(screen.getByRole("button", { name: "দাখিলা কীভাবে পাব?" }));
    expect(screen.getByRole("checkbox", { name: "পরিশোধের অর্থবছর" })).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("নমুনা ফল ও চেকলিস্ট প্রস্তুত।");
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

  it("shows a clarifying question, then clears the written sample without moving focus off replay", () => {
    render(<CallDemo />);
    const input = openTypedDemo();
    fireEvent.change(input, { target: { value: "  জমির বিষয়ে সাহায্য চাই  " } });
    fireEvent.click(screen.getByRole("button", { name: "নমুনা প্রশ্ন পাঠান" }));
    expect(screen.getByText("জমির বিষয়ে সাহায্য চাই", { exact: true })).toBeVisible();
    expect(screen.getByText(/জমি কোন এলাকায়\?/)).toBeVisible();
    expect(input).toHaveValue("");

    const replay = screen.getByRole("button", { name: "আবার দেখুন" });
    replay.focus();
    fireEvent.click(replay);
    expect(screen.queryByText("জমির বিষয়ে সাহায্য চাই", { exact: true })).not.toBeInTheDocument();
    expect(replay).toHaveFocus();
    expect(screen.getByText("মায়ের জমিতে আমাদের সবার নাম তুলতে চাই।")).toBeVisible();
  });
});
