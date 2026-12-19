import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "./home-page";
import ServicePage, { generateStaticParams } from "./service-page";
import { serviceGroups } from "./ferbex-content";
import { MobileNavigation } from "@/components/landing-controls";
import { SiteHeader } from "@/components/site-header";

const { useSession, signOut } = vi.hoisted(() => ({
  useSession: vi.fn<() => { isPending: boolean; data: { user: { name: string; email: string } } | null }>(
    () => ({ isPending: false, data: null }),
  ),
  signOut: vi.fn(),
}));
vi.mock("@/lib/auth-client", () => ({ authClient: { useSession, signOut } }));

const applicationGuide = "ঘরে বসে প্রস্তুতি নিন, নিজেই আবেদন করুন";
const samplePreparation = "FERBEX-এর নমুনা কলে দেখুন, কীভাবে বাংলায় প্রশ্ন করবেন এবং দরকার হলে জমির এলাকা বা কাগজের কথা জানাবেন।";
const finalCallHeading = "ভূমিসেবা সংক্রান্ত যেকোনো প্রশ্ন আমাদের কাছে করুন।";

afterEach(() => {
  cleanup();
  useSession.mockReset();
  signOut.mockReset();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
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

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("জমি সংক্রান্ত আপনার যত প্রশ্ন, আমাদের বলুন।");
  expect(screen.getByText("কী কাগজ লাগতে পারে, কীভাবে প্রস্তুতি নেবেন আর কোথায় আবেদন করবেন, সহজ বাংলায় জেনে নিন।")).toBeVisible();
  expect(screen.getByRole("link", { name: "১৮টি সেবা দেখুন" })).toHaveAttribute("href", "#services");
  for (const link of screen.getAllByRole("link", { name: "কলের ডেমো দেখুন" })) {
    expect(link).toHaveAttribute("href", "#demo");
  }
  expect(screen.getByRole("region", { name: "FERBEX কলিং এজেন্ট" })).toHaveAttribute("id", "demo");
  expect(within(screen.getByRole("region", { name: applicationGuide })).getByText(samplePreparation)).toBeVisible();
  expect(container.querySelector('[href^="tel:"]')).not.toBeInTheDocument();

  const finalCall = screen.getByRole("region", { name: finalCallHeading });
  expect(finalCall).toHaveAttribute("id", "final-call");
  expect(within(finalCall).getByText("ফোনসেবা চালুর অপেক্ষায় আছে। একটি নমুনা কলে দেখুন, জমির প্রশ্ন থেকে কীভাবে কাগজের তালিকা ও পরের করণীয় জানা যায়।")).toBeVisible();
  expect(within(finalCall).getAllByRole("link")).toHaveLength(1);
  expect(within(finalCall).getByRole("link", { name: "কলের ডেমো দেখুন" })).toHaveAttribute("href", "#demo");
  expect(within(finalCall).queryByRole("button", { name: "ফোন নম্বর কপি করুন" })).not.toBeInTheDocument();

  const faq = within(screen.getByRole("region", { name: "সাধারণ জিজ্ঞাসা" }));
  fireEvent.click(faq.getByRole("button", { name: "কলিং এজেন্টকে কীভাবে ফোন করব?" }));
  expect(faq.getByRole("link", { name: "কলের ডেমো দেখুন" })).toHaveAttribute("href", "#demo");
  expect(faq.queryByRole("link", { name: "ফোন করুন" })).not.toBeInTheDocument();
});

it("starts one welcome player on Bengali demo link clicks and stops it on question selection", () => {
  vi.stubEnv("FERBEX_CALLING_ENABLED", "false");
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
  render(<Home />);
  expect(play).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "কলিং এজেন্টকে কীভাবে ফোন করব?" }));
  const links = screen.getAllByRole("link", { name: "কলের ডেমো দেখুন" });
  for (const link of links) {
    expect(link).toHaveAttribute("href", "#demo");
    expect(fireEvent.click(link)).toBe(true);
  }
  expect(play).toHaveBeenCalledTimes(links.length);
  const player = play.mock.contexts[0] as HTMLAudioElement;
  expect(player.src).toMatch(/\/audio\/bhumi-seba-welcome\.m4a$/);
  expect(play.mock.contexts.every((context) => context === player)).toBe(true);

  const demo = within(screen.getByRole("region", { name: "FERBEX কলিং এজেন্ট" }));
  const choices = within(demo.getByRole("group", { name: "একটি প্রশ্ন বেছে নিন" }));
  for (const [index, label] of ["নামজারি করব কীভাবে?", "খতিয়ান কোথায় পাব?"].entries()) {
    player.currentTime = 4;
    fireEvent.click(links[0]);
    expect(player.currentTime).toBe(0);

    const choice = choices.getByRole("button", { name: label });
    fireEvent.click(choice);
    expect(choice).toHaveAttribute("aria-pressed", "true");
    expect(pause.mock.contexts[index]).toBe(player);
  }
});

it("uses one welcome button to stop and restart the audio started by the demo link", () => {
  vi.stubEnv("FERBEX_CALLING_ENABLED", "false");
  let paused = true;
  let ended = false;
  vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockImplementation(() => paused);
  vi.spyOn(HTMLMediaElement.prototype, "ended", "get").mockImplementation(() => ended);
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
    paused = false;
    ended = false;
    fireEvent.play(this);
    return Promise.resolve();
  });
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) {
    paused = true;
    fireEvent.pause(this);
  });
  render(<Home />);

  const demo = within(screen.getByRole("region", { name: "FERBEX কলিং এজেন্ট" }));
  const control = demo.getByRole("button", { name: "স্বাগতবার্তা শুনুন" });
  fireEvent.click(screen.getAllByRole("link", { name: "কলের ডেমো দেখুন" })[0]);
  const player = play.mock.contexts[0] as HTMLAudioElement;
  expect(demo.getByRole("button", { name: "স্বাগতবার্তা বন্ধ করুন" })).toBe(control);

  player.currentTime = 5;
  control.focus();
  fireEvent.click(control);
  expect(pause.mock.contexts[0]).toBe(player);
  expect(player.currentTime).toBe(0);
  expect(demo.getByRole("button", { name: "স্বাগতবার্তা শুনুন" })).toHaveFocus();

  fireEvent.click(control);
  expect(play.mock.contexts[1]).toBe(player);
  expect(demo.getByRole("button", { name: "স্বাগতবার্তা বন্ধ করুন" })).toBe(control);

  ended = true;
  fireEvent.ended(player);
  expect(demo.getByRole("button", { name: "স্বাগতবার্তা শুনুন" })).toBe(control);
});

