import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AccessPage } from "./access-page";

const { getSession, social, signOut } = vi.hoisted(() => ({
  getSession: vi.fn(), social: vi.fn(), signOut: vi.fn(),
}));

vi.mock("@/lib/auth.mts", () => ({ getAuth: () => ({ api: { getSession } }) }));
vi.mock("@/lib/auth-client", () => ({
  authClient: { signIn: { social }, signOut },
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ redirect: (path: string) => { throw new Error(path); } }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

it.each([
  ["bn", "sign-in", "আবারও স্বাগতম", "/sign-up"],
  ["bn", "sign-up", "অ্যাকাউন্ট তৈরি করুন", "/sign-in"],
  ["en", "sign-in", "Welcome back", "/en/sign-up"],
  ["en", "sign-up", "Create your account", "/en/sign-in"],
] as const)("starts Google auth and keeps the language for %s %s", async (locale, mode, heading, other) => {
  social.mockResolvedValue({ data: { redirect: true, url: "https://accounts.google.com/" } });
  render(await AccessPage({ locale, mode }));
  expect(screen.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  expect(screen.getByRole("link", { name: /^(Sign in|Sign up|সাইন ইন করুন|সাইন আপ করুন)$/ })).toHaveAttribute("href", other);
  const button = screen.getByRole("button", { name: /Google/ });
  fireEvent.click(button);
  expect(button).toBeDisabled();
  fireEvent.click(button);
  const prefix = locale === "en" ? "/en" : "";
  expect(social).toHaveBeenCalledExactlyOnceWith({
    provider: "google", callbackURL: prefix + "/agent", errorCallbackURL: prefix + "/" + mode,
  });
});

it("allows retries after cancellation, network errors and provider errors", async () => {
  const params = Promise.resolve({ error: "access_denied" });
  render(await AccessPage({ locale: "en", mode: "sign-up", searchParams: params }));
  expect(screen.getByRole("alert")).toHaveTextContent("cancelled");
  social.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ error: { status: 503 } });
  const button = screen.getByRole("button", { name: "Continue with Google" });
  for (let n = 0; n < 2; n++) {
    fireEvent.click(button);
    await waitFor(() => expect(button).toBeEnabled());
    expect(screen.getByRole("alert")).toHaveTextContent("try again");
  }
  social.mockResolvedValueOnce({ error: { status: 429 } });
  fireEvent.click(button);
  expect(await screen.findByRole("alert")).toHaveTextContent("Wait a moment");
});

it.each([
  ["sign-in", "invalid_code"],
  ["sign-up", "unable_to_get_user_info"],
] as const)("offers a fresh Google redirect after a %s verification failure", async (mode, error) => {
  render(await AccessPage({ locale: "en", mode, searchParams: Promise.resolve({ error }) }));
  expect(screen.getByRole("alert")).toHaveTextContent("couldn’t verify your Google account");
  social.mockResolvedValue({ data: { redirect: true, url: "https://accounts.google.com/" } });
  fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(social).toHaveBeenCalledWith({
    provider: "google", callbackURL: "/en/agent", errorCallbackURL: "/en/" + mode,
  });
});

it("protects the destination and skips both access screens for a signed-in citizen", async () => {
  await expect(AccessPage({ locale: "bn", mode: "agent" })).rejects.toThrow("/sign-in");
  getSession.mockResolvedValue({ user: { email: "citizen@example.com" } });
  for (const mode of ["sign-in", "sign-up"] as const) {
    await expect(AccessPage({ locale: "en", mode })).rejects.toThrow("/en/agent");
  }
  render(await AccessPage({ locale: "en", mode: "agent" }));
  expect(screen.getByText("citizen@example.com")).toBeVisible();
  expect(screen.getByRole("link", { name: "Try the sample call" })).toHaveAttribute("href", "/en#demo");
  signOut.mockResolvedValue({ error: { status: 500 } });
  fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Couldn’t sign out");
});

async function renderAgent(locale: "bn" | "en") {
  getSession.mockResolvedValue({ user: { name: "Test Citizen", email: "citizen@example.com" } });
  render(await AccessPage({ locale, mode: "agent" }));
}

it("opens a muted call preview without microphone access and preserves the chat draft", async () => {
  const getUserMedia = vi.fn();
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia } });
  await renderAgent("en");
  const action = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  expect(screen.getByText(/Your microphone stays off/)).toBeVisible();
  action("Start voice");
  expect(screen.getByRole("log", { name: "Call transcript" })).toHaveTextContent("Sample conversation");
  expect(screen.getByRole("button", { name: "Unmute" })).toBeEnabled();
  expect(screen.getByText("Tap the mic to speak")).toBeVisible();
  action("End");
  expect(screen.getByText("How can I help you?")).toBeVisible();
  action("Type");
  const input = screen.getByRole("textbox");
  expect(screen.queryByRole("button", { name: "Preview message" })).toBeNull();
  expect(screen.getByRole("button", { name: "Dictate message" })).toBeEnabled();
  fireEvent.change(input, { target: { value: "A private draft" } });
  fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
  expect(input).toHaveValue("A private draft");
  action("Open voice preview");
  action("End");
  expect(screen.getByRole("textbox")).toHaveValue("A private draft");
  fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
  expect(screen.getByRole("log")).toHaveTextContent("A private draft");
  expect(screen.getByRole("status")).toHaveTextContent("stays on this page");
  expect(screen.getByRole("textbox")).toHaveValue("");
  action("New chat");
  expect(screen.queryByText("A private draft")).toBeNull();
  expect(screen.getByRole("button", { name: "Start voice" })).toBeVisible();
  expect(getUserMedia).not.toHaveBeenCalled();
  expect(fetch).not.toHaveBeenCalled();
});