it("keeps the demo usable if welcome playback fails and retries from the welcome button", async () => {
  vi.stubEnv("FERBEX_CALLING_ENABLED", "false");
  const play = vi.spyOn(HTMLMediaElement.prototype, "play")
    .mockRejectedValueOnce(new Error("Playback unavailable"))
    .mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
  render(<Home />);

  const link = screen.getAllByRole("link", { name: "কলের ডেমো দেখুন" })[0];
  fireEvent.click(link, { ctrlKey: true });
  expect(play).not.toHaveBeenCalled();
  expect(fireEvent.click(link)).toBe(true);
  await Promise.resolve();

  const options = screen.getByRole("group", { name: "একটি প্রশ্ন বেছে নিন" });
  expect(within(options).getAllByRole("button")).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: "স্বাগতবার্তা শুনুন" }));
  expect(play).toHaveBeenCalledTimes(2);
  expect(play.mock.contexts[1]).toBe(play.mock.contexts[0]);
});

it("tries the welcome on direct Bangla demo entry and lets the existing button retry if autoplay is blocked", async () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, "play")
    .mockRejectedValueOnce(new DOMException("Autoplay blocked", "NotAllowedError"))
    .mockResolvedValue(undefined);
  const url = window.location.href;
  window.history.replaceState(null, "", "/#demo");
  try {
    render(<Home />);
    await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    await act(async () => { await Promise.resolve(); });

    const control = screen.getByRole("button", { name: "স্বাগতবার্তা শুনুন" });
    fireEvent.click(control);
    expect(play).toHaveBeenCalledTimes(2);
    expect(play.mock.contexts[1]).toBe(play.mock.contexts[0]);
  } finally {
    window.history.replaceState(null, "", url);
  }
});

it("places the three regional recordings between the hero and the sample call", () => {
  render(<Home />);

  const hero = screen.getByRole("heading", { level: 1 }).closest("section");
  const regional = screen.getByRole("region", { name: "আপনার মাতৃভাষায় ভূমিসেবা সহায়তা নিন" });
  const demo = screen.getByRole("region", { name: "FERBEX কলিং এজেন্ট" });
  const needs = screen.getByRole("region", { name: "জমির কাজে কোথায় আটকে আছেন?" });
  expect(regional).toHaveAttribute("id", "regional-voices");
  expect(hero?.nextElementSibling).toBe(regional);
  expect(regional.nextElementSibling).toContainElement(demo);
  expect(demo.compareDocumentPosition(needs)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

  const cards = within(regional).getAllByRole("listitem");
  const samples = [
    ["সাধারণ বাংলায় প্রশ্ন ও উত্তর", "সাধারণ বাংলা", "সাধারণ বাংলা", "bangla-to-bangla"],
    ["চাটগাঁইয়ায় প্রশ্ন ও উত্তর", "চাটগাঁইয়া", "চাটগাঁইয়া", "chatgaiya-to-chatgaiya"],
    ["চাটগাঁইয়া প্রশ্ন, সহজ বাংলায় উত্তর", "চাটগাঁইয়া", "সহজ বাংলা", "chatgaiya-to-bangla"],
  ];
  expect(cards).toHaveLength(samples.length);
  for (const [index, [title, citizenLanguage, agentLanguage, file]] of samples.entries()) {
    const card = within(cards[index]);
    expect(card.getByRole("heading", { name: title })).toBeVisible();
    expect(card.getAllByRole("term").map((speaker) => speaker.textContent?.trim())).toEqual(["নাগরিক", "কলিং এজেন্ট"]);
    expect(card.getAllByRole("definition").map((language) => language.textContent)).toEqual([citizenLanguage, agentLanguage]);
    expect(card.getByRole("button", { name: `কল শুনুন — ${title}` })).toBeVisible();
    expect(cards[index].querySelector("audio")).toHaveAttribute("src", `/audio/regional/${file}.mp3`);
    expect(cards[index].querySelector("audio")).toHaveAttribute("preload", "none");
  }
});

function mockCallPlayback() {
  const playing = new Set<HTMLMediaElement>();
  vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockImplementation(function (this: HTMLMediaElement) {
    return !playing.has(this);
  });
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
    playing.add(this);
    fireEvent.play(this);
    fireEvent.playing(this);
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) {
    playing.delete(this);
    fireEvent.pause(this);
  });
  return { playing, play };
}

it("keeps the welcome sample and regional call exclusive, with pause, resume, skip and close", async () => {
  const { playing, play } = mockCallPlayback();
  render(<Home />);
  expect(play).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "স্বাগতবার্তা শুনুন" }));
  const welcome = play.mock.contexts[0] as HTMLAudioElement;
  expect(playing.has(welcome)).toBe(true);

  const trigger = screen.getAllByRole("button", { name: /^কল শুনুন —/ })[0];
  fireEvent.click(trigger);
  const dialog = within(await screen.findByRole("dialog"));
  const player = play.mock.contexts[1] as HTMLAudioElement;
  expect(playing).toEqual(new Set([player]));
  player.currentTime = 0.5;
  fireEvent.timeUpdate(player);
  expect(await dialog.findByText("আসসালামু আলাইকুম।")).toBeVisible();
  expect(dialog.queryByText("ওয়ালাইকুম সালাম।")).not.toBeInTheDocument();
  expect(dialog.getByRole("status")).toHaveTextContent("কলিং এজেন্ট কথা বলছেন");
  player.currentTime = 4.6;
  fireEvent.timeUpdate(player);
  expect(dialog.getByText("ওয়ালাইকুম সালাম।")).toBeVisible();
  expect(dialog.getByRole("status")).toHaveTextContent("নাগরিক কথা বলছেন");
  player.currentTime = 5.4;
  fireEvent.timeUpdate(player);
  expect(dialog.getByRole("status")).toHaveTextContent("কথার বিরতি");

  fireEvent.click(dialog.getByRole("button", { name: "বিরতি দিন" }));
  expect(player.paused).toBe(true);
  fireEvent.click(dialog.getByRole("button", { name: "৫ সেকেন্ড পেছনে যান" }));
  expect(player.currentTime).toBeCloseTo(0.4);
  expect(dialog.queryByText("ওয়ালাইকুম সালাম।")).not.toBeInTheDocument();
  fireEvent.click(dialog.getByRole("button", { name: "৫ সেকেন্ড এগিয়ে যান" }));
  fireEvent.change(dialog.getByRole("combobox"), { target: { value: "0.75" } });
  expect(player.playbackRate).toBe(0.75);
  fireEvent.click(dialog.getByRole("button", { name: "শব্দ বন্ধ করুন" }));
  expect(player.muted).toBe(true);
  fireEvent.click(dialog.getByRole("button", { name: "চালিয়ে যান" }));
  expect(player.currentTime).toBeCloseTo(5.4);
  expect(playing.has(player)).toBe(true);
  fireEvent.click(dialog.getByRole("button", { name: "কল বন্ধ করুন" }));
  expect(playing.size).toBe(0);
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  fireEvent.click(screen.getAllByRole("button", { name: /^কল শুনুন —/ })[1]);
  expect((play.mock.contexts.at(-1) as HTMLAudioElement).src).toMatch(/chatgaiya-to-chatgaiya.mp3$/);
  expect(playing.size).toBe(1);
});

it.each([16, 19, 17])("opens a silent transcript of %i sentences and starts at the chosen sentence", async (count) => {
  const { play } = mockCallPlayback();
  render(<Home />);
  const index = [16, 19, 17].indexOf(count);
  fireEvent.click(screen.getAllByRole("button", { name: /^সংলাপ পড়ুন —/ })[index]);
  const dialog = within(await screen.findByRole("dialog"));
  const lines = await dialog.findAllByRole("button", { name: /এখান থেকে শুনুন/ });
  expect(lines).toHaveLength(count);
  for (const line of lines) {
    expect(line).not.toHaveTextContent(/[০-৯0-9]{2}:[০-৯0-9]{2}/);
    expect(line).toHaveAccessibleName(/এখান থেকে শুনুন$/);
  }
  expect(dialog.getByRole("slider")).toHaveAttribute("aria-valuetext", "০০:০০");
  expect(play).not.toHaveBeenCalled();
  fireEvent.click(lines[3]);
  const player = play.mock.contexts[0] as HTMLAudioElement;
  expect(player.currentTime).toBe([4.36, 4.72, 3.86][index]);
  expect(lines[3]).toHaveAttribute("aria-current", "true");
  fireEvent.click(dialog.getByRole("button", { name: "কথোপকথন" }));
  expect(dialog.getAllByRole("button", { name: /এখান থেকে শুনুন/ })).toHaveLength(4);
});

it("offers retry and replay inside the call dialog, keeping the written transcript available", async () => {
  const { play } = mockCallPlayback();
  play.mockRejectedValueOnce(new Error("Playback unavailable"));
  render(<Home />);
  fireEvent.click(screen.getAllByRole("button", { name: /^কল শুনুন —/ })[0]);
  const dialog = within(await screen.findByRole("dialog"));
  expect(await dialog.findByText("অডিওটি চালু করা যায়নি। আবার চেষ্টা করুন।")).toBeVisible();
  fireEvent.click(dialog.getByRole("button", { name: "পুরো লেখা" }));
  expect(dialog.getByText("ওয়ালাইকুম সালাম।")).toBeVisible();
  fireEvent.click(dialog.getByRole("button", { name: "আবার চেষ্টা করুন" }));
  const player = play.mock.contexts[1] as HTMLAudioElement;
  expect(player).toBe(play.mock.contexts[0]);
  player.currentTime = 49.54;
  fireEvent.ended(player);
  fireEvent.click(dialog.getByRole("button", { name: "আবার শুনুন" }));
  expect(player.currentTime).toBe(0);
  expect(play).toHaveBeenCalledTimes(3);
});