it("opens a Bangla sample from the phone controls and resets from the drawer", async () => {
  await renderAgent("bn");
  fireEvent.click(screen.getByRole("button", { name: "নমুনা" }));
  const samples = within(screen.getByRole("dialog"));
  fireEvent.click(samples.getByRole("button", { name: /খতিয়ানের কপি/ }));
  expect(screen.getByRole("link", { name: "খতিয়ান ও সার্টিফায়েড কপি" })).toHaveAttribute("href", "/services/certified-khatian");
  expect(screen.getByRole("link", { name: "View in English" })).toHaveAttribute("href", "/en/agent");
  fireEvent.click(screen.getByRole("button", { name: "মেনু খুলুন" }));
  const menu = within(screen.getByRole("dialog"));
  expect(menu.getByText("citizen@example.com")).toBeVisible();
  fireEvent.click(menu.getByRole("button", { name: "নতুন চ্যাট" }));
  expect(await screen.findByText("কীভাবে সাহায্য করতে পারি?")).toBeVisible();
});

function mockSpeech(prefixed = false) {
  const speech = {
    lang: "", interimResults: false, continuous: false,
    start: vi.fn(), stop: vi.fn(), abort: vi.fn(),
    onstart: vi.fn(), onend: vi.fn(), onerror: vi.fn(), onresult: vi.fn(),
  };
  vi.stubGlobal(prefixed ? "webkitSpeechRecognition" : "SpeechRecognition", class {
    constructor() { return speech; }
  });
  return speech;
}

it("adds repeated spoken turns once, updates interim text and keeps typing separate", async () => {
  const speech = mockSpeech();
  await renderAgent("en");
  const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  const phrase = (transcript: string, isFinal = false) => Object.assign([{ transcript }], { isFinal });
  press("Start voice");
  const log = screen.getByRole("log", { name: "Call transcript" });
  const input = screen.getByRole("textbox");
  fireEvent.change(input, { target: { value: "Keep this draft" } });
  expect(speech.start).not.toHaveBeenCalled();
  press("Unmute");
  expect(speech.continuous).toBe(true);
  expect(speech.lang).toBe("en-US");
  act(() => {
    speech.onstart();
    speech.onresult({ results: [phrase("Find a map")] });
  });
  expect(log).toHaveTextContent("Find a map");
  expect(log).not.toHaveTextContent("Sample conversation");
  expect(screen.getByText("Listening…")).toBeVisible();
  const first = phrase("Find my record", true);
  act(() => speech.onresult({ results: [first, phrase("Which")] }));
  expect(log).not.toHaveTextContent("Find a map");
  act(() => speech.onresult({ results: [first, phrase("Which district?", true)] }));
  expect(within(log).getAllByText("Find my record")).toHaveLength(1);
  expect(log).toHaveTextContent("Which district?");
  press("Mute");
  expect(speech.stop).toHaveBeenCalledOnce();
  act(() => speech.onend());
  expect(screen.queryByText(/No speech detected/)).toBeNull();
  expect(input).toHaveValue("Keep this draft");
  press("Add to transcript");
  expect(log).toHaveTextContent("Keep this draft");
  expect(input).toHaveValue("");
  const next = mockSpeech();
  press("Unmute");
  act(() => next.onstart());
  press("End");
  expect(next.abort).toHaveBeenCalledOnce();
  act(() => next.onresult({ results: [phrase("Late words", true)] }));
  expect(screen.getByRole("log", { name: "Conversation" })).toHaveTextContent("Which district?");
  expect(screen.queryByText("Late words")).toBeNull();
  press("Open voice preview");
  expect(screen.getByRole("log")).toHaveTextContent("Find my record");
  expect(screen.queryByText("Sample conversation")).toBeNull();
});