it("places the mission and three actionable needs between the demo and videos", () => {
  const { container } = render(<Home />);
  const headingText = "জমির কাজে কোথায় আটকে আছেন?";
  const mission = "বাংলাদেশের প্রতিটি নাগরিকের জন্য ভূমিসেবার পথ হোক আরও সহজ।";
  const section = screen.getByRole("region", { name: headingText });
  const heading = within(section).getByRole("heading", { name: headingText });

  expect(heading.nextElementSibling).toHaveTextContent(mission);
  expect(screen.getAllByText(mission, { exact: true })).toHaveLength(1);
  expect(container.querySelector("#demo")?.compareDocumentPosition(section)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(section.compareDocumentPosition(container.querySelector("#examples")!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

  const cards = within(section).getAllByRole("listitem");
  expect(cards).toHaveLength(3);
  const expected = [
    ["কোন সেবা লাগবে বুঝতে পারছি না।", "কলের ডেমো দেখুন", "#demo"],
    ["কী কাগজ লাগবে জানি না।", "প্রস্তুতির ধাপ দেখুন", "#how-it-works"],
    ["কোথায় আবেদন করব বুঝতে পারছি না।", "সেবাসমূহ দেখুন", "#services"],
  ];

  expected.forEach(([question, action, href], index) => {
    const card = within(cards[index]);
    expect(card.getByRole("heading", { name: question, level: 3 })).toBeVisible();
    expect(card.getAllByRole("link")).toHaveLength(1);
    expect(card.getByRole("link", { name: action })).toHaveAttribute("href", href);
    expect(container.querySelector(href)).toHaveAttribute("tabindex", "-1");
  });
});

it("links to the configured number from the header, hero, feature, and closing CTA", () => {
  vi.stubEnv("FERBEX_CALLING_ENABLED", "true");
  vi.stubEnv("FERBEX_CALLING_NUMBER", " +12025550123 ");
  render(<Home />);

  const buttons = screen.getAllByRole("link", { name: "ফোন করুন" });
  expect(buttons).toHaveLength(4);
  for (const button of buttons) expect(button).toHaveAttribute("href", "tel:+12025550123");
  expect(screen.getAllByRole("link", { name: "+12025550123" })).toHaveLength(2);
  expect(screen.getAllByRole("button", { name: "ফোন নম্বর কপি করুন" })).toHaveLength(2);
  const finalCall = within(screen.getByRole("region", { name: finalCallHeading }));
  expect(finalCall.getByText("জমির প্রশ্নটি FERBEX কলিং এজেন্টকে বলুন। কী কাগজ লাগতে পারে আর কোথায় যোগাযোগ করবেন, সে বিষয়ে দিকনির্দেশনা পাবেন।")).toBeVisible();
  expect(finalCall.getByRole("link", { name: "ফোন করুন" })).toHaveAttribute("href", "tel:+12025550123");
  const finalNumber = finalCall.getByRole("link", { name: "+12025550123" });
  expect(finalNumber).toHaveAttribute("href", "tel:+12025550123");
  expect(finalNumber.querySelector("bdi")).toHaveAttribute("dir", "ltr");
  expect(finalCall.getByRole("button", { name: "ফোন নম্বর কপি করুন" })).toBeVisible();
  expect(finalCall.queryByRole("link", { name: "কলের ডেমো দেখুন" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "এই প্রশ্নের নমুনা দেখুন" })).toHaveAttribute("href", "#written-demo");
  expect(screen.getByRole("link", { name: "১৮টি সেবা দেখুন" })).toHaveAttribute("href", "#services");
  const guide = within(screen.getByRole("region", { name: applicationGuide }));
  expect(guide.getByText("জমি নিয়ে কী জানতে চান, FERBEX কলিং এজেন্টকে বাংলায় বলুন। প্রয়োজন হলে জমির এলাকা ও আপনার কাছে কী কাগজ আছে, তা জানান।")).toBeVisible();
  expect(guide.queryByText(samplePreparation)).not.toBeInTheDocument();

  const faq = within(screen.getByRole("region", { name: "সাধারণ জিজ্ঞাসা" }));
  fireEvent.click(faq.getByRole("button", { name: "কলিং এজেন্টকে কীভাবে ফোন করব?" }));
  expect(faq.getByRole("link", { name: "ফোন করুন" })).toHaveAttribute("href", "tel:+12025550123");
  expect(faq.queryByRole("link", { name: "কলের ডেমো দেখুন" })).not.toBeInTheDocument();
});

it("orders four preparation and application steps and offers the service catalogue", () => {
  render(<Home />);

  const section = screen.getByRole("region", { name: applicationGuide });
  const guide = within(section);
  const list = guide.getByRole("list");
  const steps = within(list).getAllByRole("listitem");
  expect(section).toHaveAttribute("id", "how-it-works");
  expect(list.tagName).toBe("OL");
  expect(guide.getByText("আপনার প্রস্তুতি").nextElementSibling).toBe(list);
  expect(steps.map((step) => within(step).getByRole("heading", { level: 3 }).textContent)).toEqual([
    "নিজের ভাষায় প্রশ্ন করুন",
    "প্রযোজ্য কাগজ মিলিয়ে নিন",
    "তথ্য দেখে নিজে নিশ্চিত করুন",
    "সরকারি চ্যানেলে আবেদন করুন",
  ]);
  expect(steps.map((step) => step.querySelector(".step-number")?.textContent)).toEqual(["১", "২", "৩", "৪"]);
  expect(within(steps[3]).getByText("সরকারি আবেদন", { exact: true })).toBeVisible();
  expect(within(steps[3]).getByText("আবেদন যাচাই ও সিদ্ধান্তের দায়িত্ব সংশ্লিষ্ট সরকারি কর্তৃপক্ষের।")).toBeVisible();
  expect(guide.getByRole("link", { name: "সেবা বেছে নিন" })).toHaveAttribute("href", "#services");
});

it.each([
  [19, "মায়ের জমিতে আমাদের সবার নাম তুলতে চাই।", "নামজারি করব কীভাবে?", "joint-inheritance"],
  [20, "আমার খতিয়ানের কপি কোথায় পাব?", "খতিয়ান কোথায় পাব?", "certified-khatian"],
  [21, "ভূমি কর দিয়েছি। দাখিলা কোথায় পাব?", "দাখিলা কীভাবে পাব?", "tax-receipt"],
] as const)("opens question %i in the existing demo", (position, question, choice, slug) => {
  render(<Home />);
  const preview = screen.getByRole("region", { name: "নাগরিকের নমুনা প্রশ্ন" });
  const next = within(preview).getByRole("button", { name: "পরের প্রশ্ন" });
  for (let step = 1; step < position; step++) fireEvent.click(next);
  expect(preview.querySelector('blockquote[aria-hidden="false"]')).toHaveTextContent(question);

  fireEvent.click(within(preview).getByRole("link", { name: "এই প্রশ্নের নমুনা দেখুন" }));
  const demo = screen.getByRole("region", { name: "FERBEX কলিং এজেন্ট" });
  expect(demo).toHaveFocus();
  expect(within(demo).getByRole("button", { name: choice })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(within(demo).getByRole("button", { name: "ফল দেখুন" }));
  expect(within(demo).getByRole("heading", { name: "নমুনা ফল" })).toHaveFocus();
  expect(within(demo).getByRole("link", { name: "সেবার বিস্তারিত দেখুন" })).toHaveAttribute("href", "/services/" + slug);
});

it("shows the 18 requested questions first, then the original six, and opens the correct samples", () => {
  render(<Home />);
  const preview = within(screen.getByRole("region", { name: "নাগরিকের নমুনা প্রশ্ন" }));
  const next = preview.getByRole("button", { name: "পরের প্রশ্ন" });
  const open = preview.getByRole("link", { name: "এই প্রশ্নের নমুনা দেখুন" });
  const written = screen.getByText("লিখে নমুনা দেখুন").closest("details")!;
  const questions = [
    "জমির নামজারি করব কীভাবে?",
    "অনলাইনে খতিয়ান পাব কীভাবে?",
    "জমির খাজনা অনলাইনে দেব কীভাবে?",
    "ওয়ারিশি জমির নামজারি করব কীভাবে?",
    "নামজারির আবেদনের অবস্থা দেখব কীভাবে?",
    "মৌজা ম্যাপ কোথায় পাব?",
    "নামজারি করতে কী কী কাগজ লাগবে?",
    "নামজারির সরকারি ফি কত?",
    "নামজারি হতে কত দিন লাগে?",
    "ওয়ারিশ সনদ কোথায় পাব?",
    "খতিয়ানে নাম ভুল থাকলে কী করব?",
    "দাগ নম্বর দিয়ে জমির তথ্য পাব কীভাবে?",
    "জমি কেনার আগে কী কী যাচাই করব?",
    "জমির খাজনা বাকি আছে কি না জানব কীভাবে?",
    "খাজনার রসিদ ডাউনলোড করব কীভাবে?",
    "নামজারির আবেদন বাতিল হলে কী করব?",
    "জমির কাগজ হারিয়ে গেলে কী করব?",
    "ভূমিসেবা নিয়ে অভিযোগ করব কোথায়?",
    "মায়ের জমিতে আমাদের সবার নাম তুলতে চাই।",
    "আমার খতিয়ানের কপি কোথায় পাব?",
    "ভূমি কর দিয়েছি। দাখিলা কোথায় পাব?",
    "দলিল আমার নামে, খতিয়ানে অন্যের নাম—এখন কী করব?",
    "ওয়ারিশি জমি ভাগ না করেও কি নামজারি করা যায়?",
    "যে জমি কিনছি, সেটি নিয়ে মামলা আছে কি না জানব কীভাবে?",
  ];

  for (const [index, question] of questions.entries()) {
    const position = index + 1;
    expect(preview.getByText(position.toLocaleString("bn-BD") + " / ২৪")).toBeVisible();
    expect(preview.getByRole("blockquote")).toHaveTextContent(question);
    expect(open).toHaveAccessibleDescription("“" + question + "”");
    if (position >= 19 && position <= 21) {
      expect(open).toHaveAttribute("href", "#demo");
    } else {
      expect(open).toHaveAttribute("href", "#written-demo");
      fireEvent.click(open);
      expect(written).toHaveAttribute("open");
      expect(written).toHaveFocus();
      expect(written).toHaveTextContent(question);
      expect(written).toHaveTextContent(/নমুনা জিজ্ঞাসা .+\?/);
    }
    fireEvent.click(next);
  }
  expect(preview.getByText("১ / ২৪")).toBeVisible();
  fireEvent.click(preview.getByRole("button", { name: "আগের প্রশ্ন" }));
  expect(preview.getByText("২৪ / ২৪")).toBeVisible();
});

it("auto-swipes every four seconds, restarts the timer after navigation and respects pause", () => {
  vi.useFakeTimers();
  vi.stubGlobal("IntersectionObserver", class {
    constructor(private notify: (entries: Partial<IntersectionObserverEntry>[]) => void) {}
    observe(target: Element) {
      if (target.matches(".question-preview")) {
        this.notify([{ target, isIntersecting: true, intersectionRatio: 1 }]);
      }
    }
    disconnect() {}
  });
  render(<Home />);
  const panel = screen.getByRole("region", { name: "নাগরিকের নমুনা প্রশ্ন" });
  const preview = within(panel);
  fireEvent.pointerOver(panel, { pointerType: "mouse" });
  const tick = () => act(() => { vi.advanceTimersByTime(4000); });
  for (let step = 1; step <= 24; step++) {
    const position = (step % 24 + 1).toLocaleString("bn-BD");
    tick();
    expect(preview.getByText(position + " / ২৪")).toBeVisible();
  }
  act(() => { vi.advanceTimersByTime(3000); });
  fireEvent.click(preview.getByRole("button", { name: "পরের প্রশ্ন" }));
  act(() => { vi.advanceTimersByTime(3999); });
  expect(preview.getByText("২ / ২৪")).toBeVisible();
  act(() => { vi.advanceTimersByTime(1); });
  expect(preview.getByText("৩ / ২৪")).toBeVisible();
  fireEvent.click(preview.getByRole("button", { name: "বিরতি" }));
  fireEvent.click(preview.getByRole("button", { name: "আগের প্রশ্ন" }));
  tick();
  expect(preview.getByText("২ / ২৪")).toBeVisible();
  fireEvent.click(preview.getByRole("button", { name: "চালান" }));
  tick();
  expect(preview.getByText("৩ / ২৪")).toBeVisible();
});

it.each([undefined, "office@example.com?subject=unexpected"])("keeps the footer navigation available without an approved email (%s)", (email) => {
  vi.stubEnv("FERBEX_CONTACT_EMAIL", email);
  render(<Home />);
  const footer = screen.getByRole("contentinfo");
  const content = within(footer);
  expect(content.getByRole("link", { name: "FERBEX পেজের শুরুতে যান" })).toHaveAttribute("href", "#top");
  expect(content.getByText("FERBEX Limited-এর বেসরকারি ভূমিসেবা সহায়তা প্ল্যাটফর্ম")).toBeVisible();
  const links = within(content.getByRole("navigation", { name: "ফুটার নেভিগেশন" })).getAllByRole("link");
  expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
    ["সেবাসমূহ", "#services"],
    ["সাধারণ জিজ্ঞাসা", "#faq"],
    ["সহায়তার পথ", "#support"],
    ["সরকারি ভূমি তথ্য বাতায়ন", "https://land.gov.bd/"],
  ]);
  expect(footer.querySelector('a[href^="mailto:"]')).not.toBeInTheDocument();
  expect(content.queryByText("FERBEX-এর সঙ্গে যোগাযোগ")).not.toBeInTheDocument();
});

it("links the approved public email from the contact area", () => {
  vi.stubEnv("FERBEX_CONTACT_EMAIL", " hello@ferbex.example ");
  render(<Home />);
  const footer = within(screen.getByRole("contentinfo"));
  expect(footer.getByText("FERBEX-এর সঙ্গে যোগাযোগ")).toBeVisible();
  expect(footer.getByRole("link", { name: "hello@ferbex.example" })).toHaveAttribute("href", "mailto:hello@ferbex.example");
  expect(footer.getByRole("link", { name: "সহায়তার পথ" })).toHaveAttribute("href", "#support");
});

it("links to each of the 18 distinct prerendered service profiles", () => {
  const { container } = render(<Home />);
  const catalogue = within(screen.getByRole("region", { name: "১৮টি সেবা, কাজ ধরে খুঁজুন" }));
  const links = Array.from(container.querySelectorAll<HTMLAnchorElement>("[data-service-profile]"));
  expect(links.map((link) => link.dataset.serviceProfile).sort()).toEqual(
    Array.from({ length: 18 }, (_, index) => "A" + String(index + 1).padStart(2, "0")),
  );
  expect(new Set(links.map((link) => link.getAttribute("href")))).toEqual(
    new Set(generateStaticParams().map(({ slug }) => "/services/" + slug)),
  );
  const routesByProfile = new Map(links.map((link) => [link.dataset.serviceProfile, link.getAttribute("href")]));
  expect(routesByProfile.get("A10")).toBe("/services/survey-objection");
  expect(routesByProfile.get("A11")).toBe("/services/land-tax");
  expect(routesByProfile.get("A12")).toBe("/services/tax-receipt");
  expect(routesByProfile.get("A13")).toBe("/services/deed");
  expect(catalogue.getByText("প্রতিটি সেবার পাতায় কী গুছিয়ে নেবেন এবং কোন সরকারি চ্যানেলে যাবেন, তা দেখুন।")).toBeVisible();
  expect(catalogue.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual(serviceGroups.map(({ title }) => title));
  expect(catalogue.getByRole("link", { name: "সাধারণ ভূমি তথ্য ও সহায়তা" })).toHaveAttribute("href", "/services/general-guidance");
  expect(container.querySelector(".service-grid")).toHaveAttribute("data-reveal");
});

it.each([
  ["নামজারি", ["A02", "A03", "A04", "A06"]],
  ["ই-নামজারী", ["A02", "A03", "A04", "A06"]],
  ["খতিয়ান", ["A02", "A03", "A05", "A06", "A07", "A08", "A10"]],
  ["খতিয়ানের কপি", ["A08"]],
  ["পর্চা কপি", ["A08"]],
  ["কর", ["A11", "A12"]],
  ["ভূমি  কর", ["A11", "A12"]],
  ["খাজনা", ["A11", "A12"]],
])("filters the catalogue and keeps matching links when typing %s", (query, expectedProfiles) => {
  render(<Home />);
  const catalogue = within(screen.getByRole("region", { name: "১৮টি সেবা, কাজ ধরে খুঁজুন" }));
  fireEvent.change(catalogue.getByRole("searchbox", { name: "ভূমিসেবা খুঁজুন" }), { target: { value: query } });

  expect(catalogue.getAllByRole("link").map((link) => link.getAttribute("data-service-profile"))).toEqual(expectedProfiles);
  const count = new Intl.NumberFormat("bn-BD").format(expectedProfiles.length);
  expect(catalogue.getByRole("status")).toHaveTextContent("“" + query.replace(/\s+/g, " ") + "” দিয়ে " + count + "টি সেবা পাওয়া গেছে।");
});

it.each(["সার্চ মুছুন", "সব সেবা দেখুন"])("restores all services after an empty search via %s", (action) => {
  render(<Home />);
  const catalogue = within(screen.getByRole("region", { name: "১৮টি সেবা, কাজ ধরে খুঁজুন" }));
  const search = catalogue.getByRole("searchbox", { name: "ভূমিসেবা খুঁজুন" });
  expect(catalogue.queryByRole("button", { name: "সব সেবা দেখুন" })).not.toBeInTheDocument();
  fireEvent.change(search, { target: { value: " পাসপোর্ট নবায়ন " } });
  expect(catalogue.getByRole("status")).toHaveTextContent("“পাসপোর্ট নবায়ন” দিয়ে কোনো সেবা পাওয়া যায়নি।");
  expect(catalogue.getByText("অন্য বানান বা ছোট শব্দ দিয়ে দেখুন, যেমন ‘পর্চা’ বা ‘খাজনা’।")).toBeVisible();
  expect(catalogue.queryByRole("link")).not.toBeInTheDocument();

  fireEvent.click(catalogue.getByRole("button", { name: action }));
  expect(search).toHaveFocus();
  expect(search).toHaveValue("");
  expect(catalogue.getAllByRole("link")).toHaveLength(18);
  expect(catalogue.getByRole("status")).toHaveTextContent("১৮টি সেবা দেখানো হচ্ছে।");
  expect(catalogue.getByRole("link", { name: "সাধারণ ভূমি তথ্য ও সহায়তা" }).closest(".service-grid")).not.toHaveAttribute("data-reveal");
  expect(catalogue.queryByRole("button", { name: "সব সেবা দেখুন" })).not.toBeInTheDocument();
});

it("applies each quick search and reflects the active term in the search box", () => {
  render(<Home />);
  const catalogue = within(screen.getByRole("region", { name: "১৮টি সেবা, কাজ ধরে খুঁজুন" }));
  const quickSearch = within(catalogue.getByRole("group", { name: "দ্রুত সার্চ" }));
  const search = catalogue.getByRole("searchbox", { name: "ভূমিসেবা খুঁজুন" });
  const allServices = quickSearch.getByRole("button", { name: "সব সেবা" });
  expect(quickSearch.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual(["সব সেবা", "নামজারি", "খতিয়ান", "কর"]);
  expect(allServices).toHaveAccessibleDescription("১৮টি সেবা");
  expect(within(allServices).getByText("১৮")).toBeVisible();
  expect(allServices).toHaveAttribute("aria-pressed", "true");

  for (const [term, expectedLink, expectedCount, banglaCount] of [
    ["নামজারি", "হস্তান্তরের পর নামজারি", 4, "৪"],
    ["খতিয়ান", "খতিয়ান ও সার্টিফায়েড কপি", 7, "৭"],
    ["কর", "ভূমি উন্নয়ন কর ও দাখিলা", 2, "২"],
  ] as const) {
    const button = quickSearch.getByRole("button", { name: term });
    expect(button).toHaveAccessibleDescription(banglaCount + "টি সেবা");
    expect(within(button).getByText(banglaCount)).toBeVisible();
    fireEvent.click(button);
    expect(search).toHaveValue(term);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(quickSearch.getAllByRole("button", { pressed: true })).toHaveLength(1);
    expect(catalogue.getByRole("link", { name: expectedLink })).toBeVisible();
    expect(catalogue.getAllByRole("link")).toHaveLength(expectedCount);
  }

  for (const query of ["কর", "পাসপোর্ট"]) {
    fireEvent.change(search, { target: { value: query } });
    expect(allServices).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(allServices);
    expect(search).toHaveValue("");
    expect(quickSearch.getByRole("button", { pressed: true })).toBe(allServices);
    expect(catalogue.getAllByRole("link")).toHaveLength(18);
  }
});

it("shows three videos and their distinct service pages before the Bangla application guide", () => {
  const { container } = render(<Home />);
  const examples = screen.getByRole("region", { name: "ভিন্ন প্রশ্ন, ভিন্ন সেবার পথ" });
  const instructions = screen.getByRole("region", { name: applicationGuide });
  expect(examples.compareDocumentPosition(instructions)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(within(examples).getByText("তিনটি নমুনায় দেখুন, জমির প্রশ্ন থেকে কীভাবে পরের কাজটি জানা যায়।")).toBeVisible();
  expect(within(examples).getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual([
    "মায়ের জমিতে আমাদের সবার নাম তুলতে চাই।",
    "আমার খতিয়ানের কপি কোথায় পাব?",
    "ভূমি কর দিয়েছি। দাখিলা কোথায় পাব?",
  ]);
  expect(within(examples).getAllByText("নমুনা", { exact: true })).toHaveLength(3);
  expect(within(examples).getAllByText("কথোপকথন পড়ুন", { exact: true })).toHaveLength(3);
  const expectedRoutes = ["/services/joint-inheritance", "/services/certified-khatian", "/services/tax-receipt"];
  expect(within(examples).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(expectedRoutes);
  expect(Array.from(examples.querySelectorAll("video source"), (source) => source.getAttribute("src"))).toEqual(
    expectedRoutes.map((href) => href.replace("/services/", "/journeys/") + ".mp4"),
  );
  expect(Array.from(examples.querySelectorAll("video"), (video) => video.getAttribute("poster"))).toEqual(
    expectedRoutes.map((href) => href.replace("/services/", "/journeys/") + ".webp"),
  );
  expect(examples.querySelectorAll("details")).toHaveLength(3);
  expect(container.querySelectorAll("video[autoplay]")).toHaveLength(0);
});

it("starts a sample on request and leaves its transcript and service link usable on playback failure", async () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValueOnce(new Error("Media unavailable"));
  try {
    const { container } = render(<Home />);
    const firstVideo = container.querySelector("video");
    expect(firstVideo).not.toHaveAttribute("controls");
    const trigger = screen.getByRole("button", { name: "উত্তরাধিকার সূত্রে নামজারি ভিডিও চালান" });
    fireEvent.click(trigger);
    expect(play).toHaveBeenCalledOnce();
    expect(firstVideo).toHaveAttribute("controls");
    expect(firstVideo).toHaveFocus();
    const examples = screen.getByRole("region", { name: "ভিন্ন প্রশ্ন, ভিন্ন সেবার পথ" });
    await waitFor(() => expect(within(examples).getByRole("status")).toHaveTextContent("ভিডিওটি চালু করা যায়নি। নিচে কথোপকথন পড়ুন।"));
    const firstCard = within(examples.querySelector(".example-card")! as HTMLElement);
    const transcript = firstCard.getByText("কথোপকথন পড়ুন").closest("details");
    expect(transcript).toBeInTheDocument();
    fireEvent.click(firstCard.getByText("কথোপকথন পড়ুন"));
    expect(transcript).toHaveAttribute("open");
    expect(firstCard.getByText(/সবার নাম একই খতিয়ানে তুলবেন/)).toBeVisible();
    expect(firstCard.getByRole("link", { name: "যৌথ খতিয়ানে নামজারি" })).toHaveAttribute("href", "/services/joint-inheritance");
  } finally {
    play.mockRestore();
  }
});

it("reports a failed media source and keeps the example’s service link", () => {
  render(<Home />);
  const examples = screen.getByRole("region", { name: "ভিন্ন প্রশ্ন, ভিন্ন সেবার পথ" });
  const source = examples.querySelector('source[src="/journeys/tax-receipt.mp4"]')!;
  fireEvent.error(source);
  expect(within(examples).getByRole("status")).toHaveTextContent("ভিডিওটি চালু করা যায়নি।");
  expect(within(examples).getByRole("link", { name: "ভূমি উন্নয়ন কর ও দাখিলা" })).toHaveAttribute("href", "/services/tax-receipt");
});

it("starts with every FAQ answer collapsed and keeps at most one open", () => {
  render(<Home />);
  const faq = within(screen.getByRole("region", { name: "সাধারণ জিজ্ঞাসা" }));
  expect(faq.getAllByRole("button", { expanded: false }).map((button) => button.textContent)).toEqual([
    "কলিং এজেন্টকে কীভাবে ফোন করব?",
    "ডেমোতে কি মাইক্রোফোন বা নথি লাগবে?",
    "আবেদন কোথায় করব?",
    "ঘরে বসে কি নিজেই আবেদন করতে পারব?",
    "সেবার তথ্য কোথা থেকে এসেছে, কীভাবে বুঝব?",
    "ভূমি কর বা দাখিলা সম্পর্কে কী জানতে পারব?",
    "নিজের যোগ করা আবেদন নম্বর কীভাবে দেখব?",
    "কোন সেবা লাগবে বুঝতে না পারলে কোথায় সাহায্য পাব?",
  ]);
  expect(faq.queryByRole("link")).not.toBeInTheDocument();

  const application = faq.getByRole("button", { name: "আবেদন কোথায় করব?" });
  const preparation = faq.getByRole("button", { name: "ঘরে বসে কি নিজেই আবেদন করতে পারব?" });
  fireEvent.click(application);
  expect(faq.getAllByRole("button", { expanded: true })).toEqual([application]);
  expect(faq.getByText(/সেবার পাতায় দেওয়া সংশ্লিষ্ট সরকারি পোর্টালে বা অফিসে আবেদন করুন/)).toBeVisible();
  expect(faq.getByRole("link", { name: "সেবার তালিকা দেখুন" })).toHaveAttribute("href", "#services");

  fireEvent.click(preparation);
  expect(faq.getAllByRole("button", { expanded: true })).toEqual([preparation]);
  expect(faq.queryByRole("link", { name: "সেবার তালিকা দেখুন" })).not.toBeInTheDocument();
  expect(faq.getByRole("link", { name: "প্রস্তুতির ধাপ দেখুন" })).toHaveAttribute("href", "#how-it-works");

  fireEvent.click(preparation);
  expect(faq.queryByRole("button", { expanded: true })).not.toBeInTheDocument();
  expect(faq.queryByRole("link")).not.toBeInTheDocument();
});

it.each([
  ["bn", "সাধারণ জিজ্ঞাসা", "ভূমি কর বা দাখিলা সম্পর্কে কী জানতে পারব?", "ভূমি উন্নয়ন কর ও দাখিলা", "কোন সেবা লাগবে বুঝতে না পারলে কোথায় সাহায্য পাব?", "সাধারণ ভূমি সহায়তা", ""],
  ["en", "Frequently asked questions", "What can I learn about land tax or receipts?", "Land development tax and receipts", "Where can I get help choosing a service?", "general land guidance", "/en"],
] as const)("links to the tax and general guidance profile from the %s FAQ", (locale, heading, tax, taxLink, help, helpLink, prefix) => {
  render(<Home locale={locale} />);
  const faq = within(screen.getByRole("region", { name: heading }));
  fireEvent.click(faq.getByRole("button", { name: tax }));
  expect(faq.getByRole("link", { name: taxLink })).toHaveAttribute("href", `${prefix}/services/tax-receipt`);
  fireEvent.click(faq.getByRole("button", { name: help }));
  expect(faq.getByRole("link", { name: helpLink })).toHaveAttribute("href", `${prefix}/services/general-guidance`);
});

it.each([
  ["bn", "", "সাইন ইন", "সাইন আপ", "মেনু খুলুন"],
  ["en", "/en", "Sign in", "Sign up", "Open menu"],
] as const)("links to both %s citizen entry pages in the header and mobile menu", (locale, base, login, register, menu) => {
  render(<SiteHeader home locale={locale} />);
  const header = within(screen.getByRole("banner"));
  expect(header.getByRole("link", { name: login })).toHaveAttribute("href", base + "/sign-in");
  expect(header.getByRole("link", { name: register })).toHaveAttribute("href", base + "/sign-up");
  fireEvent.click(header.getByRole("button", { name: menu }));
  const sheet = within(screen.getByRole("dialog"));
  expect(sheet.getByRole("link", { name: login })).toHaveAttribute("href", base + "/sign-in");
  expect(sheet.getByRole("link", { name: register })).toHaveAttribute("href", base + "/sign-up");
});

const citizen = { name: "Test Citizen", email: "citizen@example.com" };

it("shows the profile only after the session loads and offers a retry after sign-out failure", async () => {
  useSession.mockReturnValueOnce({ isPending: true, data: null });
  const header = <SiteHeader home locale="en" />;
  const { rerender } = render(header);
  expect(screen.getByRole("status")).toHaveTextContent("Checking account");
  expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
  useSession.mockReturnValue({ isPending: false, data: { user: citizen } });
  rerender(<SiteHeader home locale="en" />);
  expect(screen.getByRole("link", { name: "Open Agent" })).toHaveAttribute("href", "/en/agent");
  expect(screen.queryByRole("link", { name: "Sign up" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Profile" }));
  const profile = within(await screen.findByRole("dialog", { name: "Profile" }));
  expect(profile.getByText(citizen.name)).toBeVisible();
  expect(profile.getByText(citizen.email)).toBeVisible();
  signOut.mockResolvedValue({ error: { status: 503 } });
  const button = profile.getByRole("button", { name: "Sign out" });
  fireEvent.click(button);
  expect(await profile.findByRole("alert")).toHaveTextContent("Couldn’t sign out");
  expect(button).toBeEnabled();
  expect(signOut).toHaveBeenCalledOnce();
});

it("keeps profile, agent and sign-out together in the signed-in Bangla mobile menu", () => {
  useSession.mockReturnValue({ isPending: false, data: { user: citizen } });
  render(<SiteHeader home />);
  fireEvent.click(screen.getByRole("button", { name: "মেনু খুলুন" }));
  const sheet = within(screen.getByRole("dialog"));
  expect(sheet.getByRole("group", { name: "প্রোফাইল" })).toHaveTextContent(citizen.email);
  expect(sheet.getByRole("link", { name: "এজেন্ট খুলুন" })).toHaveAttribute("href", "/agent");
  expect(sheet.getByRole("button", { name: "সাইন আউট" })).toBeEnabled();
  expect(sheet.queryByRole("link", { name: "সাইন ইন" })).toBeNull();
});

it("exposes the section links, theme, and sample call in the mobile sheet", () => {
  render(<MobileNavigation links={[{ href: "#services", label: "সেবাসমূহ" }]} home />);
  fireEvent.click(screen.getByRole("button", { name: "মেনু খুলুন" }));
  const sheet = within(screen.getByRole("dialog", { name: "FERBEX মেনু" }));
  expect(sheet.getByRole("link", { name: "সেবাসমূহ" })).toHaveAttribute("href", "#services");
  expect(sheet.getByRole("combobox", { name: "থিম" })).toHaveTextContent("ডিভাইস অনুযায়ী");
  expect(sheet.getByRole("link", { name: "কলের ডেমো দেখুন" })).toHaveAttribute("href", "#demo");
});

it("returns from a service detail header to homepage sections and the sample call", async () => {
  render(await ServicePage({ params: Promise.resolve({ slug: "land-tax" }) }));

  const header = within(screen.getByRole("banner"));
  expect(header.getByRole("link", { name: "সেবাসমূহ" })).toHaveAttribute("href", "/#services");
  expect(header.getByRole("link", { name: "কলের ডেমো দেখুন" })).toHaveAttribute("href", "/#demo");
  expect(header.getByRole("combobox", { name: "থিম" })).toBeInTheDocument();
});

it("keeps the configured phone action available inside the mobile sheet", () => {
  render(<MobileNavigation links={[]} number="+12025550123" home />);
  fireEvent.click(screen.getByRole("button", { name: "মেনু খুলুন" }));
  const sheet = within(screen.getByRole("dialog", { name: "FERBEX মেনু" }));
  expect(sheet.getByRole("link", { name: "ফোন করুন" })).toHaveAttribute("href", "tel:+12025550123");
});

it.each(serviceGroups.flatMap(({ services }) => services))("shows the preparation and government destination for $id", async (service) => {
  render(await ServicePage({ params: Promise.resolve({ slug: service.slug }) }));

  expect(screen.getByRole("heading", { level: 1, name: service.name })).toBeVisible();
  const preparation = within(screen.getByRole("region", { name: "কী গুছিয়ে রাখবেন" }));
  const destination = within(screen.getByRole("region", { name: "সরকারি সেবার পথ" }));
  expect(preparation.getByText(service.preparation)).toBeVisible();
  expect(destination.getByText(service.government.name)).toBeVisible();
  const actionNames = {
    apply: "আবেদন পোর্টাল খুলুন",
    guidance: "সরকারি তথ্য দেখুন",
    office: "দপ্তরের তথ্য দেখুন",
    records: "রেকর্ড ও ম্যাপ দেখুন",
    tax: "কর পোর্টাল খুলুন",
  };
  const official = destination.getByRole("link", { name: actionNames[service.government.action] });
  expect(official).toHaveAttribute("href", service.government.href);
  expect(official).toHaveAccessibleDescription(service.government.name);
  expect(screen.getByRole("link", { name: "সেবার তালিকায় ফিরুন" })).toHaveAttribute("href", "/#services");
  expect(screen.getByRole("link", { name: "FERBEX নমুনা কল দেখুন" })).toHaveAttribute("href", "/#demo");
});

it("shows an English homepage with localized catalogue, demo, and video links", () => {
  vi.stubEnv("FERBEX_CALLING_ENABLED", "false");
  const { container } = render(<Home locale="en" />);
  const header = within(screen.getAllByRole("banner")[0]);
  expect(header.getByRole("link", { name: "বাংলায় দেখুন" })).toHaveAttribute("href", "/");
  expect(header.getByRole("link", { name: "Watch the call demo" })).toHaveAttribute("href", "#demo");
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Questions about land? Ask us.");
  expect(screen.getByRole("link", { name: "See service details" })).toHaveAttribute("href", "/en/services/joint-inheritance");
  expect(container.querySelectorAll('track[src$=".en.vtt"]')).toHaveLength(3);
  const regional = within(screen.getByRole("region", { name: "Land-service guidance in your own language" }));
  expect(regional.getAllByRole("button", { name: /^Play audio —/ })).toHaveLength(3);
  const finalCall = within(screen.getByRole("region", { name: "Ask us any question about land services." }));
  expect(finalCall.getByRole("link", { name: "Watch the call demo" })).toHaveAttribute("href", "#demo");
  const footer = within(screen.getByRole("navigation", { name: "Footer navigation" }));
  expect(footer.getByRole("link", { name: "Frequently asked questions" })).toHaveAttribute("href", "#faq");
  expect(footer.getByRole("link", { name: "Find help" })).toHaveAttribute("href", "#support");

  const catalogue = within(screen.getByRole("region", { name: "Find the right service for your task" }));
  expect(catalogue.getAllByRole("link")).toHaveLength(18);
  fireEvent.change(catalogue.getByRole("searchbox", { name: "Search land services" }), { target: { value: "porcha" } });
  expect(catalogue.getByRole("link", { name: "Khatian and certified copies" })).toHaveAttribute("href", "/en/services/certified-khatian");
});

it("switches to the equivalent Bangla service from an English detail page", async () => {
  vi.stubEnv("FERBEX_CALLING_ENABLED", "false");
  render(await ServicePage({ params: Promise.resolve({ slug: "certified-khatian" }), locale: "en" }));
  const header = within(screen.getByRole("banner"));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Khatian and certified copies");
  expect(header.getByRole("link", { name: "বাংলায় দেখুন" })).toHaveAttribute("href", "/services/certified-khatian");
  expect(header.getByRole("link", { name: "Services" })).toHaveAttribute("href", "/en#services");
  expect(header.getByRole("link", { name: "Watch the call demo" })).toHaveAttribute("href", "/en#demo");
  expect(screen.getByRole("link", { name: "Back to the service catalogue" })).toHaveAttribute("href", "/en#services");
  expect(screen.getByRole("region", { name: "What to prepare" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Open the application portal" })).toHaveAccessibleDescription("Land Records and Maps");

  fireEvent.click(header.getByRole("button", { name: "Open menu" }));
  const mobile = within(screen.getByRole("dialog", { name: "FERBEX Menu" }));
  expect(mobile.getByRole("link", { name: "বাংলায় দেখুন" })).toHaveAttribute("href", "/services/certified-khatian");
});