it("follows the recorded Bangla speakers and stops the sample before dictation", async () => {
  const speech = mockSpeech();
  await renderAgent("bn");
  const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  press("ভয়েস শুরু করুন");
  const player = document.querySelector("audio")!;
  const play = vi.spyOn(player, "play").mockResolvedValue();
  const pause = vi.spyOn(player, "pause").mockImplementation(() => {});
  const log = screen.getByRole("log", { name: "কলের কথোপকথন" });
  expect(play).not.toHaveBeenCalled();
  press("নমুনা কল শুনুন");
  expect(play).toHaveBeenCalledOnce();
  Object.defineProperty(player, "paused", { value: false });
  fireEvent.playing(player);
  fireEvent.timeUpdate(player, { target: { currentTime: 0.8 } });
  expect(log).toHaveTextContent("আসসালামু আলাইকুম।");
  expect(log).not.toHaveTextContent("ওয়ালাইকুম সালাম।");
  expect(screen.getByRole("status")).toHaveTextContent("এজেন্ট কথা বলছেন");
  fireEvent.timeUpdate(player, { target: { currentTime: 4.7 } });
  expect(log).toHaveTextContent("ওয়ালাইকুম সালাম।");
  expect(screen.getByRole("status")).toHaveTextContent("নাগরিক কথা বলছেন");
  expect(speech.start).not.toHaveBeenCalled();
  press("আনমিউট");
  expect(pause).toHaveBeenCalled();
  expect(speech.lang).toBe("bn-BD");
  expect(log).not.toHaveTextContent("আসসালামু আলাইকুম।");
  act(() => speech.onerror({ error: "not-allowed" }));
  expect(screen.getByText(/মাইক্রোফোনের অনুমতি/)).toBeVisible();
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "আমার প্রশ্ন" } });
  fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
  expect(log).toHaveTextContent("আমার প্রশ্ন");
});

it("dictates Bangla into a draft, revises interim words and waits for manual submission", async () => {
  const speech = mockSpeech(true);
  await renderAgent("bn");
  const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  press("লিখুন");
  const input = screen.getByRole("textbox");
  fireEvent.change(input, { target: { value: "আমার" } });
  expect(speech.start).not.toHaveBeenCalled();
  press("মাইকে বলে লিখুন");
  expect(speech.start).toHaveBeenCalledOnce();
  expect(speech.lang).toBe("bn-BD");
  expect(speech.continuous).toBe(false);
  expect(speech.interimResults).toBe(true);
  act(() => {
    speech.onstart();
    speech.onresult({ results: [[{ transcript: "জমি" }]] });
  });
  expect(input).toHaveValue("আমার জমি");
  expect(input).toHaveAttribute("readonly");
  press("থামিয়ে লেখা রাখুন");
  expect(speech.stop).toHaveBeenCalledOnce();
  act(() => {
    speech.onresult({ results: [[{ transcript: "জমির" }], [{ transcript: "খতিয়ান" }]] });
    speech.onend();
  });
  expect(input).toHaveValue("আমার জমির খতিয়ান");
  expect(input).not.toHaveAttribute("readonly");
  expect(screen.queryByRole("log")).toBeNull();
  fireEvent.change(input, { target: { value: "আমার জমির খতিয়ান কোথায় পাব?" } });
  press("মেসেজের প্রিভিউ দেখুন");
  expect(screen.getByRole("log")).toHaveTextContent("আমার জমির খতিয়ান কোথায় পাব?");
});

it("discards late recognition results on cancel, page exit and new chat", async () => {
  await renderAgent("en");
  const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  press("Type");
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Keep this" } });
  for (const exit of ["cancel", "escape", "pagehide", "new"]) {
    const speech = mockSpeech();
    press("Dictate message");
    expect(speech.lang).toBe("en-US");
    act(() => speech.onstart());
    if (exit === "cancel") press("Cancel dictation");
    if (exit === "escape") fireEvent.keyDown(document, { key: "Escape" });
    if (exit === "pagehide") fireEvent(window, new Event("pagehide"));
    if (exit === "new") press("New chat");
    expect(speech.abort).toHaveBeenCalledOnce();
    act(() => {
      speech.onresult({ results: [[{ transcript: "discard" }]] });
      speech.onend();
    });
    if (exit !== "new") expect(screen.getByRole("textbox")).toHaveValue("Keep this");
  }
});

it("keeps typing available after unsupported dictation, permission denial or no speech", async () => {
  await renderAgent("en");
  fireEvent.click(screen.getByRole("button", { name: "Type" }));
  const mic = screen.getByRole("button", { name: "Dictate message" });
  fireEvent.click(mic);
  expect(screen.getByText(/Dictation is unavailable/)).toBeVisible();
  const speech = mockSpeech();
  fireEvent.click(mic);
  act(() => speech.onerror({ error: "not-allowed" }));
  expect(screen.getByText(/Allow microphone access/)).toBeVisible();
  fireEvent.click(mic);
  act(() => speech.onend());
  expect(screen.getByText(/No speech detected/)).toBeVisible();
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Still works" } });
  expect(screen.getByRole("button", { name: "Preview message" })).toBeEnabled();
});

it("stops a long dictation and releases the microphone if the browser stalls", async () => {
  vi.useFakeTimers();
  const speech = mockSpeech();
  await renderAgent("en");
  fireEvent.click(screen.getByRole("button", { name: "Type" }));
  fireEvent.click(screen.getByRole("button", { name: "Dictate message" }));
  act(() => speech.onstart());
  act(() => { vi.advanceTimersByTime(60000); });
  expect(speech.stop).toHaveBeenCalledOnce();
  act(() => { vi.advanceTimersByTime(8000); });
  expect(speech.abort).toHaveBeenCalledOnce();
  expect(screen.getByText(/Dictation timed out/)).toBeVisible();
  expect(screen.getByRole("textbox")).not.toHaveAttribute("readonly");
});
